-- =============================================================================
-- NEXUS · Migration 0001 · Foundation
-- Profiles, wallets, currency ledger, player levels/XP and daily login rewards.
--
-- Security model (applies to every later migration as well):
--   * Clients can only SELECT, and Row Level Security filters what they see.
--   * Clients never get INSERT/UPDATE/DELETE on game tables.
--   * Every state change runs through a SECURITY DEFINER function that checks
--     auth.uid() and validates all inputs. Internal helpers live in the schema
--     nexus_private, which the API cannot reach.
-- =============================================================================

create schema if not exists nexus_private;
revoke all on schema nexus_private from public;

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  username             text not null,
  username_changed_at  timestamptz,
  avatar_species       text,
  title                text,
  level                int  not null default 1 check (level between 1 and 60),
  xp                   int  not null default 0 check (xp >= 0),
  rating               int  not null default 1000,
  peak_rating          int  not null default 1000,
  pvp_wins             int  not null default 0,
  pvp_losses           int  not null default 0,
  created_at           timestamptz not null default now(),
  last_seen_at         timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,16}$')
);
create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));
create index if not exists profiles_rating_idx on public.profiles (rating desc);
create index if not exists profiles_level_idx on public.profiles (level desc, xp desc);

create table if not exists public.wallets (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  coins       bigint not null default 0 check (coins >= 0),
  gems        int    not null default 0 check (gems >= 0),
  essence     int    not null default 0 check (essence >= 0),
  updated_at  timestamptz not null default now()
);

-- Append-only audit trail of every currency change (written by the server only).
create table if not exists public.currency_ledger (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references public.profiles (id) on delete cascade,
  currency       text not null check (currency in ('coins', 'gems', 'essence')),
  delta          bigint not null,
  balance_after  bigint not null,
  reason         text not null,
  created_at     timestamptz not null default now()
);
create index if not exists currency_ledger_user_idx on public.currency_ledger (user_id, created_at desc);

-- Rewards for the 7-day login cycle (data, not code, so balancing needs no deploy of logic).
create table if not exists public.login_reward_days (
  day    int primary key check (day between 1 and 7),
  coins  int not null default 0,
  gems   int not null default 0,
  xp     int not null default 0,
  chest  text
);

create table if not exists public.daily_logins (
  user_id          uuid primary key references public.profiles (id) on delete cascade,
  streak           int not null default 0,
  last_claim_date  date,
  total_claims     int not null default 0
);

insert into public.login_reward_days (day, coins, gems, xp) values
  (1, 150, 0, 40),
  (2, 200, 5, 50),
  (3, 250, 0, 60),
  (4, 300, 10, 70),
  (5, 350, 0, 80),
  (6, 400, 15, 90),
  (7, 600, 30, 150)
on conflict (day) do update
  set coins = excluded.coins, gems = excluded.gems, xp = excluded.xp;

-- -----------------------------------------------------------------------------
-- Internal helpers (nexus_private)
-- -----------------------------------------------------------------------------

-- The signed-in user, or an error. Every public game function starts with this.
create or replace function nexus_private.require_user()
returns uuid
language plpgsql stable
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'You need to be signed in.' using errcode = '28000';
  end if;
  return uid;
end $$;

-- Calendar day of the game (players are in Germany, so days roll over at midnight Berlin time).
create or replace function nexus_private.game_date()
returns date
language sql stable
set search_path = ''
as $$ select (now() at time zone 'Europe/Berlin')::date $$;

create or replace function nexus_private.is_reserved_name(p_name text)
returns boolean
language sql immutable
set search_path = ''
as $$
  select lower(p_name) = any (array['admin', 'administrator', 'nexus', 'system', 'moderator', 'mod', 'support', 'server', 'null', 'undefined'])
$$;

-- XP a player needs to go from level lvl to lvl + 1.
create or replace function nexus_private.xp_to_next(lvl int)
returns int
language sql immutable
set search_path = ''
as $$ select 60 + 40 * lvl + 4 * lvl * lvl $$;

-- Changes a balance atomically, refuses to go negative and writes the ledger.
create or replace function nexus_private.add_currency(p_user uuid, p_currency text, p_delta bigint, p_reason text)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  new_balance bigint;
begin
  if p_delta = 0 then
    return null;
  end if;
  if p_currency = 'coins' then
    update public.wallets set coins = coins + p_delta, updated_at = now()
      where user_id = p_user and coins + p_delta >= 0 returning coins into new_balance;
  elsif p_currency = 'gems' then
    update public.wallets set gems = gems + p_delta, updated_at = now()
      where user_id = p_user and gems + p_delta >= 0 returning gems into new_balance;
  elsif p_currency = 'essence' then
    update public.wallets set essence = essence + p_delta, updated_at = now()
      where user_id = p_user and essence + p_delta >= 0 returning essence into new_balance;
  else
    raise exception 'Unknown currency %', p_currency;
  end if;

  if new_balance is null then
    raise exception 'Not enough %.', p_currency using errcode = 'P0001', hint = 'insufficient_funds';
  end if;

  insert into public.currency_ledger (user_id, currency, delta, balance_after, reason)
    values (p_user, p_currency, p_delta, new_balance, p_reason);
  return new_balance;
