/**
 * Pet stat formula – an exact mirror of nexus_private.pet_stats (SQL).
 * Integer maths only so both sides round identically (verified by tests/db/collection.test.ts).
 * The server value is authoritative for battles; this is for display and previews.
 */

export interface BaseStats {
  base_hp: number;
  base_atk: number;
  base_def: number;
  base_spd: number;
}

export interface PetStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  power: number;
}

export const RARITY_BP: Record<string, number> = {
  common: 10000,
  uncommon: 10600,
  rare: 11300,
  epic: 12100,
  legendary: 13000,
  mythic: 14000,
};

export const STAGE_BP = [10000, 11200, 12500] as const;
export const MAX_LEVEL = [20, 35, 50] as const;

function scale(base: number, rbp: number, lbp: number, sbp: number) {
  // (base*rbp*lbp*sbp + 5e11) / 1e12, floored. The product stays far below 2^53.
  return Math.floor((base * rbp * lbp * sbp + 500_000_000_000) / 1_000_000_000_000);
}

export function petStats(species: BaseStats & { rarity: string }, level: number, stage: number): PetStats {
  const rbp = RARITY_BP[species.rarity] ?? 10000;
  const lbp = 10000 + 500 * (level - 1);
  const sbp = STAGE_BP[stage - 1] ?? 10000;
  const hp = scale(species.base_hp, rbp, lbp, sbp);
  const atk = scale(species.base_atk, rbp, lbp, sbp);
  const def = scale(species.base_def, rbp, lbp, sbp);
  const spd = scale(species.base_spd, rbp, lbp, sbp);
  return { hp, atk, def, spd, power: Math.floor(hp / 4) + atk + def + spd };
}
