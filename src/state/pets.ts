import { create } from "zustand";
import { api } from "@/lib/api";
import type { CodexEntry, PlayerChest, PlayerPet } from "@/lib/types";

interface PetsStore {
  pets: PlayerPet[] | null;
  chests: PlayerChest[] | null;
  codex: CodexEntry[] | null;
  loadPets: (force?: boolean) => Promise<void>;
  loadChests: () => Promise<void>;
  loadCodex: () => Promise<void>;
  addPets: (pets: PlayerPet[]) => void;
  updatePet: (pet: PlayerPet) => void;
  removePet: (id: string) => void;
  reset: () => void;
}

/** The signed-in player's pets, unopened chests and codex. Server data, cached per session. */
export const usePets = create<PetsStore>((set, get) => ({
  pets: null,
  chests: null,
  codex: null,
  async loadPets(force) {
    if (get().pets && !force) return;
    set({ pets: await api.myPets() });
  },
  async loadChests() {
    set({ chests: await api.myChests() });
  },
  async loadCodex() {
    set({ codex: await api.myCodex() });
  },
  addPets(pets) {
    const current = get().pets;
    if (current) set({ pets: [...pets.map(({ is_new: _ignored, ...p }) => p), ...current] });
    const codex = get().codex;
    if (codex) {
      const known = new Set(codex.map((c) => c.species_id));
      const added = pets.filter((p) => !known.has(p.species_id));
      if (added.length) {
        set({
          codex: [...codex, ...added.map((p) => ({ species_id: p.species_id, first_at: p.created_at, times_found: 1 }))],
        });
      }
    }
  },
  updatePet(pet) {
    set({ pets: get().pets?.map((p) => (p.id === pet.id ? { ...p, ...pet } : p)) ?? null });
  },
  removePet(id) {
    set({ pets: get().pets?.filter((p) => p.id !== id) ?? null });
  },
  reset() {
    set({ pets: null, chests: null, codex: null });
  },
}));
