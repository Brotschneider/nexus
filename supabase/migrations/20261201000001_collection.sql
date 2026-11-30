-- =============================================================================
-- NEXUS · Migration 0002 · Collection
-- Species catalog (24 creatures), abilities, rarities, chests with published
-- drop rates, player pets, codex, team of three, starter choice.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Catalog tables (read-only game data)
-- -----------------------------------------------------------------------------
create table if not exists public.rarities (
  id             text primary key,
  rank           int  not null unique,
  name           text not null,
  stat_bp        int  not null,            -- stat multiplier in basis points (10000 = x1.00)
  essence_value  int  not null             -- essence gained when releasing a stage-1 pet
);

create table if not exists public.abilities (
  id           text primary key,
  name         text not null,
  element      text not null,
  slot         text not null check (slot in ('basic', 'skill', 'ultimate')),
  power        int  not null default 0,    -- % of ATK dealt as damage (0 = no direct damage)
  cooldown     int  not null default 0,    -- turns before it can be used again
  priority     int  not null default 0,    -- higher acts first regardless of speed
  effects      jsonb not null default '[]',
  description  text not null
);

create table if not exists public.species (
  id         text primary key,
  names      text[] not null check (array_length(names, 1) = 3),  -- name per evolution stage
  element    text not null check (element in ('ember', 'tide', 'grove', 'storm', 'umbra', 'lumen')),
  rarity     text not null references public.rarities (id),
  role       text not null check (role in ('striker', 'guardian', 'speedster', 'mystic', 'support')),
  base_hp    int  not null,
  base_atk   int  not null,
  base_def   int  not null,
  base_spd   int  not null,
  abilities  text[] not null check (array_length(abilities, 1) = 3),  -- basic, skill, ultimate
  lore       text not null,
  sort       int  not null,
  starter    boolean not null default false,
  released   boolean not null default true
);

create table if not exists public.chest_types (
  id           text primary key,
  name         text not null,
  tier         int  not null,
  description  text not null,
  weights      jsonb not null,             -- rarity -> weight out of 10000 (shown to players as %)
  pets         int  not null default 1,
  coins_min    int  not null default 0,
  coins_max    int  not null default 0,
  gems_min     int  not null default 0,
  gems_max     int  not null default 0,
  essence_min  int  not null default 0,
  essence_max  int  not null default 0,
  price_coins  int,
  price_gems   int
);

-- -----------------------------------------------------------------------------
-- Player tables
-- -----------------------------------------------------------------------------
create table if not exists public.player_pets (
  id             uuid primary key default gen_random_uuid(),
  owner_id       uuid not null references public.profiles (id) on delete cascade,
  species_id     text not null references public.species (id),
  level          int  not null default 1 check (level between 1 and 50),
  xp             int  not null default 0 check (xp >= 0),
  stage          int  not null default 1 check (stage between 1 and 3),
  nickname       text check (nickname is null or nickname ~ '^[A-Za-z0-9 _-]{1,16}$'),
  favorite       boolean not null default false,
  obtained_from  text not null,
  created_at     timestamptz not null default now()
);
create index if not exists player_pets_owner_idx on public.player_pets (owner_id, created_at desc);

-- Codex: every species a player has ever owned (kept even after releasing the pet).
create table if not exists public.player_species (
  owner_id     uuid not null references public.profiles (id) on delete cascade,
  species_id   text not null references public.species (id),
  first_at     timestamptz not null default now(),
  times_found  int not null default 1,
  primary key (owner_id, species_id)
);

create table if not exists public.player_chests (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  chest_type  text not null references public.chest_types (id),
  source      text not null,
  created_at  timestamptz not null default now(),
  opened_at   timestamptz
);
create index if not exists player_chests_owner_idx on public.player_chests (owner_id) where opened_at is null;

create table if not exists public.chest_openings (
  id          bigint generated always as identity primary key,
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  chest_type  text not null,
  result      jsonb not null,
  created_at  timestamptz not null default now()
);
create index if not exists chest_openings_owner_idx on public.chest_openings (owner_id, created_at desc);

