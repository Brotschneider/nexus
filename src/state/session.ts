import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { api } from "@/lib/api";
import { backendConfigured, supabase } from "@/lib/supabase";
import type { PlayerState } from "@/lib/types";

type Status = "loading" | "signed-out" | "signed-in";

interface SessionStore {
  status: Status;
  session: Session | null;
  player: PlayerState | null;
  loadError: string | null;
  init: () => () => void;
  refresh: () => Promise<void>;
  setPlayer: (p: PlayerState) => void;
  signOut: () => Promise<void>;
}

export const useSession = create<SessionStore>((set, get) => ({
  status: "loading",
  session: null,
  player: null,
  loadError: null,

  init() {
    if (!backendConfigured) {
      set({ status: "signed-out" });
      return () => {};
    }
    const apply = async (session: Session | null) => {
      if (!session) {
        set({ status: "signed-out", session: null, player: null });
        return;
      }
      const sameUser = get().session?.user.id === session.user.id && get().player;
      set({ session });
      if (sameUser) return; // token refresh: keep the loaded player state
      try {
        const player = await api.playerState();
        set({ player, status: "signed-in", loadError: null });
      } catch (e) {
        set({ status: "signed-in", loadError: (e as Error).message });
      }
    };
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Never await Supabase calls inside this callback (can deadlock the auth lock).
      setTimeout(() => void apply(session), 0);
    });
    return () => data.subscription.unsubscribe();
  },

  async refresh() {
    try {
      const player = await api.playerState();
      set({ player, loadError: null });
    } catch (e) {
      set({ loadError: (e as Error).message });
    }
  },

  setPlayer(player) {
    set({ player });
  },

  async signOut() {
    await supabase.auth.signOut();
    set({ status: "signed-out", session: null, player: null });
  },
}));
