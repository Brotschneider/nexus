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

export interface PlayerState {
  profile: Profile;
  wallet: Wallet;
  daily: DailyStatus;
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