create table if not exists public.teams (
  owner_id    uuid primary key references public.profiles (id) on delete cascade,
  pets        uuid[] not null default '{}' check (array_length(pets, 1) is null or array_length(pets, 1) <= 3),
  updated_at  timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Catalog data
-- -----------------------------------------------------------------------------
insert into public.rarities (id, rank, name, stat_bp, essence_value) values
  ('common',    1, 'Common',    10000,   5),
  ('uncommon',  2, 'Uncommon',  10600,  12),
  ('rare',      3, 'Rare',      11300,  30),
  ('epic',      4, 'Epic',      12100,  75),
  ('legendary', 5, 'Legendary', 13000, 180),
  ('mythic',    6, 'Mythic',    14000, 450)
on conflict (id) do update set rank = excluded.rank, name = excluded.name,
  stat_bp = excluded.stat_bp, essence_value = excluded.essence_value;

-- Effects vocabulary (interpreted by the battle engine):
--   burn/poison {chance, turns} · stun {chance} · heal {pct} · team_heal {pct}
--   drain {pct of damage} · shield {pct of max HP, turns} · buff/debuff {stat, pct, turns}
--   hits {n} · execute {below, bonus} · cleanse · recoil {pct of damage}
insert into public.abilities (id, name, element, slot, power, cooldown, priority, effects, description) values
  -- basics (one per element)
  ('ember_bite',     'Ember Bite',      'ember', 'basic', 45, 0, 0, '[]', 'A searing bite.'),
  ('tide_lash',      'Tide Lash',       'tide',  'basic', 45, 0, 0, '[]', 'A whip of pressurised water.'),
  ('thorn_jab',      'Thorn Jab',       'grove', 'basic', 45, 0, 0, '[]', 'A quick strike with a living thorn.'),
  ('spark_strike',   'Spark Strike',    'storm', 'basic', 45, 0, 0, '[]', 'A crackling jolt of static.'),
  ('shade_claw',     'Shade Claw',      'umbra', 'basic', 45, 0, 0, '[]', 'Claws woven from shadow.'),
  ('radiant_tap',    'Radiant Tap',     'lumen', 'basic', 45, 0, 0, '[]', 'A gentle but blinding touch of light.'),
  -- Ember
  ('flicker_dash',     'Flicker Dash',      'ember', 'skill',    55, 2, 1, '[]', 'Strikes first with a burst of speed.'),
  ('wildfire_tail',    'Wildfire Tail',     'ember', 'ultimate', 110, 4, 0, '[{"t":"burn","chance":50,"turns":3}]', 'A sweeping tail of flame. 50% chance to burn.'),
  ('molten_hide',      'Molten Hide',       'ember', 'skill',    0, 3, 0, '[{"t":"shield","pct":25,"turns":2}]', 'Hardens into magma armour, gaining a 25% shield.'),
  ('eruption',         'Eruption',          'ember', 'ultimate', 125, 4, 0, '[{"t":"burn","chance":30,"turns":3},{"t":"recoil","pct":10}]', 'A devastating blast. May burn, but scorches the user too.'),
  ('scorch_dust',      'Scorch Dust',       'ember', 'skill',    35, 3, 0, '[{"t":"burn","chance":100,"turns":3}]', 'Glittering embers that always burn.'),
  ('phoenix_veil',     'Phoenix Veil',      'ember', 'ultimate', 0, 5, 0, '[{"t":"heal","pct":35},{"t":"cleanse"},{"t":"buff","stat":"atk","pct":20,"turns":3}]', 'Rises anew: heals 35%, removes ailments and raises ATK.'),
  ('obsidian_claw',    'Obsidian Claw',     'ember', 'skill',    70, 2, 0, '[{"t":"debuff","stat":"def","pct":25,"turns":2,"chance":100}]', 'Volcanic glass that shatters armour (DEF -25%).'),
  ('cataclysm_breath', 'Cataclysm Breath',  'ember', 'ultimate', 135, 4, 0, '[{"t":"burn","chance":60,"turns":3}]', 'Breath of a dying star. 60% chance to burn.'),
  -- Tide
  ('bubble_shield',    'Bubble Shield',     'tide', 'skill',     0, 3, 0, '[{"t":"shield","pct":28,"turns":2}]', 'Wraps itself in a bubble that absorbs damage.'),
  ('rain_of_renewal',  'Rain of Renewal',   'tide', 'ultimate',  0, 4, 0, '[{"t":"team_heal","pct":22}]', 'Healing rain restores 22% HP to the whole team.'),
  ('coral_spines',     'Coral Spines',      'tide', 'skill',    45, 3, 0, '[{"t":"buff","stat":"def","pct":30,"turns":3}]', 'Strikes and grows coral plating (DEF +30%).'),
  ('reef_crush',       'Reef Crush',        'tide', 'ultimate', 115, 4, 0, '[{"t":"stun","chance":30}]', 'Brings the reef down. 30% chance to stun.'),
  ('riptide',          'Riptide',           'tide', 'skill',    65, 2, 0, '[{"t":"debuff","stat":"spd","pct":30,"turns":2,"chance":100}]', 'A dragging current that slows the target.'),
  ('abyssal_maw',      'Abyssal Maw',       'tide', 'ultimate', 125, 4, 0, '[{"t":"drain","pct":30}]', 'Devours from the deep, healing 30% of damage dealt.'),
  ('moonpull',         'Moonpull',          'tide', 'skill',    60, 2, 0, '[{"t":"debuff","stat":"atk","pct":25,"turns":2,"chance":100}]', 'The pull of the moon saps the target''s strength.'),
  ('world_wave',       'World Wave',        'tide', 'ultimate', 140, 4, 0, '[{"t":"heal","pct":20}]', 'A wave that reshapes coastlines. Heals the user 20%.'),
  -- Grove
  ('photosynth',       'Photosynth',        'grove', 'skill',     0, 3, 0, '[{"t":"heal","pct":32}]', 'Soaks up light to restore 32% HP.'),
  ('overgrowth',       'Overgrowth',        'grove', 'ultimate', 105, 4, 0, '[{"t":"debuff","stat":"spd","pct":30,"turns":2,"chance":100}]', 'Vines erupt and entangle, slowing the target.'),
  ('quill_volley',     'Quill Volley',      'grove', 'skill',    22, 2, 0, '[{"t":"hits","n":3}]', 'Fires three quills in a row.'),
  ('briar_storm',      'Briar Storm',       'grove', 'ultimate', 115, 4, 0, '[{"t":"poison","chance":50,"turns":3}]', 'A whirlwind of thorns. 50% chance to poison.'),
  ('toxic_pollen',     'Toxic Pollen',      'grove', 'skill',    30, 3, 0, '[{"t":"poison","chance":100,"turns":3}]', 'A sweet-smelling cloud that always poisons.'),
  ('petal_requiem',    'Petal Requiem',     'grove', 'ultimate', 120, 4, 0, '[{"t":"execute","below":35,"bonus":50}]', 'Deals 50% more damage to targets below 35% HP.'),
  ('rootbind',         'Rootbind',          'grove', 'skill',    40, 3, 0, '[{"t":"stun","chance":35}]', 'Ancient roots grip the target. 35% chance to stun.'),
  ('ancient_bloom',    'Ancient Bloom',     'grove', 'ultimate',  0, 5, 0, '[{"t":"team_heal","pct":25},{"t":"buff","stat":"def","pct":25,"turns":3}]', 'Heals the team 25% and hardens the user''s bark.'),
  -- Storm
  ('static_pounce',    'Static Pounce',     'storm', 'skill',    50, 2, 1, '[{"t":"stun","chance":20}]', 'Strikes first. 20% chance to stun.'),
  ('thunderclap',      'Thunderclap',       'storm', 'ultimate', 115, 4, 0, '[]', 'A deafening bolt from a clear sky.'),
  ('tailwind',         'Tailwind',          'storm', 'skill',     0, 3, 0, '[{"t":"buff","stat":"spd","pct":40,"turns":3},{"t":"buff","stat":"atk","pct":15,"turns":3}]', 'Rides the wind: SPD +40% and ATK +15%.'),
  ('sky_rend',         'Sky Rend',          'storm', 'ultimate', 125, 4, 1, '[]', 'Tears the sky open. Always strikes first.'),
  ('charge_up',        'Charge Up',         'storm', 'skill',     0, 3, 0, '[{"t":"buff","stat":"atk","pct":35,"turns":3}]', 'Stores lightning, raising ATK by 35%.'),
  ('storm_breath',     'Storm Breath',      'storm', 'ultimate', 130, 4, 0, '[{"t":"stun","chance":25}]', 'A breath of pure lightning. 25% chance to stun.'),
  ('chain_lightning',  'Chain Lightning',   'storm', 'skill',    28, 2, 0, '[{"t":"hits","n":3}]', 'Lightning that strikes three times.'),
  ('eye_of_the_storm', 'Eye of the Storm',  'storm', 'ultimate', 135, 4, 0, '[{"t":"debuff","stat":"def","pct":30,"turns":2,"chance":100}]', 'The calm before ruin. Lowers DEF by 30%.'),
  -- Umbra
  ('hex',              'Hex',               'umbra', 'skill',     0, 3, 0, '[{"t":"debuff","stat":"atk","pct":30,"turns":3,"chance":100},{"t":"debuff","stat":"def","pct":15,"turns":3,"chance":100}]', 'A curse that weakens ATK and DEF.'),
  ('night_terror',     'Night Terror',      'umbra', 'ultimate', 110, 4, 0, '[{"t":"stun","chance":30}]', 'Nightmares made real. 30% chance to stun.'),
  ('shadow_step',      'Shadow Step',       'umbra', 'skill',    60, 2, 1, '[]', 'Steps through the dark and strikes first.'),
  ('eclipse_fang',     'Eclipse Fang',      'umbra', 'ultimate', 125, 4, 0, '[{"t":"execute","below":40,"bonus":60}]', 'Deals 60% more damage to targets below 40% HP.'),
  ('soul_siphon',      'Soul Siphon',       'umbra', 'skill',    55, 2, 0, '[{"t":"drain","pct":60}]', 'Heals for 60% of the damage dealt.'),
  ('veil_of_dread',    'Veil of Dread',     'umbra', 'ultimate', 100, 4, 0, '[{"t":"poison","chance":100,"turns":3},{"t":"debuff","stat":"atk","pct":20,"turns":2,"chance":100}]', 'Poisons and weakens the target.'),
  ('void_rend',        'Void Rend',         'umbra', 'skill',    70, 2, 0, '[{"t":"debuff","stat":"def","pct":30,"turns":2,"chance":100}]', 'Tears reality, lowering DEF by 30%.'),
  ('event_horizon',    'Event Horizon',     'umbra', 'ultimate', 145, 4, 0, '[{"t":"drain","pct":35}]', 'Nothing escapes. Heals for 35% of damage dealt.'),
  -- Lumen
  ('soothing_glow',    'Soothing Glow',     'lumen', 'skill',     0, 3, 0, '[{"t":"heal","pct":30},{"t":"cleanse"}]', 'Heals 30% and removes ailments.'),
  ('moonbeam_burst',   'Moonbeam Burst',    'lumen', 'ultimate', 105, 4, 0, '[{"t":"team_heal","pct":10}]', 'A burst of moonlight that also heals the team 10%.'),
  ('prism_guard',      'Prism Guard',       'lumen', 'skill',     0, 3, 0, '[{"t":"shield","pct":35,"turns":2}]', 'A crystal barrier absorbing 35% of max HP.'),
  ('refraction_beam',  'Refraction Beam',   'lumen', 'ultimate', 115, 4, 0, '[{"t":"debuff","stat":"atk","pct":25,"turns":2,"chance":100}]', 'Split light that dazzles and weakens.'),
  ('dazzle',           'Dazzle',            'lumen', 'skill',    40, 3, 0, '[{"t":"stun","chance":35}]', 'A blinding flash. 35% chance to stun.'),
  ('solar_judgment',   'Solar Judgment',    'lumen', 'ultimate', 125, 4, 0, '[{"t":"cleanse"}]', 'Judgment of the sun. Also cleanses the user.'),
  ('radiant_aegis',    'Radiant Aegis',     'lumen', 'skill',     0, 3, 0, '[{"t":"shield","pct":30,"turns":2},{"t":"team_heal","pct":12}]', 'Shields itself and heals the team 12%.'),
  ('divine_roar',      'Divine Roar',       'lumen', 'ultimate', 135, 4, 0, '[{"t":"stun","chance":25}]', 'A roar that echoes through the heavens. 25% stun.')
on conflict (id) do update set name = excluded.name, element = excluded.element, slot = excluded.slot,
  power = excluded.power, cooldown = excluded.cooldown, priority = excluded.priority,
  effects = excluded.effects, description = excluded.description;

insert into public.species (id, names, element, rarity, role, base_hp, base_atk, base_def, base_spd, abilities, lore, sort, starter) values
  ('cindrel',    '{Cindrel,Cindrion,Cindraxis}',       'ember', 'common',    'speedster', 100, 26, 16, 26, '{ember_bite,flicker_dash,wildfire_tail}',      'A fox kit whose tail never stops smouldering. It follows travellers to warm itself by their campfires.', 1, true),
  ('magmaw',     '{Magmaw,Magmaul,Magmagorr}',         'ember', 'uncommon',  'guardian',  130, 24, 28, 10, '{ember_bite,molten_hide,eruption}',            'Sleeps inside cooling lava flows. When it yawns, the ground trembles.', 2, false),
  ('pyrewing',   '{Pyrewing,Pyreshade,Pyremonarch}',   'ember', 'rare',      'mystic',     95, 27, 18, 28, '{ember_bite,scorch_dust,phoenix_veil}',        'A moth drawn not to flame but to the hope that flames bring.', 3, false),
  ('ashkarion',  '{Ashling,Ashkar,Ashkarion}',         'ember', 'legendary', 'striker',   120, 34, 24, 22, '{ember_bite,obsidian_claw,cataclysm_breath}',  'Born from the first volcano. Its scales are cooled obsidian older than the rift itself.', 4, false),
  ('bubbloo',    '{Bubbloo,Bubblune,Bubblorn}',        'tide',  'common',    'support',   115, 20, 20, 20, '{tide_lash,bubble_shield,rain_of_renewal}',    'A cheerful axolotl that blows bubbles which heal small wounds.', 5, true),
  ('coralisk',   '{Corallet,Coralisk,Coraliskar}',     'tide',  'uncommon',  'guardian',  125, 23, 27, 14, '{tide_lash,coral_spines,reef_crush}',          'A serpent that grows a living reef along its spine.', 6, false),
  ('leviathorn', '{Spinefin,Thornfin,Leviathorn}',     'tide',  'epic',      'striker',   130, 31, 24, 18, '{tide_lash,riptide,abyssal_maw}',              'Sailors mistake its back for an island – once.', 7, false),
  ('thalassyr',  '{Tidelet,Thalass,Thalassyr}',        'tide',  'mythic',    'mystic',    135, 33, 27, 26, '{tide_lash,moonpull,world_wave}',              'The ocean dreaming of itself. Tides rise and fall with its breath.', 8, false),
  ('mossling',   '{Mossling,Mosswarden,Mossmonarch}',  'grove', 'common',    'guardian',  120, 21, 24, 14, '{thorn_jab,photosynth,overgrowth}',            'A sprout that wandered off from its forest. Flowers bloom where it naps.', 9, true),
  ('thornquill', '{Quillet,Thornquill,Briarquill}',    'grove', 'uncommon',  'striker',   105, 27, 21, 20, '{thorn_jab,quill_volley,briar_storm}',         'Curls into a ball of briars when startled – and it is startled often.', 10, false),
  ('bloomwyrm',  '{Budwyrm,Bloomwyrm,Blossomwyrm}',    'grove', 'rare',      'mystic',    110, 26, 20, 24, '{thorn_jab,toxic_pollen,petal_requiem}',       'Its blossoms smell of honey. Its pollen is far less friendly.', 11, false),
  ('sylvarch',   '{Sylfawn,Sylvarn,Sylvarch}',         'grove', 'epic',      'support',   140, 26, 28, 16, '{thorn_jab,rootbind,ancient_bloom}',           'A stag whose antlers hold an entire canopy. Forests regrow in its tracks.', 12, false),
  ('voltkit',    '{Voltkit,Voltlynx,Voltigar}',        'storm', 'common',    'speedster',  95, 25, 15, 30, '{spark_strike,static_pounce,thunderclap}',     'A kitten so full of static that its fur stands on end – permanently.', 13, false),
  ('skyrend',    '{Gustling,Galerend,Skyrend}',        'storm', 'rare',      'speedster', 100, 28, 18, 32, '{spark_strike,tailwind,sky_rend}',             'A hawk that rides lightning instead of wind.', 14, false),
  ('thundrake',  '{Sparkwyrm,Thundrake,Thundraknar}',  'storm', 'epic',      'striker',   120, 32, 22, 24, '{spark_strike,charge_up,storm_breath}',        'Thunderstorms follow it like loyal hounds.', 15, false),
  ('tempestra',  '{Squallet,Tempest,Tempestra}',       'storm', 'legendary', 'mystic',    115, 33, 22, 31, '{spark_strike,chain_lightning,eye_of_the_storm}', 'A storm-griffin said to have carved the canyons of the rift.', 16, false),
  ('duskling',   '{Duskling,Duskwing,Duskreaver}',     'umbra', 'uncommon',  'mystic',    100, 25, 18, 27, '{shade_claw,hex,night_terror}',                'A bat-winged imp that steals shadows and wears them like cloaks.', 17, false),
  ('shadefang',  '{Shadepup,Shadefang,Shadowmaw}',     'umbra', 'rare',      'striker',   110, 30, 20, 26, '{shade_claw,shadow_step,eclipse_fang}',        'Hunts in silence. You only see its eyes – and only once.', 18, false),
  ('wraithmoth', '{Wispmoth,Wraithmoth,Wraithmonarch}', 'umbra', 'epic',     'mystic',    115, 28, 22, 27, '{shade_claw,soul_siphon,veil_of_dread}',       'Its wings are woven from forgotten memories.', 19, false),
  ('nyxareth',   '{Nyxling,Nyxar,Nyxareth}',           'umbra', 'mythic',    'striker',   130, 36, 25, 28, '{shade_claw,void_rend,event_horizon}',         'A serpent coiled around the space between stars. Light bends to avoid it.', 20, false),
  ('lumibun',    '{Lumibun,Lumihare,Lumicrown}',       'lumen', 'common',    'support',   105, 21, 19, 25, '{radiant_tap,soothing_glow,moonbeam_burst}',   'Its ears glow softly at night, guiding lost travellers home.', 21, false),
  ('prismite',   '{Prismite,Prismara,Prismatrix}',     'lumen', 'uncommon',  'guardian',  125, 22, 30, 12, '{radiant_tap,prism_guard,refraction_beam}',    'A living crystal that splits sunlight into shields.', 22, false),
  ('solowl',     '{Glowlet,Solowl,Solaris}',           'lumen', 'rare',      'mystic',    105, 27, 20, 25, '{radiant_tap,dazzle,solar_judgment}',          'Keeps watch over the dawn so that the sun never forgets to rise.', 23, false),
  ('seraphyx',   '{Seralet,Seraph,Seraphyx}',          'lumen', 'legendary', 'support',   130, 31, 26, 24, '{radiant_tap,radiant_aegis,divine_roar}',      'A winged lion of the high sky. Its roar is said to end eclipses.', 24, false)
on conflict (id) do update set names = excluded.names, element = excluded.element, rarity = excluded.rarity,
  role = excluded.role, base_hp = excluded.base_hp, base_atk = excluded.base_atk, base_def = excluded.base_def,
  base_spd = excluded.base_spd, abilities = excluded.abilities, lore = excluded.lore, sort = excluded.sort,
  starter = excluded.starter;

insert into public.chest_types (id, name, tier, description, weights, pets, coins_min, coins_max, gems_min, gems_max, essence_min, essence_max, price_coins, price_gems) values
  ('rift',   'Rift Chest',   1, 'A chest washed up from the rift. Mostly common creatures – but you never know.',
     '{"common":6200,"uncommon":2700,"rare":900,"epic":180,"legendary":20,"mythic":0}',       1,  40,  90, 0, 0,  0,  0, 350, null),
  ('arcane', 'Arcane Chest', 2, 'Sealed with arcane runes. Good odds for rare creatures.',
     '{"common":3200,"uncommon":3700,"rare":2300,"epic":650,"legendary":130,"mythic":20}',    1, 100, 200, 0, 3,  5, 10, null, 90),
  ('astral', 'Astral Chest', 3, 'Fallen from the star-sea. Two creatures, uncommon or better.',
     '{"common":0,"uncommon":2500,"rare":4300,"epic":2400,"legendary":700,"mythic":100}',     2, 200, 400, 0, 5, 20, 40, null, 260),
  ('nexus',  'Nexus Chest',  4, 'The heart of the rift. Three creatures, rare or better. Earned, never sold.',
     '{"common":0,"uncommon":0,"rare":3500,"epic":4200,"legendary":1800,"mythic":500}',       3, 400, 800, 5, 15, 50, 100, null, null)
on conflict (id) do update set name = excluded.name, tier = excluded.tier, description = excluded.description,
  weights = excluded.weights, pets = excluded.pets, coins_min = excluded.coins_min, coins_max = excluded.coins_max,
  gems_min = excluded.gems_min, gems_max = excluded.gems_max, essence_min = excluded.essence_min,
  essence_max = excluded.essence_max, price_coins = excluded.price_coins, price_gems = excluded.price_gems;

-- Daily login: day 3 brings a Rift Chest, day 7 an Arcane Chest.
update public.login_reward_days set chest = case day when 3 then 'rift' when 7 then 'arcane' else null end;

-- -----------------------------------------------------------------------------
-- Internal helpers
-- -----------------------------------------------------------------------------

-- Stats of a pet. Integer maths only, mirrored exactly by src/game/stats.ts (tested).
--   stat = base x rarity_bp x level_bp x stage_bp / 10^12, rounded half up
create or replace function nexus_private.pet_stats(p_species text, p_level int, p_stage int)
returns jsonb
language sql stable
set search_path = ''
as $$
  with f as (
    select s.base_hp, s.base_atk, s.base_def, s.base_spd,
           r.stat_bp::bigint as rbp,
           (10000 + 500 * (p_level - 1))::bigint as lbp,
           (array[10000, 11200, 12500])[p_stage]::bigint as sbp
    from public.species s join public.rarities r on r.id = s.rarity
    where s.id = p_species
  ), v as (
    select (base_hp  * rbp * lbp * sbp + 500000000000) / 1000000000000 as hp,
           (base_atk * rbp * lbp * sbp + 500000000000) / 1000000000000 as atk,
           (base_def * rbp * lbp * sbp + 500000000000) / 1000000000000 as def,
           (base_spd * rbp * lbp * sbp + 500000000000) / 1000000000000 as spd
    from f
  )
  select jsonb_build_object('hp', hp, 'atk', atk, 'def', def, 'spd', spd,
                            'power', hp / 4 + atk + def + spd)
  from v
$$;

create or replace function nexus_private.max_level(p_stage int)
returns int language sql immutable set search_path = ''
as $$ select (array[20, 35, 50])[p_stage] $$;

create or replace function nexus_private.grant_chest(p_user uuid, p_type text, p_source text)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  cid uuid;
begin
  insert into public.player_chests (owner_id, chest_type, source) values (p_user, p_type, p_source)
    returning id into cid;
  return cid;
end $$;

-- Creates a pet and records the species in the codex. Returns the pet as JSON.
create or replace function nexus_private.grant_pet(p_user uuid, p_species text, p_source text)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  pet public.player_pets;
  is_new boolean;
begin
  if (select count(*) from public.player_pets where owner_id = p_user) >= 300 then
    raise exception 'Your collection is full (300). Release some pets first.' using errcode = 'P0001';
  end if;
  insert into public.player_pets (owner_id, species_id, obtained_from) values (p_user, p_species, p_source)
    returning * into pet;
  insert into public.player_species (owner_id, species_id) values (p_user, p_species)
    on conflict (owner_id, species_id) do update set times_found = public.player_species.times_found + 1
    returning (xmax = 0) into is_new;
  return to_jsonb(pet) || jsonb_build_object('is_new', is_new);
end $$;

-- Weighted rarity roll using a chest's published weights.
create or replace function nexus_private.roll_rarity(p_weights jsonb)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  total int;
  roll int;
  acc int := 0;
  r record;
begin
  select sum((p_weights ->> id)::int) into total from public.rarities where (p_weights ->> id) is not null;
  roll := floor(random() * total)::int;
  for r in select id from public.rarities order by rank loop
    acc := acc + coalesce((p_weights ->> r.id)::int, 0);
    if roll < acc then
      return r.id;
    end if;
  end loop;
  return 'common';
end $$;

create or replace function nexus_private.rand_between(lo int, hi int)
returns int language sql volatile set search_path = ''
as $$ select lo + floor(random() * (hi - lo + 1))::int $$;

-- Level-up rewards now include chests.
create or replace function nexus_private.level_up_reward(p_user uuid, p_level int)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  coins int := 100 + 25 * p_level;
  gems  int := case when p_level % 5 = 0 then 25 else 5 end;
  chest text := case when p_level % 10 = 0 then 'astral' when p_level % 5 = 0 then 'arcane' else 'rift' end;
begin
  perform nexus_private.add_currency(p_user, 'coins', coins, 'level_up');
  perform nexus_private.add_currency(p_user, 'gems', gems, 'level_up');
  perform nexus_private.grant_chest(p_user, chest, 'level_up');
  return jsonb_build_object('level', p_level, 'coins', coins, 'gems', gems, 'chest', chest);
end $$;

-- HUD state now includes collection counters and the team.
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
      'next_day', case
        when d.last_claim_date >= nexus_private.game_date() - 1 then (d.streak % 7) + 1
        else 1 end,
      'streak_alive', coalesce(d.last_claim_date >= nexus_private.game_date() - 1, false)
    ),
    'collection', jsonb_build_object(
      'pets', (select count(*) from public.player_pets where owner_id = p.id),
      'species', (select count(*) from public.player_species where owner_id = p.id),
      'species_total', (select count(*) from public.species where released),
      'chests', (select count(*) from public.player_chests where owner_id = p.id and opened_at is null)
    ),
    'team', coalesce((select to_jsonb(t.pets) from public.teams t where t.owner_id = p.id), '[]'::jsonb),
    'server_date', nexus_private.game_date()
  )
  from public.profiles p
  join public.wallets w on w.user_id = p.id
  left join public.daily_logins d on d.user_id = p.id
  where p.id = p_user
