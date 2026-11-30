import { motion } from "motion/react";
import { Check, Gift, Sparkles } from "lucide-react";
import { useState } from "react";
import { ChestArt } from "@/components/game/ChestArt";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Amount } from "@/components/ui/Currency";
import { Modal } from "@/components/ui/Modal";
import { Panel } from "@/components/ui/Panel";
import { RuneCircle } from "@/components/ui/RuneCircle";
import { api } from "@/lib/api";
import type { DailyClaimResult, LoginRewardDay } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useCelebrate } from "@/state/celebrate";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";

export function DailyRewards() {
  const player = useSession((s) => s.player);
  const setPlayer = useSession((s) => s.setPlayer);
  const queueLevelUps = useCelebrate((s) => s.queueLevelUps);
  const days = useCatalog((s) => s.catalog?.login_rewards ?? null);
  const chestNames = useCatalog((s) => s.chests);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<DailyClaimResult | null>(null);

  if (!player) return null;
  const { daily } = player;
  // Days already collected in the current 7-day cycle.
  const collectedInCycle = daily.streak_alive ? (daily.claimed_today ? ((daily.streak - 1) % 7) + 1 : daily.streak % 7) : 0;

  async function claim() {
    setBusy(true);
    try {
      const r = await api.claimDaily();
      setPlayer(r.state);
      setResult(r);
      if (r.reward.chest) usePets.setState({ chests: null });
    } catch (e) {
      toast.error("Couldn't claim reward", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel
      eyebrow="Daily blessing"
      title={daily.claimed_today ? "Come back tomorrow" : "Your reward is ready"}
      actions={
        <span className="rounded-full border border-line bg-abyss/60 px-3 py-1 text-xs font-semibold text-muted">
          Streak <span className="text-gold tabular-nums">{daily.streak_alive ? daily.streak : 0}</span>
        </span>
      }
    >
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3">
        {(days ?? Array.from({ length: 7 }, (_, i) => ({ day: i + 1 }) as LoginRewardDay)).map((d) => {
          const done = d.day <= collectedInCycle;
          const isNext = !daily.claimed_today && d.day === daily.next_day;
          const big = d.day === 7;
          return (
            <div
              key={d.day}
              className={cn(
                "relative flex flex-col items-center justify-between gap-2 rounded-xl border p-2.5 pb-3 text-center transition-all",
                big && "col-span-2 sm:col-span-1",
                done && "border-success/30 bg-success/[0.06]",
                isNext && "border-arcane bg-arcane/15 shadow-[0_0_0_1px_rgb(139_92_246/0.6),0_10px_40px_-10px_rgb(139_92_246/0.8)]",
                !done && !isNext && "border-line bg-abyss/50",
              )}
            >
              <span className={cn("text-[11px] font-semibold uppercase tracking-wider", isNext ? "text-arcane-bright" : "text-faint")}>
                Day {d.day}
              </span>
              {d.chest && !done ? (
                <ChestArt type={d.chest} className="size-10" />
              ) : (
                <div className={cn("grid size-10 place-items-center rounded-full", big ? "bg-gold/15 text-gold" : "bg-white/5 text-muted")}>
                  {done ? <Check className="size-5 text-success" /> : big ? <Sparkles className="size-5" /> : <Gift className="size-5" />}
                </div>
              )}
              {days ? (
                <div className="flex flex-col items-center gap-0.5 text-xs">
                  <Amount kind="coins" amount={d.coins} />
                  {d.gems > 0 && <Amount kind="gems" amount={d.gems} />}
                </div>
              ) : (
                <div className="h-8 w-12 animate-pulse rounded bg-white/5" />
              )}
              {isNext && <span className="absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,#c4b5fd,transparent)]" />}
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-muted">
          {daily.claimed_today
            ? "Rewards reset at midnight (Berlin time). Keep the streak alive!"
            : daily.streak_alive && daily.streak > 0
              ? "Claim today to keep your streak going."
              : "Log in every day – day 7 is the big one."}
        </p>
        <Button onClick={claim} loading={busy} disabled={daily.claimed_today} icon={<Gift className="size-4" />} className="w-full sm:w-auto">
          {daily.claimed_today ? "Claimed" : `Claim day ${daily.next_day}`}
        </Button>
      </div>

      <Modal
        open={Boolean(result)}
        onClose={() => {
          queueLevelUps(result?.level_ups);
          setResult(null);
        }}
        hideClose
      >
        {result && (
          <div className="relative flex flex-col items-center py-2 text-center">
            <RuneCircle className="absolute -top-16 w-80 opacity-60" />
            <motion.div
              initial={{ scale: 0.4, rotate: -12, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="relative grid size-24 place-items-center rounded-3xl bg-[linear-gradient(135deg,#7c3aed,#2563eb)] shadow-[0_0_60px_rgb(124_58_237/0.7)]"
            >
              <Gift className="size-11 text-white" />
            </motion.div>
            <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-arcane-bright">
              Day {result.day} · Streak {result.streak}
            </p>
            <h3 className="relative mt-1 text-2xl font-semibold">Daily blessing received</h3>
            <motion.div
              className="relative mt-6 flex flex-wrap justify-center gap-3"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } }}
            >
              {[
                <Amount key="c" kind="coins" amount={result.reward.coins} className="text-lg" />,
                result.reward.gems > 0 && <Amount key="g" kind="gems" amount={result.reward.gems} className="text-lg" />,
                result.reward.chest && (
                  <span key="ch" className="inline-flex items-center gap-1.5 text-lg font-semibold">
                    <ChestArt type={result.reward.chest} className="size-7" />
                    {chestNames[result.reward.chest]?.name ?? "Chest"}
                  </span>
                ),
                <span key="x" className="text-lg font-semibold text-cyan">+{result.reward.xp} XP</span>,
              ]
                .filter(Boolean)
                .map((node, i) => (
                  <motion.div
                    key={i}
                    variants={{ hidden: { opacity: 0, y: 10, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
                    className="rounded-xl border border-line bg-abyss/70 px-4 py-2.5"
                  >
                    {node}
                  </motion.div>
                ))}
            </motion.div>
            <Button
              className="relative mt-8 w-full"
              onClick={() => {
                queueLevelUps(result.level_ups);
                setResult(null);
              }}
            >
              Collect
            </Button>
          </div>
        )}
      </Modal>
    </Panel>
  );
}
