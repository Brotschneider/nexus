-- =============================================================================
-- NEXUS · Migration 0003 · Profile avatar from the codex
-- =============================================================================

-- Players can show any creature they have discovered as their avatar.
create or replace function public.set_avatar(p_species text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
begin
  if not exists (select 1 from public.player_species where owner_id = uid and species_id = p_species) then
    raise exception 'You can only pick creatures you have discovered.' using errcode = 'P0001';
  end if;
  update public.profiles set avatar_species = p_species where id = uid;
  return nexus_private.player_state(uid);
end $$;

revoke all on function public.set_avatar(text) from public, anon;
grant execute on function public.set_avatar(text) to authenticated;