end $$;

-- Reward for reaching a new player level. Replaced in later migrations as more
-- reward types (chests) exist. Returns a JSON summary for the client.
create or replace function nexus_private.level_up_reward(p_user uuid, p_level int)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  coins int := 100 + 25 * p_level;
  gems  int := case when p_level % 5 = 0 then 25 else 5 end;
begin
  perform nexus_private.add_currency(p_user, 'coins', coins, 'level_up');
  perform nexus_private.add_currency(p_user, 'gems', gems, 'level_up');
  return jsonb_build_object('level', p_level, 'coins', coins, 'gems', gems);
end $$;

-- Adds player XP, handles any number of level-ups and returns the rewards granted.
create or replace function nexus_private.add_player_xp(p_user uuid, p_amount int)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  cur_level int;
  cur_xp int;
  ups jsonb := '[]'::jsonb;
  max_level constant int := 60;
begin
  if p_amount <= 0 then
    return ups;
  end if;
  select level, xp into cur_level, cur_xp from public.profiles where id = p_user for update;
  if cur_level >= max_level then
    return ups;
  end if;
  cur_xp := cur_xp + p_amount;
  while cur_level < max_level and cur_xp >= nexus_private.xp_to_next(cur_level) loop
    cur_xp := cur_xp - nexus_private.xp_to_next(cur_level);
    cur_level := cur_level + 1;
    ups := ups || jsonb_build_array(nexus_private.level_up_reward(p_user, cur_level));
  end loop;
  if cur_level >= max_level then
    cur_xp := 0;
  end if;
  update public.profiles set level = cur_level, xp = cur_xp where id = p_user;
  return ups;
end $$;

-- Everything the HUD needs in one round trip. Extended by later migrations.
create or replace function nexus_private.player_state(p_user uuid)
returns jsonb
language sql stable
set search_path = ''
as $$
  select jsonb_build_object(
    'profile', to_jsonb(p) || jsonb_build_object('xp_to_next', nexus_private.xp_to_next(p.level)),
    'wallet', jsonb_build_object('coins', w.coins, 'gems', w.gems, 'essence', w.essence),
    'daily', jsonb_build_object(
      'streak', coalesce(d.streak, 0),
      'claimed_today', coalesce(d.last_claim_date = nexus_private.game_date(), false),
      -- the cycle day the player can claim next (1..7)
      'next_day', case
        when d.last_claim_date = nexus_private.game_date() then (d.streak % 7) + 1
        when d.last_claim_date = nexus_private.game_date() - 1 then (d.streak % 7) + 1
        else 1 end,
      'streak_alive', coalesce(d.last_claim_date >= nexus_private.game_date() - 1, false)
    ),
    'server_date', nexus_private.game_date()
  )
  from public.profiles p
  join public.wallets w on w.user_id = p.id
  left join public.daily_logins d on d.user_id = p.id
  where p.id = p_user
$$;

-- New account -> profile, wallet with starting currency, login tracker.
create or replace function nexus_private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  wanted text := coalesce(new.raw_user_meta_data ->> 'username', '');
  base text := left(coalesce(nullif(regexp_replace(wanted, '[^A-Za-z0-9_]', '', 'g'), ''), 'Tamer'), 11);
  candidate text := wanted;
  attempt int := 0;
begin
  loop
    if candidate !~ '^[A-Za-z0-9_]{3,16}$' or nexus_private.is_reserved_name(candidate) then
      candidate := base || lpad(floor(random() * 100000)::int::text, 5, '0');
    end if;
    begin
      insert into public.profiles (id, username) values (new.id, candidate);
      exit;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt > 20 then
        raise;
      end if;
      candidate := base || lpad(floor(random() * 100000)::int::text, 5, '0');
    end;
  end loop;

  insert into public.wallets (user_id) values (new.id);
  insert into public.daily_logins (user_id) values (new.id);
  perform nexus_private.add_currency(new.id, 'coins', 500, 'welcome');
  perform nexus_private.add_currency(new.id, 'gems', 50, 'welcome');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function nexus_private.handle_new_user();

-- -----------------------------------------------------------------------------
-- Public API (callable through supabase.rpc)
-- -----------------------------------------------------------------------------

create or replace function public.get_player_state()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
begin
  update public.profiles set last_seen_at = now()
    where id = uid and last_seen_at < now() - interval '1 minute';
  return nexus_private.player_state(uid);
