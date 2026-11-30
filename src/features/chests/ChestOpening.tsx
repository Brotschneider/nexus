import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ElementBadge, RarityBadge, rarityFrame } from "@/components/game/Badges";
import { ChestArt } from "@/components/game/ChestArt";
import { Button } from "@/components/ui/Button";
import { Amount } from "@/components/ui/Currency";
import { PetArt } from "@/game/art/PetArt";
import { ELEMENTS, RARITIES } from "@/game/elements";
import { api } from "@/lib/api";
import type { OpenChestResult, PlayerChest } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";

type Phase = "idle" | "shaking" | "burst" | "reveal";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Props {
  chest: PlayerChest | null;
  onClose: () => void;
  /** Another chest of the same type is waiting. */
  next?: PlayerChest | null;
  onNext?: (chest: PlayerChest) => void;
}

/** Full-screen chest opening: the server rolls the rewards, this only stages the reveal. */
export function ChestOpening({ chest, onClose, next, onNext }: Props) {
  const chestType = useCatalog((s) => (chest ? s.chests[chest.chest_type] : undefined));
  const species = useCatalog((s) => s.species);
  const setPlayer = useSession((s) => s.setPlayer);
  const addPets = usePets((s) => s.addPets);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<OpenChestResult | null>(null);

  useEffect(() => {
    setPhase("idle");
    setResult(null);
  }, [chest?.id]);

  useEffect(() => {
    if (!chest || phase === "shaking" || phase === "burst") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chest, phase, onClose]);

  async function open() {
    if (!chest || phase !== "idle") return;
    setPhase("shaking");
    const started = Date.now();
    try {
      const r = await api.openChest(chest.id);
      await wait(Math.max(0, 1200 - (Date.now() - started)));
      setResult(r);
      setPlayer(r.state);
      addPets(r.pets);
      usePets.setState((s) => ({ chests: s.chests?.filter((c) => c.id !== chest.id) ?? null }));
      setPhase("burst");
      await wait(700);
      setPhase("reveal");
    } catch (e) {
      toast.error("The chest resisted", (e as Error).message);
      setPhase("idle");
    }
  }

  const best = result?.pets.reduce((top, p) => {
    const r = species[p.species_id]?.rarity;
    return r && RARITIES[r].rank > RARITIES[top].rank ? r : top;
  }, "common" as keyof typeof RARITIES);
  const glow = best ? RARITIES[best].color : "#8b5cf6";

  return createPortal(
    <AnimatePresence>
      {chest && chestType && (
        <motion.div
          className="fixed inset-0 z-[65] flex flex-col items-center justify-center overflow-y-auto bg-[#04030a]/92 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Opening ${chestType.name}`}
        >
          {/* rarity light */}
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 size-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
            animate={{ opacity: phase === "idle" ? 0.25 : phase === "shaking" ? 0.45 : 0.85, scale: phase === "burst" ? 1.15 : 1 }}
            transition={{ duration: 0.5 }}
            style={{ background: `radial-gradient(circle, ${glow}66, transparent 62%)` }}
          />
          {(phase === "burst" || phase === "reveal") && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 size-[60rem] -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-40"
              style={{
                background: `repeating-conic-gradient(from 0deg, ${glow}55 0deg 6deg, transparent 6deg 24deg)`,
                maskImage: "radial-gradient(circle, black 10%, transparent 60%)",
                WebkitMaskImage: "radial-gradient(circle, black 10%, transparent 60%)",
              }}
            />
          )}
          <AnimatePresence>
            {phase === "burst" && (
              <motion.div
                className="pointer-events-none absolute inset-0 bg-white"
                initial={{ opacity: 0.85 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
              />
            )}
          </AnimatePresence>

          {phase !== "reveal" ? (
            <div className="relative flex flex-col items-center">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-muted">{chestType.name}</p>
              <motion.button
                type="button"
                onClick={open}
                disabled={phase !== "idle"}
                className="relative size-64 sm:size-80"
                aria-label="Open chest"
                animate={
                  phase === "idle"
                    ? { y: [0, -10, 0], rotate: 0 }
                    : phase === "shaking"
                      ? { rotate: [0, -7, 7, -9, 9, -5, 5, 0], scale: [1, 1.04, 1.02, 1.07, 1.04, 1.1], y: 0 }
                      : { scale: 1.15 }
                }
                transition={
                  phase === "idle"
                    ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                    : phase === "shaking"
                      ? { duration: 0.6, repeat: Infinity }
                      : { duration: 0.3 }
                }
              >
                <ChestArt type={chestType.id} open={phase === "burst"} className="size-full" />
              </motion.button>
              <p className="mt-4 h-6 text-sm text-muted" aria-live="polite">
                {phase === "idle" ? "Tap the chest to open it" : phase === "shaking" ? "The seal is breaking…" : ""}
              </p>
              {phase === "idle" && (
                <Button variant="ghost" className="mt-4" onClick={onClose}>
                  Later
                </Button>
              )}
            </div>
          ) : (
            result && (
              <div className="relative flex w-full max-w-4xl flex-col items-center py-6">
                {best && RARITIES[best].rank >= 4 && (
                  <motion.p
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 12 }}
                    className="mb-4 font-display text-3xl font-bold tracking-[0.2em] sm:text-4xl"
                    style={{ color: glow, textShadow: `0 0 30px ${glow}` }}
                  >
                    {RARITIES[best].name.toUpperCase()}!
                  </motion.p>
                )}
                <div className="flex flex-wrap justify-center gap-4">
                  {result.pets.map((p, i) => {
                    const sp = species[p.species_id];
                    if (!sp) return null;
                    const frame = rarityFrame(sp.rarity);
                    const e = ELEMENTS[sp.element];
                    return (
                      <motion.div
                        key={p.id}
                        initial={{ rotateY: 90, opacity: 0, y: 20 }}
                        animate={{ rotateY: 0, opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.4, type: "spring", stiffness: 160, damping: 16 }}
                        className={`relative w-52 rounded-3xl p-[2px] sm:w-60 ${frame.className}`}
                        style={{ ...frame.style, perspective: 800 }}
                      >
                        <div className="overflow-hidden rounded-[22px] bg-panel">
                          <div className="relative aspect-square" style={{ background: `radial-gradient(circle at 50% 60%, ${e.color}40, transparent 70%)` }}>
                            <PetArt species={sp.id} element={sp.element} stage={1} className="size-full" />
                            {p.is_new && (
                              <span className="absolute right-3 top-3 rounded-full bg-cyan px-2.5 py-1 text-[11px] font-bold tracking-wider text-void shadow-[0_0_20px_rgb(34_211_238/0.7)]">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="space-y-2 p-4 text-center">
                            <p className="text-lg font-semibold">{sp.names[0]}</p>
                            <div className="flex justify-center gap-2">
                              <RarityBadge rarity={sp.rarity} />
                              <ElementBadge element={sp.element} />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + result.pets.length * 0.4 }}
                  className="mt-6 flex flex-wrap justify-center gap-3"
                >
                  {result.coins > 0 && (
                    <span className="rounded-xl border border-line bg-abyss/80 px-4 py-2">
                      <Amount kind="coins" amount={result.coins} />
                    </span>
                  )}
                  {result.gems > 0 && (
                    <span className="rounded-xl border border-line bg-abyss/80 px-4 py-2">
                      <Amount kind="gems" amount={result.gems} />
                    </span>
                  )}
                  {result.essence > 0 && (
                    <span className="rounded-xl border border-line bg-abyss/80 px-4 py-2">
                      <Amount kind="essence" amount={result.essence} />
                    </span>
                  )}
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 + result.pets.length * 0.4 }}
                  className="mt-8 flex flex-wrap justify-center gap-3"
                >
                  {next && onNext && (
                    <Button size="lg" onClick={() => onNext(next)}>
                      Open next
                    </Button>
                  )}
                  <Button size="lg" variant={next ? "secondary" : "primary"} onClick={onClose} autoFocus>
                    {next ? "Done for now" : "Awesome"}
                  </Button>
                </motion.div>
              </div>
            )
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
