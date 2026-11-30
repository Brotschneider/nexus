import type { ElementId, RarityId } from "@/game/elements";

/** Shapes returned by the server functions (see supabase/migrations). */

export interface Profile {
  id: string;
  username: string;
  username_changed_at: string | null;
  avatar_species: string | null;
  title: string | null;
  level: number;
  xp: number;
  xp_to_next: number;
  rating: number;
  peak_rating: number;
  pvp_wins: number;
  pvp_losses: number;
  created_at: string;
  last_seen_at: string;
}

export interface Wallet {
  coins: number;
  gems: number;
  essence: number;
}

export interface DailyStatus {
  streak: number;
  claimed_today: boolean;
  next_day: number;
  streak_alive: boolean;
}

export interface CollectionSummary {
  pets: number;
  species: number;
  species_total: number;
  chests: number;
}

export interface PlayerState {
  profile: Profile;
  wallet: Wallet;
  daily: DailyStatus;
  collection: CollectionSummary;
  /** Pet ids in team order. */
  team: string[];
  server_date: string;
}

export interface LevelUp {
  level: number;
  coins: number;
  gems: number;
  chest?: string | null;
}

export interface LoginRewardDay {
  day: number;
  coins: number;
  gems: number;
  xp: number;
  chest: string | null;
}

export interface DailyClaimResult {
  day: number;
  streak: number;
  reward: { coins: number; gems: number; xp: number; chest: string | null };
  level_ups: LevelUp[];
  state: PlayerState;
}

// ---------------------------------------------------------------------------
// Phase 2: collection
// ---------------------------------------------------------------------------

export interface AbilityEffect {
  t: "burn" | "poison" | "stun" | "heal" | "team_heal" | "drain" | "shield" | "buff" | "debuff" | "hits" | "execute" | "cleanse" | "recoil";
  chance?: number;
  turns?: number;
  pct?: number;
  stat?: "atk" | "def" | "spd";
  n?: number;
  below?: number;
  bonus?: number;
}

export interface Ability {
  id: string;
  name: string;
  element: ElementId;
  slot: "basic" | "skill" | "ultimate";
  power: number;
  cooldown: number;
  priority: number;
  effects: AbilityEffect[];
  description: string;
}

export interface Species {
  id: string;
  names: [string, string, string];
  element: ElementId;
  rarity: RarityId;
  role: "striker" | "guardian" | "speedster" | "mystic" | "support";
  base_hp: number;
  base_atk: number;
  base_def: number;
  base_spd: number;
  abilities: [string, string, string];
  lore: string;
  sort: number;
  starter: boolean;
}

export interface Rarity {
  id: RarityId;
  rank: number;
  name: string;
  stat_bp: number;
  essence_value: number;
}

export interface ChestType {
  id: string;
  name: string;
  tier: number;
  description: string;
  weights: Record<RarityId, number>;
  pets: number;
  coins_min: number;
  coins_max: number;
  gems_min: number;
  gems_max: number;
  essence_min: number;
  essence_max: number;
  price_coins: number | null;
  price_gems: number | null;
}

export interface Catalog {
  rarities: Rarity[];
  species: Species[];
  abilities: Record<string, Ability>;
  chests: ChestType[];
  login_rewards: LoginRewardDay[];
}

export interface PlayerPet {
  id: string;
  owner_id: string;
  species_id: string;
  level: number;
  xp: number;
  stage: number;
  nickname: string | null;
  favorite: boolean;
  obtained_from: string;
  created_at: string;
  is_new?: boolean;
}

export interface PlayerChest {
  id: string;
  chest_type: string;
  source: string;
  created_at: string;
}

export interface CodexEntry {
  species_id: string;
  first_at: string;
  times_found: number;
}

export interface OpenChestResult {
  chest_type: string;
  pets: PlayerPet[];
  coins: number;
  gems: number;
  essence: number;
  state: PlayerState;
}
