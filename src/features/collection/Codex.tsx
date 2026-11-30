import { useMemo, useState } from "react";
import { ElementBadge, RarityBadge, rarityFrame } from "@/components/game/Badges";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PetArt } from "@/game/art/PetArt";
import { ELEMENTS } from "@/game/elements";
import type { Ability, Species } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { AbilityRow, StatBars } from "./PetDetail";

const NONE: Species[] = [];
const NO_ABILITIES: Record<string, Ability> = {};

/** Every creature in the game. Undiscovered ones stay silhouettes until you find them. */
export function Codex() {
  const all = useCatalog((s) => s.catalog?.species) ?? NONE;
  const abilities = useCatalog((s) => s.catalog?.abilities) ?? NO_ABILITIES;
  const codex = usePets((s) => s.codex);
  const [open, setOpen] = useState<Species | null>(null);
  const known = useMemo(() => new Set((codex ?? []).map((c) => c.species_id)), [codex]);

  return (
    <div className="space-y-5">
      <div className="glass rounded-2xl p-5">
        <div className="flex items-baseline justify-between">
          <p className="font-semibold">Discovered</p>
          <p className="tabular-nums text-muted">
            <span className="text-lg font-semibold text-ink">{known.size}</span> / {all.length}
          </p>
        </div>
        <ProgressBar className="mt-3" value={known.size} max={all.length} tone="cyan" label="Codex completion" />
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {all.map((s) => {
          const found = known.has(s.id);
          const frame = rarityFrame(s.rarity);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setOpen(s)}
              className={cn("rounded-2xl p-[1.5px] text-left transition-transform hover:-translate-y-1", frame.className, !found && "opacity-80")}
              style={frame.style}
              aria-label={found ? s.names[0] : "Undiscovered creature"}
            >
              <div className="overflow-hidden rounded-[15px] bg-panel">
                <div className="aspect-square" style={found ? { background: `radial-gradient(circle at 50% 60%, ${ELEMENTS[s.element].color}2e, transparent 70%)` } : undefined}>
                  <PetArt species={s.id} element={s.element} silhouette={!found} aura={false} className="size-full" />
                </div>
                <div className="px-2.5 pb-2.5 pt-1.5">
                  <p className="truncate text-sm font-semibold">{found ? s.names[0] : "???"}</p>
                  <p className="text-[11px] text-faint">#{String(s.sort).padStart(2, "0")}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={open ? (known.has(open.id) ? open.names[0] : "Undiscovered") : ""} className="sm:max-w-2xl">
        {open && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <RarityBadge rarity={open.rarity} />
              <ElementBadge element={open.element} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {open.names.map((n, i) => (
                <div key={n} className="rounded-xl border border-line bg-abyss/40 p-2 text-center">
                  <PetArt species={open.id} element={open.element} stage={i + 1} silhouette={!known.has(open.id)} className="mx-auto aspect-square w-full" />
                  <p className="truncate text-xs text-muted">{known.has(open.id) ? n : "???"}</p>
                </div>
              ))}
            </div>
            {known.has(open.id) ? (
              <>
                <p className="text-sm italic leading-relaxed text-faint">“{open.lore}”</p>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Stats at level 1</p>
                  <StatBars species={open} level={1} stage={1} />
                </div>
                <ul className="space-y-2">{open.abilities.map((id) => abilities[id] && <AbilityRow key={id} ability={abilities[id]} />)}</ul>
              </>
            ) : (
              <p className="text-muted">This creature hasn't crossed your path yet. Open chests to discover it.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