end $$;

create or replace function public.claim_daily_reward()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  today date := nexus_private.game_date();
  rec public.daily_logins;
  new_streak int;
  cycle_day int;
  reward public.login_reward_days;
  level_ups jsonb;
begin
  select * into rec from public.daily_logins where user_id = uid for update;
  if not found then
    insert into public.daily_logins (user_id) values (uid) returning * into rec;
  end if;
  if rec.last_claim_date = today then
    raise exception 'You already claimed today''s reward. Come back tomorrow!' using errcode = 'P0001';
  end if;

  new_streak := case when rec.last_claim_date = today - 1 then rec.streak + 1 else 1 end;
  cycle_day := ((new_streak - 1) % 7) + 1;
  select * into reward from public.login_reward_days where day = cycle_day;

  update public.daily_logins
    set streak = new_streak, last_claim_date = today, total_claims = total_claims + 1
    where user_id = uid;

  perform nexus_private.add_currency(uid, 'coins', reward.coins, 'daily_reward');
  perform nexus_private.add_currency(uid, 'gems', reward.gems, 'daily_reward');
  level_ups := nexus_private.add_player_xp(uid, reward.xp);

  return jsonb_build_object(
    'day', cycle_day,
    'streak', new_streak,
    'reward', jsonb_build_object('coins', reward.coins, 'gems', reward.gems, 'xp', reward.xp, 'chest', reward.chest),
    'level_ups', level_ups,
    'state', nexus_private.player_state(uid)
  );
end $$;

create or replace function public.is_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_username ~ '^[A-Za-z0-9_]{3,16}$'
     and not nexus_private.is_reserved_name(p_username)
     and not exists (select 1 from public.profiles where lower(username) = lower(p_username))
$$;

create or replace function public.update_username(p_username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  changed_at timestamptz;
  clean text := btrim(coalesce(p_username, ''));
begin
  if clean !~ '^[A-Za-z0-9_]{3,16}$' then
    raise exception 'Names need 3-16 characters: letters, numbers or _.' using errcode = 'P0001';
  end if;
  if nexus_private.is_reserved_name(clean) then
    raise exception 'That name is reserved.' using errcode = 'P0001';
  end if;
  select username_changed_at into changed_at from public.profiles where id = uid for update;
  if changed_at is not null and changed_at > now() - interval '24 hours' then
    raise exception 'You can change your name once every 24 hours.' using errcode = 'P0001';
  end if;
  begin
    update public.profiles set username = clean, username_changed_at = now() where id = uid;
  exception when unique_violation then
    raise exception 'That name is already taken.' using errcode = 'P0001';
  end;
  return nexus_private.player_state(uid);
end $$;

-- Cheap call used by the keep-alive workflow so a free project never idles out.
create or replace function public.ping()
returns text
language sql
stable
set search_path = ''
as $$ select 'pong'::text $$;

-- -----------------------------------------------------------------------------
-- Privileges & Row Level Security
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

alter table public.profiles          enable row level security;
alter table public.wallets           enable row level security;
alter table public.currency_ledger   enable row level security;
alter table public.login_reward_days enable row level security;
alter table public.daily_logins      enable row level security;

revoke all on public.profiles, public.wallets, public.currency_ledger,
              public.login_reward_days, public.daily_logins from anon, authenticated;

grant select on public.profiles, public.wallets, public.currency_ledger,
                public.daily_logins to authenticated;
grant select on public.login_reward_days to anon, authenticated;

drop policy if exists "Players can view profiles" on public.profiles;
create policy "Players can view profiles" on public.profiles
  for select to authenticated using (true);

drop policy if exists "Players can view their wallet" on public.wallets;
create policy "Players can view their wallet" on public.wallets
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Players can view their ledger" on public.currency_ledger;
create policy "Players can view their ledger" on public.currency_ledger
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Players can view their login streak" on public.daily_logins;
create policy "Players can view their login streak" on public.daily_logins
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Login rewards are public" on public.login_reward_days;
create policy "Login rewards are public" on public.login_reward_days
  for select to anon, authenticated using (true);

-- Functions: nothing is callable unless granted explicitly below.
revoke all on all functions in schema nexus_private from public, anon, authenticated;
alter default privileges in schema nexus_private revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from public;

revoke all on function public.get_player_state()          from public, anon;
revoke all on function public.claim_daily_reward()        from public, anon;
revoke all on function public.update_username(text)       from public, anon;
revoke all on function public.is_username_available(text) from public;
revoke all on function public.ping()                      from public;

grant execute on function public.get_player_state()          to authenticated;
grant execute on function public.claim_daily_reward()        to authenticated;
grant execute on function public.update_username(text)       to authenticated;
grant execute on function public.is_username_available(text) to anon, authenticated;
grant execute on function public.ping()                      to anon, authenticated;
