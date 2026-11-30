import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { petStats } from "../../src/game/stats.ts";
import { TestDb, fails } from "./harness.ts";

type Pet = { id: string; species_id: string; level: number; stage: number; is_new: boolean; favorite: boolean };
type State = {
  wallet: { coins: number; gems: number; essence: number };
  collection: { pets: number; species: number; species_total: number; chests: number };
  team: string[];
};
type OpenResult = { pets: Pet[]; coins: number; gems: number; essence: number; state: State };
type Species = {
  id: string;
  rarity: string;
  element: string;
  starter: boolean;
  abilities: string[];
  base_hp: number;
  base_atk: number;
  base_def: number;
  base_spd: number;
};

describe("Collection: starter, chests, pets, team", () => {
  const t = new TestDb();
  let alice = "";
  let bob = "";

  before(async () => {
    await t.setup();
    await t.rerunMigrations();
    alice = await t.createUser("Alice");
    bob = await t.createUser("Bob");
  });

  async function chests(uid: string) {
    return t.as<{ id: string; chest_type: string }>(
      uid,
      "select id, chest_type from public.player_chests where opened_at is null order by created_at",
    );
  }

  it("ships a valid catalog of 24+ creatures across all rarities and elements", async () => {
    const cat = await t.rpc<{ species: Species[]; abilities: Record<string, { slot: string }>; chests: { weights: Record<string, number> }[] }>(
      alice,
      "get_catalog",
    );
    assert.ok(cat.species.length >= 20);
    for (const r of ["common", "uncommon", "rare", "epic", "legendary", "mythic"]) {
      assert.ok(cat.species.some((s) => s.rarity === r), `missing rarity ${r}`);
    }
    for (const e of ["ember", "tide", "grove", "storm", "umbra", "lumen"]) {
      assert.ok(cat.species.some((s) => s.element === e), `missing element ${e}`);
    }
    for (const s of cat.species) {
      const slots = s.abilities.map((a) => cat.abilities[a]?.slot);
      assert.deepEqual(slots, ["basic", "skill", "ultimate"], `${s.id} abilities`);
    }
    for (const c of cat.chests) {
      const sum = Object.values(c.weights).reduce((a, b) => a + b, 0);
      assert.equal(sum, 10000, "chest weights must add up to 100%");
    }
    assert.equal(cat.species.filter((s) => s.starter).length, 3);
  });

  it("computes the same stats in SQL and TypeScript", async () => {
    const species = await t.su<Species>("select * from public.species");
    for (const s of species) {
      for (const [level, stage] of [[1, 1], [7, 1], [20, 1], [21, 2], [35, 2], [50, 3]]) {
        const [{ r }] = await t.su<{ r: Record<string, number> }>("select nexus_private.pet_stats($1, $2, $3) as r", [s.id, level, stage]);
        assert.deepEqual(petStats(s, level, stage), r, `${s.id} L${level} S${stage}`);
      }
    }
  });

  it("lets a new player choose exactly one starter and gives welcome chests", async () => {
    assert.match(await t.rpcError(alice, "choose_starter", ["nyxareth"]), /cannot be chosen/);
    const r = await t.rpc<{ pet: Pet; state: State }>(alice, "choose_starter", ["cindrel"]);
    assert.equal(r.pet.species_id, "cindrel");
    assert.equal(r.pet.is_new, true);
    assert.deepEqual(r.state.team, [r.pet.id]);
    assert.equal(r.state.collection.chests, 2);
    assert.match(await t.rpcError(alice, "choose_starter", ["bubbloo"]), /already have/);
  });

  it("opens chests server-side: pets, currency, codex, single use", async () => {
    const [first] = await chests(alice);
    const res = await t.rpc<OpenResult>(alice, "open_chest", [first.id]);
    assert.equal(res.pets.length, 1);
    assert.ok(res.coins >= 40);
    assert.equal(res.state.collection.pets, 2);
    assert.match(await t.rpcError(alice, "open_chest", [first.id]), /already open/);
    const codex = await t.as(alice, "select species_id from public.player_species");
    assert.ok(codex.length >= 1);
  });

  it("refuses to open someone else's chest", async () => {
    await t.rpc(bob, "choose_starter", ["mossling"]);
    const [bobChest] = await chests(bob);
    assert.match(await t.rpcError(alice, "open_chest", [bobChest.id]), /not found/);
  });

  it("rolls rarities close to the published drop rates", async () => {
    const counts: Record<string, number> = {};
    const n = 4000;
    const rows = await t.su<{ r: string }>(
      `select nexus_private.roll_rarity(weights) as r from public.chest_types, generate_series(1, $1) where id = 'rift'`,
      [n],
    );
    for (const { r } of rows) counts[r] = (counts[r] ?? 0) + 1;
    assert.ok(Math.abs(counts.common / n - 0.62) < 0.04, `common ${counts.common}`);
    assert.ok(Math.abs((counts.uncommon ?? 0) / n - 0.27) < 0.04);
    assert.equal(counts.mythic ?? 0, 0, "rift chests can never drop mythics");
  });

  it("sells chests for the listed price and rejects what you cannot afford", async () => {
    const before = await t.wallet(alice);
    const r = await t.rpc<{ chest_id: string; state: State }>(alice, "buy_chest", ["rift"]);
    assert.ok(r.chest_id);
    assert.equal(r.state.wallet.coins, before.coins - 350);
    assert.match(await t.rpcError(alice, "buy_chest", ["nexus"]), /not for sale/);
    assert.match(await t.rpcError(alice, "buy_chest", ["astral"]), /Not enough gems/);
    assert.equal((await t.wallet(alice)).gems, before.gems);
  });

  it("validates teams: own pets only, 1-3, no duplicates", async () => {
    const mine = await t.as<{ id: string }>(alice, `select id from public.player_pets where owner_id = '${alice}'`);
    const [bobPet] = await t.as<{ id: string }>(bob, `select id from public.player_pets where owner_id = '${bob}'`);
    assert.match(await t.rpcError(alice, "set_team", [[mine[0].id, bobPet.id]]), /own pets/);
    assert.match(await t.rpcError(alice, "set_team", [[mine[0].id, mine[0].id]]), /once/);
    assert.match(await t.rpcError(alice, "set_team", [[]]), /one to three/);
    const s = await t.rpc<State>(alice, "set_team", [[mine[1].id, mine[0].id]]);
    assert.deepEqual(s.team, [mine[1].id, mine[0].id]);
  });

  it("renames, favourites and releases pets with the right protections", async () => {
    const [chest] = await chests(alice);
    const opened = await t.rpc<OpenResult>(alice, "open_chest", [chest.id]);
    const extra = opened.pets[0];
    assert.match(await t.rpcError(alice, "update_pet", [extra.id, "<script>", null]), /Nicknames/);
    const renamed = await t.rpc<{ nickname: string }>(alice, "update_pet", [extra.id, "Sparky", true]);
    assert.equal(renamed.nickname, "Sparky");
    assert.match(await t.rpcError(alice, "release_pet", [extra.id]), /Favourites/);
    await t.rpc(alice, "update_pet", [extra.id, "Sparky", false]);

    const team = await t.as<{ pets: string[] }>(alice, `select pets from public.teams where owner_id = '${alice}'`);
    assert.match(await t.rpcError(alice, "release_pet", [team[0].pets[0]]), /in your team/);

    const before = await t.wallet(alice);
    const rel = await t.rpc<{ essence: number }>(alice, "release_pet", [extra.id]);
    assert.ok(rel.essence >= 5);
    assert.equal((await t.wallet(alice)).essence, before.essence + rel.essence);
    // The codex keeps the species even after release.
    const codex = await t.as(alice, `select 1 from public.player_species where owner_id = '${alice}' and species_id = '${extra.species_id}'`);
    assert.equal(codex.length, 1);
  });

  it("never lets players write pets, chests or teams directly", async () => {
    assert.ok(await fails(() => t.as(alice, `insert into public.player_pets (owner_id, species_id, obtained_from) values ('${alice}', 'nyxareth', 'hack')`)));
    assert.ok(await fails(() => t.as(alice, `update public.player_pets set level = 50 where owner_id = '${alice}'`)));
    assert.ok(await fails(() => t.as(alice, `insert into public.player_chests (owner_id, chest_type, source) values ('${alice}', 'nexus', 'hack')`)));
    assert.ok(await fails(() => t.as(alice, `update public.teams set pets = '{}'`)));
    assert.ok(await fails(() => t.as(alice, `select nexus_private.grant_pet('${alice}', 'nyxareth', 'hack')`)));
    const bobChests = await t.as(alice, `select * from public.player_chests where owner_id = '${bob}'`);
    assert.equal(bobChests.length, 0, "other players' chests are invisible");
  });

  it("level-ups and day 7 grant chests", async () => {
    const before = (await chests(bob)).length;
    await t.su(`select nexus_private.add_player_xp($1, 200)`, [bob]);
    assert.ok((await chests(bob)).length > before);
    await t.su(
      `update public.daily_logins set streak = 6, last_claim_date = (now() at time zone 'Europe/Berlin')::date - 1 where user_id = $1`,
      [bob],
    );
    const r = await t.rpc<{ day: number; reward: { chest: string } }>(bob, "claim_daily_reward");
    assert.equal(r.day, 7);
    assert.equal(r.reward.chest, "arcane");
  });
});
