import { motion } from "motion/react";
import { BookOpen, ChevronRight, Package, Shield } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { ChestArt } from "@/components/game/ChestArt";
import { PetCard } from "@/components/game/PetCard";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { RuneCircle } from "@/components/ui/RuneCircle";
import { StarterPicker } from "@/features/collection/StarterPicker";
import type { PlayerPet } from "@/lib/types";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { DailyRewards } from "./DailyRewards";

export function HomePage() {
  const player = useSession((s) => s.player);
  const pets = usePets((s) => s.pets);
  const loadPets = usePets((s) => s.loadPets);
  const hasPets = (player?.collection.pets ?? 0) > 0;

  useEffect(() => {
    if (hasPets) void loadPets().catch(() => undefined);
  }, [hasPets, loadPets]);

  if (!player) return null;
  const p = player.profile;
  const xpPct = Math.round((p.xp / p.xp_to_next) * 100);
  const teamPets = player.team.map((id) => pets?.find((x) => x.id === id)).filter(Boolean) as PlayerPet[];
  const { collection } = player;

  return (
    <div className="space-y-5 sm:space-y-6">
      {!hasPets ? (
        <StarterPicker />
      ) : (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <RuneCircle className="-right-28 -top-28 w-[26rem] opacity-50 sm:-right-16" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <PlayerAvatar name={p.username} level={p.level} species={p.avatar_species} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-arcane-bright/80">Tamer · Level {p.level}</p>
              <h1 className="mt-1 truncate text-3xl font-semibold sm:text-4xl">{p.username}</h1>
              <div className="mt-4 max-w-md">
                <div className="mb-1.5 flex justify-between text-xs text-faint">
                  <span>Progress to level {p.level + 1}</span>
                  <span className="tabular-nums">{xpPct}%</span>
                </div>
                <ProgressBar value={p.xp} max={p.xp_to_next} label="Player XP" className="h-2.5" />
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-3 sm:w-auto sm:gap-4">
              {[
                { label: "Rating", value: p.rating },
                { label: "Pets", value: collection.pets },
                { label: "Streak", value: player.daily.streak_alive ? player.daily.streak : 0 },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-abyss/60 px-4 py-3 text-center">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">{s.label}</dt>
                  <dd className="mt-0.5 text-xl font-semibold tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.section>
      )}

      {hasPets && (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Panel
            eyebrow="Battle team"
            title={
              <span className="flex items-center gap-2">
                <Shield className="size-5 text-cyan" /> Your team
              </span>
            }
            actions={
              <Link to="/collection" className="inline-flex items-center gap-1 text-sm font-medium text-arcane-bright hover:text-ink">
                Manage <ChevronRight className="size-4" />
              </Link>
            }
          >
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) =>
                teamPets[i] ? (
                  <PetCard key={teamPets[i].id} pet={teamPets[i]} compact />
                ) : (
                  <Link
                    key={i}
                    to="/collection"
                    className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line-strong text-center text-xs text-faint transition-colors hover:border-arcane hover:text-muted"
                  >
                    Empty slot
                  </Link>
                ),
              )}
            </div>
          </Panel>

          <div className="grid gap-5">
            <Panel className="overflow-hidden">
              <div className="flex items-center gap-4">
                <ChestArt type={collection.chests > 0 ? "arcane" : "rift"} open={false} className="size-20 shrink-0 animate-float" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold">
                    <Package className="size-4 text-arcane-bright" />
                    {collection.chests > 0 ? `${collection.chests} chest${collection.chests > 1 ? "s" : ""} waiting` : "No chests waiting"}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">{collection.chests > 0 ? "New creatures could be inside." : "Buy one in the shop or earn more."}</p>
                </div>
                <Link to="/chests">
                  <Button size="sm" variant={collection.chests > 0 ? "primary" : "secondary"}>
                    {collection.chests > 0 ? "Open" : "Shop"}
                  </Button>
                </Link>
              </div>
            </Panel>
            <Panel>
              <Link to="/collection" className="block">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-semibold">
                    <BookOpen className="size-4 text-cyan" /> Codex
                  </p>
                  <p className="text-sm tabular-nums text-muted">
                    <span className="font-semibold text-ink">{collection.species}</span> / {collection.species_total} discovered
                  </p>
                </div>
                <ProgressBar className="mt-3" value={collection.species} max={collection.species_total} tone="cyan" label="Codex completion" />
              </Link>
            </Panel>
          </div>
        </div>
      )}

      <DailyRewards />
    </div>
  );
}
