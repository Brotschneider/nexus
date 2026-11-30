import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Amount } from "@/components/ui/Currency";
import { RuneCircle } from "@/components/ui/RuneCircle";
import { useCelebrate } from "@/state/celebrate";

/** Full-screen celebration, shown once per level gained (queued by any reward). */
export function LevelUpOverlay() {
  const current = useCelebrate((s) => s.levelUps[0]);
  const shift = useCelebrate((s) => s.shift);

  return createPortal(
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.level}
          className="fixed inset-0 z-[70] grid place-items-center bg-[#04030a]/85 p-6 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Level ${current.level} reached`}
        >
          <div className="relative flex flex-col items-center text-center">
            <RuneCircle className="absolute -top-40 w-[30rem] opacity-90" />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="relative text-sm font-semibold uppercase tracking-[0.35em] text-cyan"
            >
              Level up
            </motion.p>
            <motion.p
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
              className="relative mt-2 font-display text-8xl font-bold text-gradient drop-shadow-[0_0_40px_rgb(139_92_246/0.8)] sm:text-9xl"
            >
              {current.level}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="relative mt-6 flex flex-wrap justify-center gap-3"
            >
              <span className="rounded-xl border border-line bg-abyss/80 px-4 py-2.5">
                <Amount kind="coins" amount={current.coins} className="text-lg" />
              </span>
              {current.gems > 0 && (
                <span className="rounded-xl border border-line bg-abyss/80 px-4 py-2.5">
                  <Amount kind="gems" amount={current.gems} className="text-lg" />
                </span>
              )}
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="relative mt-10">
              <Button size="lg" onClick={shift} autoFocus>
                Onward
              </Button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
