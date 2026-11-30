import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { TestDb, fails } from "./harness.ts";

type State = {
  profile: { username: string; level: number; xp: number; xp_to_next: number };
  wallet: { coins: number; gems: number; essence: number };
  daily: { streak: number; claimed_today: boolean; next_day: number };
};

describe("Foundation: accounts, wallets, security", () => {
  const t = new TestDb();
  let alice = "";
  let bob = "";

  before(async () => {
    await t.setup();
    await t.rerunMigrations(); // migrations must be re-runnable
    alice = await t.createUser("Alice");
    bob = await t.createUser("Bob_42");
  });

  it("creates profile and starting wallet on signup", async () => {
    const s = await t.rpc<State>(alice, "get_player_state");
    assert.equal(s.profile.username, "Alice");
    assert.equal(s.profile.level, 1);
    assert.equal(s.wallet.coins, 500);
    assert.equal(s.wallet.gems, 50);
    const ledger = await t.as(alice, "select reason, delta from public.currency_ledger order by id");
    assert.equal(ledger.length, 2);
  });

  it("falls back to a generated name when the wanted one is invalid or taken", async () => {
    const dup = await t.createUser("alice");
    const bad = await t.createUser("x!");
    const none = await t.createUser();
    const names = await t.su<{ username: string }>(
      "select username from public.profiles where id in ($1, $2, $3)",
      [dup, bad, none],
    );
    assert.equal(names.length, 3);
    for (const { username } of names) {
      assert.match(username, /^[A-Za-z0-9_]{3,16}$/);
      assert.notEqual(username.toLowerCase(), "alice");
    }
  });

  it("lets players read all profiles but only their own wallet", async () => {
    const profiles = await t.as(alice, "select username from public.profiles");
    assert.ok(profiles.length >= 2);
    const wallets = await t.as<{ user_id: string }>(alice, "select user_id from public.wallets");
    assert.deepEqual(
      wallets.map((w) => w.user_id),
      [alice],
    );
    const ledger = await t.as<{ user_id: string }>(alice, "select user_id from public.currency_ledger");
    assert.ok(ledger.every((l) => l.user_id === alice));
  });

  it("blocks every direct write from players", async () => {
    assert.ok(await fails(() => t.as(alice, `update public.wallets set coins = 999999 where user_id = '${alice}'`)));
    assert.ok(await fails(() => t.as(alice, `update public.profiles set level = 60 where id = '${alice}'`)));
    assert.ok(
      await fails(() =>
        t.as(
          alice,
          `insert into public.currency_ledger (user_id, currency, delta, balance_after, reason) values ('${alice}', 'coins', 1, 1, 'x')`,
        ),
      ),
    );
    assert.ok(await fails(() => t.as(alice, `delete from public.daily_logins`)));
    assert.equal((await t.wallet(alice)).coins, 500);
  });

  it("hides internal helpers from the API", async () => {
    assert.ok(await fails(() => t.as(alice, `select nexus_private.add_currency('${alice}', 'coins', 1000, 'hack')`)));
    assert.ok(await fails(() => t.as(alice, `select nexus_private.add_player_xp('${alice}', 100000)`)));
  });

  it("anonymous visitors can only check names and ping", async () => {
    assert.ok(await fails(() => t.anon("select public.get_player_state()")));
    assert.ok(await fails(() => t.anon("select * from public.profiles")));
    const [{ ok }] = await t.anon<{ ok: boolean }>("select public.is_username_available('Fresh_Name') as ok");
    assert.equal(ok, true);
    const [{ taken }] = await t.anon<{ taken: boolean }>("select public.is_username_available('ALICE') as taken");
    assert.equal(taken, false);
    const [{ p }] = await t.anon<{ p: string }>("select public.ping() as p");
    assert.equal(p, "pong");
  });

  it("claims the daily reward once per day and grows the streak", async () => {
    const first = await t.rpc<{ day: number; streak: number; state: State }>(alice, "claim_daily_reward");
    assert.equal(first.day, 1);
    assert.equal(first.state.wallet.coins, 650);
    assert.equal(first.state.daily.claimed_today, true);
    assert.match(await t.rpcError(alice, "claim_daily_reward"), /already claimed/);

    // Last claim was yesterday -> the streak continues.
    await t.su(`update public.daily_logins set last_claim_date = last_claim_date - 1 where user_id = $1`, [alice]);
    const second = await t.rpc<{ day: number; streak: number }>(alice, "claim_daily_reward");
    assert.equal(second.day, 2);
    assert.equal(second.streak, 2);

    // A day was missed -> the streak resets.
    await t.su(`update public.daily_logins set last_claim_date = last_claim_date - 2 where user_id = $1`, [alice]);
    const reset = await t.rpc<{ day: number; streak: number }>(alice, "claim_daily_reward");
    assert.equal(reset.day, 1);
    assert.equal(reset.streak, 1);
  });

  it("cycles back to day 1 after day 7 while keeping the streak", async () => {
    await t.su(
      `update public.daily_logins set streak = 7, last_claim_date = (now() at time zone 'Europe/Berlin')::date - 1 where user_id = $1`,
      [bob],
    );
    const r = await t.rpc<{ day: number; streak: number }>(bob, "claim_daily_reward");
    assert.equal(r.day, 1);
    assert.equal(r.streak, 8);
  });

  it("levels players up with rewards when XP crosses the threshold", async () => {
    const before = await t.wallet(bob);
    const ups = await t.su<{ r: { level: number }[] }>(`select nexus_private.add_player_xp($1, 1000) as r`, [bob]);
    assert.ok(ups[0].r.length >= 2);
    const s = await t.rpc<State>(bob, "get_player_state");
    assert.equal(s.profile.level, 1 + ups[0].r.length);
    assert.ok(s.profile.xp < s.profile.xp_to_next);
    assert.ok((await t.wallet(bob)).coins > before.coins);
  });

  it("validates username changes", async () => {
    assert.match(await t.rpcError(bob, "update_username", ["ab"]), /3-16/);
    assert.match(await t.rpcError(bob, "update_username", ["admin"]), /reserved/);
    assert.match(await t.rpcError(bob, "update_username", ["ALICE"]), /taken/);
    const s = await t.rpc<State>(bob, "update_username", ["Bobby"]);
    assert.equal(s.profile.username, "Bobby");
    assert.match(await t.rpcError(bob, "update_username", ["Bobbo"]), /24 hours/);
  });

  it("never lets a balance go negative", async () => {
    const msg = await t
      .su(`select nexus_private.add_currency($1, 'gems', -999999, 'test')`, [alice])
      .catch((e: Error) => e.message);
    assert.match(String(msg), /Not enough gems/);
  });
});
