import { Heart, Shield } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { PetArt } from "@/game/art/PetArt";
import { ELEMENTS } from "@/game/elements";
import { petStats } from "@/game/stats";
import type { PlayerPet } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { RarityBadge, StageStars, rarityFrame } from "./Badges";

export function petName(pet: PlayerPet, names?: string[]) {
  return pet.nickname || names?.[pet.stage - 1] || pet.species_id;
}

interface PetCardProps {
  pet: PlayerPet;
  onClick?: () => void;
  inTeam?: boolean;
  selected?: boolean;
  compact?: boolean;
  className?: string;
}

/** Collectible card for one owned pet; the frame shows its rarity at a glance. */
export function PetCard({ pet, onClick, inTeam, selected, compact, className }: PetCardProps) {
  const species = useCatalog((s) => s.species[pet.species_id]);
  if (!species) return null;
  const frame = rarityFrame(species.rarity);
  const element = ELEMENTS[species.element];
  const stats = petStats(species, pet.level, pet.stage);
  const name = petName(pet, species.names);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative block w-full rounded-2xl p-[1.5px] text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:-translate-y-1",
        frame.className,
        selected && "ring-2 ring-cyan ring-offset-2 ring-offset-void",
        className,
      )}
      style={frame.style}
      aria-label={`${name}, ${species.rarity} ${element.name}, level ${pet.level}`}
      aria-pressed={selected === undefined ? undefined : selected}
    >
      <div className="overflow-hidden rounded-[15px] bg-panel">
        <div
          className="relative aspect-square"
          style={{ background: `radial-gradient(circle at 50% 60%, ${element.color}2e, transparent 70%)` }}
        >
          <PetArt
            species={pet.species_id}
            element={species.element}
            stage={pet.stage}
            aura={false}
            className="size-full transition-transform duration-300 group-hover:scale-[1.06]"
            title={name}
          />
          <span
            className="absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-void/70 backdrop-blur"
            style={{ color: element.color }}
            title={element.name}
          >
            <element.icon className="size-4" aria-hidden="true" />
          </span>
          <div className="absolute right-2 top-2 flex gap-1">
            {inTeam && (
              <span className="grid size-7 place-items-center rounded-full bg-cyan/20 text-cyan backdrop-blur" title="In your team">
                <Shield className="size-3.5" />
              </span>
            )}
            {pet.favorite && (
              <span className="grid size-7 place-items-center rounded-full bg-rose-500/20 text-rose-300 backdrop-blur" title="Favourite">
                <Heart className="size-3.5 fill-current" />
              </span>
            )}
          </div>
          <span className="absolute bottom-2 left-2 rounded-md bg-void/75 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-ink backdrop-blur">
            Lv {pet.level}
          </span>
        </div>
        {!compact && (
          <div className="space-y-1.5 px-3 pb-3 pt-2.5">
            <p className="truncate font-semibold leading-tight">{name}</p>
            <div className="flex items-center justify-between gap-2">
              <RarityBadge rarity={species.rarity} className="h-5 px-2 text-[10px]" />
              <StageStars stage={pet.stage} />
            </div>
            <p className="text-[11px] tabular-nums text-faint">Power {stats.power}</p>
          </div>
        )}
      </div>
    </button>
  );
}
