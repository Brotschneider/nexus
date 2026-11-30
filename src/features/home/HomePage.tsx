import { motion } from "motion/react";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { RuneCircle } from "@/components/ui/RuneCircle";
import { useSession } from "@/state/session";
import { DailyRewards } from "./DailyRewards";

export function HomePage() {
  const player = useSession((s) => s.player);
  if (!player) return null;
  const p = player.profile;
  const xpPct = Math.round((p.xp / p.xp_to_next) * 100);

  return (
    <div className="space-y-5 sm:space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <RuneCircle className="absolute -right-28 -top-28 w-[26rem] opacity-50 sm:-right-16" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <PlayerAvatar name={p.username} level={p.level} size="lg" />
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
              { label: "Wins", value: p.pvp_wins },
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

      <DailyRewards />
    </div>
  );
}
