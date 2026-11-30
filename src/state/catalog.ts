import { create } from "zustand";
import { api } from "@/lib/api";
import type { Ability, Catalog, ChestType, Species } from "@/lib/types";

interface CatalogStore {
  catalog: Catalog | null;
  species: Record<string, Species>;
  chests: Record<string, ChestType>;
  error: string | null;
  load: () => Promise<void>;
}

/** Static game data (creatures, abilities, chests), loaded once per session from the server. */
export const useCatalog = create<CatalogStore>((set, get) => ({
  catalog: null,
  species: {},
  chests: {},
  error: null,
  async load() {
    if (get().catalog) return;
    try {
      const catalog = await api.catalog();
      set({
        catalog,
        species: Object.fromEntries(catalog.species.map((s) => [s.id, s])),
        chests: Object.fromEntries(catalog.chests.map((c) => [c.id, c])),
        error: null,
      });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
}));

export function abilityOf(id: string): Ability | undefined {
  return useCatalog.getState().catalog?.abilities[id];
}