$$;

-- Daily reward now also grants the day's chest.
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
  if reward.chest is not null then
    perform nexus_private.grant_chest(uid, reward.chest, 'daily_reward');
  end if;
  level_ups := nexus_private.add_player_xp(uid, reward.xp);

  return jsonb_build_object(
    'day', cycle_day,
    'streak', new_streak,
    'reward', jsonb_build_object('coins', reward.coins, 'gems', reward.gems, 'xp', reward.xp, 'chest', reward.chest),
    'level_ups', level_ups,
    'state', nexus_private.player_state(uid)
  );
end $$;

-- -----------------------------------------------------------------------------
-- Public API
-- -----------------------------------------------------------------------------

-- All static game data in one round trip.
create or replace function public.get_catalog()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'rarities',  (select jsonb_agg(to_jsonb(r) order by r.rank) from public.rarities r),
    'species',   (select jsonb_agg(to_jsonb(s) order by s.sort) from public.species s where s.released),
    'abilities', (select jsonb_object_agg(a.id, to_jsonb(a)) from public.abilities a),
    'chests',    (select jsonb_agg(to_jsonb(c) order by c.tier) from public.chest_types c),
    'login_rewards', (select jsonb_agg(to_jsonb(l) order by l.day) from public.login_reward_days l)
  )
