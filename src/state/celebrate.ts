import { create } from "zustand";
import type { LevelUp } from "@/lib/types";

/** Queue of level-ups to celebrate with a full-screen moment. */
interface CelebrateStore {
  levelUps: LevelUp[];
  queueLevelUps: (ups: LevelUp[] | undefined | null) => void;
  shift: () => void;
}

export const useCelebrate = create<CelebrateStore>((set, get) => ({
  levelUps: [],
  queueLevelUps(ups) {
    if (ups?.length) set({ levelUps: [...get().levelUps, ...ups] });
  },
  shift() {
    set({ levelUps: get().levelUps.slice(1) });
  },
}));
