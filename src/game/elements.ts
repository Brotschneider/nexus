import { Droplet, Flame, Leaf, Moon, Sun, Zap, type LucideIcon } from "lucide-react";

export type ElementId = "ember" | "tide" | "grove" | "storm" | "umbra" | "lumen";
export type RarityId = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic";

export interface ElementInfo {
  id: ElementId;
  name: string;
  color: string;
  icon: LucideIcon;
  /** The element this one deals x1.5 damage to. */
  strongVs: ElementId;
}

/**
 * Two elemental triangles: Ember > Grove > Tide > Ember and Lumen > Umbra > Storm > Lumen.
 * Attacking the element you beat deals x1.5, attacking the one that beats you deals x0.67.
 */
export const ELEMENTS: Record<ElementId, ElementInfo> = {
  ember: { id: "ember", name: "Ember", color: "#ff7a3d", icon: Flame, strongVs: "grove" },
  grove: { id: "grove", name: "Grove", color: "#4ade80", icon: Leaf, strongVs: "tide" },
  tide: { id: "tide", name: "Tide", color: "#2bb5ff", icon: Droplet, strongVs: "ember" },
  storm: { id: "storm", name: "Storm", color: "#facc15", icon: Zap, strongVs: "lumen" },
  lumen: { id: "lumen", name: "Lumen", color: "#fff1a8", icon: Sun, strongVs: "umbra" },
  umbra: { id: "umbra", name: "Umbra", color: "#9b6bff", icon: Moon, strongVs: "storm" },
};

export const ELEMENT_ORDER: ElementId[] = ["ember", "tide", "grove", "storm", "umbra", "lumen"];

export function weakAgainst(e: ElementId): ElementId {
  return ELEMENT_ORDER.find((x) => ELEMENTS[x].strongVs === e)!;
}

export interface RarityInfo {
  id: RarityId;
  name: string;
  color: string;
  rank: number;
}

export const RARITIES: Record<RarityId, RarityInfo> = {
  common: { id: "common", name: "Common", color: "#a1a1b5", rank: 1 },
  uncommon: { id: "uncommon", name: "Uncommon", color: "#34d399", rank: 2 },
  rare: { id: "rare", name: "Rare", color: "#3b9cff", rank: 3 },
  epic: { id: "epic", name: "Epic", color: "#b26bff", rank: 4 },
  legendary: { id: "legendary", name: "Legendary", color: "#ffb627", rank: 5 },
  mythic: { id: "mythic", name: "Mythic", color: "#ff4f8b", rank: 6 },
};

export const RARITY_ORDER: RarityId[] = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