$$;

create or replace function public.choose_starter(p_species text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  pet jsonb;
begin
  perform 1 from public.profiles where id = uid for update;
  if exists (select 1 from public.player_pets where owner_id = uid) then
    raise exception 'You already have your first companion.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.species where id = p_species and starter and released) then
    raise exception 'That creature cannot be chosen as a starter.' using errcode = 'P0001';
  end if;
  pet := nexus_private.grant_pet(uid, p_species, 'starter');
  insert into public.teams (owner_id, pets) values (uid, array[(pet ->> 'id')::uuid])
    on conflict (owner_id) do update set pets = excluded.pets, updated_at = now();
  update public.profiles set avatar_species = p_species where id = uid;
  perform nexus_private.grant_chest(uid, 'rift', 'welcome');
  perform nexus_private.grant_chest(uid, 'arcane', 'welcome');
  return jsonb_build_object('pet', pet, 'state', nexus_private.player_state(uid));
end $$;

create or replace function public.open_chest(p_chest uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  chest public.player_chests;
  ct public.chest_types;
  pets jsonb := '[]'::jsonb;
  v_rarity text;
  sp text;
  coins int;
  gems int;
  essence int;
  result jsonb;
begin
  select * into chest from public.player_chests where id = p_chest and owner_id = uid for update;
  if not found then
    raise exception 'Chest not found.' using errcode = 'P0001';
  end if;
  if chest.opened_at is not null then
    raise exception 'This chest is already open.' using errcode = 'P0001';
  end if;
  select * into ct from public.chest_types where id = chest.chest_type;

  for i in 1 .. ct.pets loop
    v_rarity := nexus_private.roll_rarity(ct.weights);
    sp := null;
    select s.id into sp from public.species s where s.rarity = v_rarity and s.released order by random() limit 1;
    if sp is null then -- no creature of that rarity released yet: fall back to the next lower rarity that has one
      select s.id into sp from public.species s join public.rarities r on r.id = s.rarity
        where s.released and r.rank <= (select x.rank from public.rarities x where x.id = v_rarity)
        order by r.rank desc, random() limit 1;
    end if;
    pets := pets || jsonb_build_array(nexus_private.grant_pet(uid, sp, 'chest:' || ct.id));
  end loop;

  coins := nexus_private.rand_between(ct.coins_min, ct.coins_max);
  gems := nexus_private.rand_between(ct.gems_min, ct.gems_max);
  essence := nexus_private.rand_between(ct.essence_min, ct.essence_max);
  perform nexus_private.add_currency(uid, 'coins', coins, 'chest');
  perform nexus_private.add_currency(uid, 'gems', gems, 'chest');
  perform nexus_private.add_currency(uid, 'essence', essence, 'chest');

  update public.player_chests set opened_at = now() where id = p_chest;
  result := jsonb_build_object('chest_type', ct.id, 'pets', pets, 'coins', coins, 'gems', gems, 'essence', essence);
  insert into public.chest_openings (owner_id, chest_type, result) values (uid, ct.id, result);
  return result || jsonb_build_object('state', nexus_private.player_state(uid));
end $$;

create or replace function public.buy_chest(p_type text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  ct public.chest_types;
  cid uuid;
begin
  select * into ct from public.chest_types where id = p_type;
  if not found or (ct.price_coins is null and ct.price_gems is null) then
    raise exception 'That chest is not for sale.' using errcode = 'P0001';
  end if;
  if ct.price_coins is not null then
    perform nexus_private.add_currency(uid, 'coins', -ct.price_coins, 'shop:' || ct.id);
  else
    perform nexus_private.add_currency(uid, 'gems', -ct.price_gems, 'shop:' || ct.id);
  end if;
  cid := nexus_private.grant_chest(uid, ct.id, 'shop');
  return jsonb_build_object('chest_id', cid, 'state', nexus_private.player_state(uid));
end $$;

create or replace function public.set_team(p_pets uuid[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  n int := coalesce(array_length(p_pets, 1), 0);
begin
  if n < 1 or n > 3 then
    raise exception 'A team needs one to three pets.' using errcode = 'P0001';
  end if;
  if (select count(distinct x) from unnest(p_pets) x) <> n then
    raise exception 'Each pet can only be in the team once.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.player_pets where owner_id = uid and id = any (p_pets)) <> n then
    raise exception 'You can only use your own pets.' using errcode = 'P0001';
  end if;
  insert into public.teams (owner_id, pets) values (uid, p_pets)
    on conflict (owner_id) do update set pets = excluded.pets, updated_at = now();
  return nexus_private.player_state(uid);
end $$;

create or replace function public.update_pet(p_pet uuid, p_nickname text, p_favorite boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  clean text := nullif(btrim(coalesce(p_nickname, '')), '');
  pet public.player_pets;
begin
  if clean is not null and clean !~ '^[A-Za-z0-9 _-]{1,16}$' then
    raise exception 'Nicknames need 1-16 letters, numbers, spaces, - or _.' using errcode = 'P0001';
  end if;
  update public.player_pets set nickname = clean, favorite = coalesce(p_favorite, favorite)
    where id = p_pet and owner_id = uid
    returning * into pet;
  if not found then
    raise exception 'Pet not found.' using errcode = 'P0001';
  end if;
  return to_jsonb(pet);
end $$;

create or replace function public.release_pet(p_pet uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := nexus_private.require_user();
  pet public.player_pets;
  gain int;
begin
  select * into pet from public.player_pets where id = p_pet and owner_id = uid for update;
  if not found then
    raise exception 'Pet not found.' using errcode = 'P0001';
  end if;
  if pet.favorite then
    raise exception 'Favourites cannot be released. Unfavourite it first.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.teams where owner_id = uid and p_pet = any (pets)) then
    raise exception 'This pet is in your team. Swap it out first.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.player_pets where owner_id = uid) <= 1 then
    raise exception 'You cannot release your last companion.' using errcode = 'P0001';
  end if;

  select r.essence_value * pet.stage + pet.level / 2 into gain
    from public.species s join public.rarities r on r.id = s.rarity where s.id = pet.species_id;
  delete from public.player_pets where id = p_pet;
  perform nexus_private.add_currency(uid, 'essence', gain, 'release');
  return jsonb_build_object('essence', gain, 'state', nexus_private.player_state(uid));
end $$;

-- -----------------------------------------------------------------------------
-- Privileges & RLS
-- -----------------------------------------------------------------------------
alter table public.rarities       enable row level security;
alter table public.abilities      enable row level security;
alter table public.species        enable row level security;
alter table public.chest_types    enable row level security;
alter table public.player_pets    enable row level security;
alter table public.player_species enable row level security;
alter table public.player_chests  enable row level security;
alter table public.chest_openings enable row level security;
alter table public.teams          enable row level security;

revoke all on public.rarities, public.abilities, public.species, public.chest_types, public.player_pets,
              public.player_species, public.player_chests, public.chest_openings, public.teams
  from anon, authenticated;

grant select on public.rarities, public.abilities, public.species, public.chest_types to anon, authenticated;
grant select on public.player_pets, public.player_species, public.player_chests, public.chest_openings,
                public.teams to authenticated;

drop policy if exists "Catalog is public" on public.rarities;
create policy "Catalog is public" on public.rarities for select to anon, authenticated using (true);
drop policy if exists "Catalog is public" on public.abilities;
create policy "Catalog is public" on public.abilities for select to anon, authenticated using (true);
drop policy if exists "Catalog is public" on public.species;
create policy "Catalog is public" on public.species for select to anon, authenticated using (released);
drop policy if exists "Catalog is public" on public.chest_types;
create policy "Catalog is public" on public.chest_types for select to anon, authenticated using (true);

-- Collections, codex progress and teams are public game info (profiles, PvP scouting).
drop policy if exists "Players can view pets" on public.player_pets;
create policy "Players can view pets" on public.player_pets for select to authenticated using (true);
drop policy if exists "Players can view codex progress" on public.player_species;
create policy "Players can view codex progress" on public.player_species for select to authenticated using (true);
drop policy if exists "Players can view teams" on public.teams;
create policy "Players can view teams" on public.teams for select to authenticated using (true);

drop policy if exists "Players can view their chests" on public.player_chests;
create policy "Players can view their chests" on public.player_chests
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "Players can view their chest history" on public.chest_openings;
create policy "Players can view their chest history" on public.chest_openings
  for select to authenticated using (owner_id = (select auth.uid()));

revoke all on all functions in schema nexus_private from public, anon, authenticated;

revoke all on function public.get_catalog()                          from public;
revoke all on function public.choose_starter(text)                   from public, anon;
revoke all on function public.open_chest(uuid)                       from public, anon;
revoke all on function public.buy_chest(text)                        from public, anon;
revoke all on function public.set_team(uuid[])                       from public, anon;
revoke all on function public.update_pet(uuid, text, boolean)        from public, anon;
revoke all on function public.release_pet(uuid)                      from public, anon;
revoke all on function public.claim_daily_reward()                   from public, anon;

grant execute on function public.get_catalog()                       to anon, authenticated;
grant execute on function public.choose_starter(text)                to authenticated;
grant execute on function public.open_chest(uuid)                    to authenticated;
grant execute on function public.buy_chest(text)                     to authenticated;
grant execute on function public.set_team(uuid[])                    to authenticated;
grant execute on function public.update_pet(uuid, text, boolean)     to authenticated;
grant execute on function public.release_pet(uuid)                   to authenticated;
grant execute on function public.claim_daily_reward()                to authenticated;
