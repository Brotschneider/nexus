import { supabase } from "./supabase";
import type {
  Catalog,
  CodexEntry,
  DailyClaimResult,
  OpenChestResult,
  PlayerChest,
  PlayerPet,
  PlayerState,
} from "./types";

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

async function select<T>(query: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw new GameError(friendly(error.message));
  return data as T;
}

async function uid() {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new GameError("Your session expired. Please sign in again.");
  return id;
}

export const api = {
  // Phase 1
  playerState: () => rpc<PlayerState>("get_player_state"),
  claimDaily: () => rpc<DailyClaimResult>("claim_daily_reward"),
  usernameAvailable: (name: string) => rpc<boolean>("is_username_available", { p_username: name }),
  updateUsername: (name: string) => rpc<PlayerState>("update_username", { p_username: name }),

  // Phase 2
  catalog: () => rpc<Catalog>("get_catalog"),
  chooseStarter: (species: string) => rpc<{ pet: PlayerPet; state: PlayerState }>("choose_starter", { p_species: species }),
  openChest: (id: string) => rpc<OpenChestResult>("open_chest", { p_chest: id }),
  buyChest: (type: string) => rpc<{ chest_id: string; state: PlayerState }>("buy_chest", { p_type: type }),
  setTeam: (pets: string[]) => rpc<PlayerState>("set_team", { p_pets: pets }),
  updatePet: (id: string, nickname: string | null, favorite: boolean | null) =>
    rpc<PlayerPet>("update_pet", { p_pet: id, p_nickname: nickname, p_favorite: favorite }),
  releasePet: (id: string) => rpc<{ essence: number; state: PlayerState }>("release_pet", { p_pet: id }),
  setAvatar: (species: string) => rpc<PlayerState>("set_avatar", { p_species: species }),

  async myPets() {
    const me = await uid();
    return select<PlayerPet[]>(supabase.from("player_pets").select("*").eq("owner_id", me).order("created_at", { ascending: false }));
  },
  async myChests() {
    return select<PlayerChest[]>(
      supabase.from("player_chests").select("id, chest_type, source, created_at").is("opened_at", null).order("created_at"),
    );
  },
  async myCodex() {
    const me = await uid();
    return select<CodexEntry[]>(supabase.from("player_species").select("species_id, first_at, times_found").eq("owner_id", me));
  },
};
