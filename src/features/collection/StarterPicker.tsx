import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ElementBadge } from "@/components/game/Badges";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/Modal";
import { RuneCircle } from "@/components/ui/RuneCircle";
import { PetArt } from "@/game/art/PetArt";
import { ELEMENTS } from "@/game/elements";
import { api } from "@/lib/api";
import type { PlayerState, Species } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";

const ROLE_TEXT: Record<Species["role"], string> = {
  striker: "Hits hard",
  guardian: "Tough and steady",
  speedster: "Fast and first to act",
  mystic: "Tricky status effects",
  support: "Heals and shields",
};

/** First-time choice between the three starter creatures (one per element of the first triangle). */
export function StarterPicker() {
  const allSpecies = useCatalog((s) => s.catalog?.species);
  const starters = useMemo(() => (allSpecies ?? []).filter((x) => x.starter), [allSpecies]);
  const setPlayer = useSession((s) => s.setPlayer);
  const addPets = usePets((s) => s.addPets);
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bound, setBound] = useState<Species | null>(null);
  const [pending, setPending] = useState<PlayerState | null>(null);

  const chosen = starters.find((s) => s.id === picked);

  async function confirm() {
    if (!chosen) return;
    setBusy(true);
    try {
      const r = await api.chooseStarter(chosen.id);
      addPets([r.pet]);
      // The new state is applied when the celebration closes, otherwise the home
      // screen would swap away underneath it.
      setPending(r.state);
      setBound(chosen);
    } catch (e) {
      toast.error("Couldn't bind your companion", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
      <RuneCircle className="-right-32 -top-32 w-[30rem] opacity-40" />
      <div className="relative text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan">Your journey begins</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Choose your first companion</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Each one masters a different element. Ember beats Grove, Grove beats Tide, Tide beats Ember – you'll find the
          others in chests.
        </p>
      </div>
      <div className="relative mt-8 grid gap-4 sm:grid-cols-3">
        {starters.map((s, i) => {
          const e = ELEMENTS[s.element];
          const active = picked === s.id;
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => setPicked(s.id)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className={cn(
                "group relative overflow-hidden rounded-2xl border bg-abyss/60 p-4 text-left transition-all duration-200",
                active ? "border-transparent" : "border-line hover:border-line-strong",
              )}
              style={active ? { boxShadow: `0 0 0 2px ${e.color}, 0 18px 50px -18px ${e.color}` } : undefined}
              aria-pressed={active}
            >
              <div className="relative mx-auto aspect-square w-full max-w-[220px]" style={{ background: `radial-gradient(circle at 50% 60%, ${e.color}33, transparent 70%)` }}>
                <PetArt
                  species={s.id}
                  element={s.element}
                  stage={1}
                  className={cn("size-full transition-transform duration-300", active ? "scale-110" : "group-hover:scale-105")}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-xl font-semibold">{s.names[0]}</p>
                <ElementBadge element={s.element} />
              </div>
              <p className="mt-1 text-sm font-medium" style={{ color: e.color }}>
                {ROLE_TEXT[s.role]}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.lore}</p>
            </motion.button>
          );
        })}
      </div>
      <div className="relative mt-8 flex justify-center">
        <Button size="lg" disabled={!chosen} loading={busy} onClick={confirm} icon={<Sparkles className="size-5" />} className="min-w-64">
          {chosen ? `Bind ${chosen.names[0]}` : "Pick a companion"}
        </Button>
      </div>

      <Modal open={Boolean(bound)} onClose={() => pending && setPlayer(pending)} hideClose locked>
        {bound && (
          <div className="relative flex flex-col items-center text-center">
            <RuneCircle className="-top-20 w-96 opacity-70" />
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14 }}
              className="relative size-56"
            >
              <PetArt species={bound.id} element={bound.element} stage={1} className="size-full" />
            </motion.div>
            <p className="relative text-xs font-semibold uppercase tracking-[0.25em] text-cyan">Bond formed</p>
            <h2 className="relative mt-1 text-2xl font-semibold">{bound.names[0]} joined your team!</h2>
            <p className="relative mt-2 text-muted">You also received a Rift Chest and an Arcane Chest to start your collection.</p>
            <Button
              className="relative mt-6 w-full"
              size="lg"
              onClick={() => {
                if (pending) setPlayer(pending);
                navigate("/chests");
              }}
            >
              Open my chests
            </Button>
          </div>
        )}
      </Modal>
    </section>
  );
}
