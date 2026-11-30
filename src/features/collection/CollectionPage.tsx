import { motion } from "motion/react";
import { Pencil, Shield } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { PetCard } from "@/components/game/PetCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Panel } from "@/components/ui/Panel";
import { Spinner } from "@/components/ui/Spinner";
import { ELEMENTS, ELEMENT_ORDER, RARITIES, type ElementId } from "@/game/elements";
import { petStats } from "@/game/stats";
import type { PlayerPet } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";
import { Codex } from "./Codex";
import { PetDetail } from "./PetDetail";
import { TeamEditor } from "./TeamEditor";

type Sort = "power" | "rarity" | "level" | "newest";
const NO_TEAM: string[] = [];
type Tab = "pets" | "codex";

export function CollectionPage() {
  const pets = usePets((s) => s.pets);
  const loadPets = usePets((s) => s.loadPets);
  const loadCodex = usePets((s) => s.loadCodex);
  const species = useCatalog((s) => s.species);
  const team = useSession((s) => s.player?.team) ?? NO_TEAM;
  const [tab, setTab] = useState<Tab>("pets");
  const [element, setElement] = useState<ElementId | "all">("all");
  const [sort, setSort] = useState<Sort>("power");
  const [openPet, setOpenPet] = useState<PlayerPet | null>(null);
  const [editTeam, setEditTeam] = useState(false);

  useEffect(() => {
    Promise.all([loadPets(true), loadCodex()]).catch((e: Error) => toast.error("Couldn't load your collection", e.message));
  }, [loadPets, loadCodex]);

  // keep the open detail in sync with store updates (favourite, nickname…)
  const livePet = openPet ? (pets?.find((p) => p.id === openPet.id) ?? null) : null;

  const visible = useMemo(() => {
    const list = (pets ?? []).filter((p) => element === "all" || species[p.species_id]?.element === element);
    const power = (p: PlayerPet) => {
      const s = species[p.species_id];
      return s ? petStats(s, p.level, p.stage).power : 0;
    };
    const rank = (p: PlayerPet) => RARITIES[species[p.species_id]?.rarity ?? "common"].rank;
    return list.sort((a, b) => {
      if (sort === "power") return power(b) - power(a);
      if (sort === "rarity") return rank(b) - rank(a) || power(b) - power(a);
      if (sort === "level") return b.level - a.level || power(b) - power(a);
      return b.created_at.localeCompare(a.created_at);
    });
  }, [pets, element, sort, species]);

  const teamPets = team.map((id) => pets?.find((p) => p.id === id)).filter(Boolean) as PlayerPet[];
  const teamPower = teamPets.reduce((sum, p) => {
    const s = species[p.species_id];
    return sum + (s ? petStats(s, p.level, p.stage).power : 0);
  }, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-arcane-bright/80">Sanctuary</p>
          <h1 className="mt-1 text-3xl font-semibold">Collection</h1>
        </div>
        <div className="grid grid-cols-2 rounded-xl border border-line bg-abyss/70 p-1" role="tablist">
          {(["pets", "codex"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn("relative h-9 rounded-lg px-5 text-sm font-semibold capitalize transition-colors", tab === t ? "text-ink" : "text-faint hover:text-muted")}
            >
              {tab === t && <motion.span layoutId="collection-tab" className="absolute inset-0 rounded-lg bg-arcane/30" />}
              <span className="relative">{t === "pets" ? "My pets" : "Codex"}</span>
            </button>
          ))}
        </div>
      </header>

      {tab === "codex" ? (
        <Codex />
      ) : (
        <>
          <Panel
            eyebrow="Battle team"
            title={
              <span className="flex items-center gap-2">
                <Shield className="size-5 text-cyan" /> Team power <span className="tabular-nums text-cyan">{teamPower}</span>
              </span>
            }
            actions={
              <Button size="sm" variant="secondary" icon={<Pencil className="size-4" />} onClick={() => setEditTeam(true)} disabled={!pets?.length}>
                Edit team
              </Button>
            }
          >
            <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
              {[0, 1, 2].map((i) =>
                teamPets[i] ? (
                  <PetCard key={teamPets[i].id} pet={teamPets[i]} compact onClick={() => setOpenPet(teamPets[i])} />
                ) : (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setEditTeam(true)}
                    className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line-strong text-sm text-faint transition-colors hover:border-arcane hover:text-muted"
                  >
                    Slot {i + 1}
                  </button>
                ),
              )}
            </div>
          </Panel>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by element">
              <FilterChip active={element === "all"} onClick={() => setElement("all")}>
                All
              </FilterChip>
              {ELEMENT_ORDER.map((el) => {
                const e = ELEMENTS[el];
                return (
                  <FilterChip key={el} active={element === el} onClick={() => setElement(el)} color={e.color}>
                    <e.icon className="size-3.5" aria-hidden="true" />
                    {e.name}
                  </FilterChip>
                );
              })}
            </div>
            <label className="flex items-center gap-2 text-sm text-muted">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="h-9 rounded-lg border border-line-strong bg-abyss px-3 text-sm text-ink outline-none focus:border-arcane"
              >
                <option value="power">Power</option>
                <option value="rarity">Rarity</option>
                <option value="level">Level</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>

          {!pets ? (
            <div className="grid place-items-center py-16 text-muted">
              <Spinner />
            </div>
          ) : visible.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center">
              <p className="font-semibold">{pets.length ? "No pets of this element yet" : "Your sanctuary is empty"}</p>
              <p className="mt-1 text-sm text-muted">Open chests to find new creatures.</p>
              <Link to="/chests" className="mt-4 inline-block">
                <Button variant="secondary">Go to chests</Button>
              </Link>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
              {visible.map((p) => (
                <PetCard key={p.id} pet={p} inTeam={team.includes(p.id)} onClick={() => setOpenPet(p)} />
              ))}
            </motion.div>
          )}
        </>
      )}

      <PetDetail pet={livePet} onClose={() => setOpenPet(null)} inTeam={livePet ? team.includes(livePet.id) : false} />
      <TeamEditor open={editTeam} onClose={() => setEditTeam(false)} />
    </div>
  );
}

function FilterChip({ active, onClick, color, children }: { active: boolean; onClick: () => void; color?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
        active ? "border-transparent bg-white/10 text-ink" : "border-line text-muted hover:text-ink",
      )}
      style={active && color ? { boxShadow: `inset 0 0 0 1px ${color}`, color } : undefined}
    >
      {children}
    </button>
  );
}
