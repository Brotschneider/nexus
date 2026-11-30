import { supabase } from "./supabase";
import type { DailyClaimResult, LoginRewardDay, PlayerState } from "./types";

/** Error with a message that is safe to show to players. */
export class GameError extends Error {}

function friendly(message: string) {
  if (/JWT|session|signed in/i.test(message)) return "Your session expired. Please sign in again.";
  if (/Failed to fetch|NetworkError|network/i.test(message)) return "Connection problem. Check your internet and try again.";
  return message;
}

/** Calls a server function. All game rules are enforced there, never in the browser. */
export async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new GameError(friendly(error.message));
  return data as T;
}

export const api = {
  playerState: () => rpc<PlayerState>("get_player_state"),
  claimDaily: () => rpc<DailyClaimResult>("claim_daily_reward"),
  usernameAvailable: (name: string) => rpc<boolean>("is_username_available", { p_username: name }),
  updateUsername: (name: string) => rpc<PlayerState>("update_username", { p_username: name }),

  async loginRewards() {
    const { data, error } = await supabase.from("login_reward_days").select("*").order("day");
    if (error) throw new GameError(friendly(error.message));
    return data as LoginRewardDay[];
  },
};
