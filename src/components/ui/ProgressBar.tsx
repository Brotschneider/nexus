import { cn } from "./cn";

interface ProgressBarProps {
  value: number;
  max: number;
  className?: string;
  tone?: "xp" | "gold" | "cyan" | "hp";
  label?: string;
}

const tones = {
  xp: "bg-[linear-gradient(90deg,#7c3aed,#6366f1,#22d3ee)]",
  gold: "bg-[linear-gradient(90deg,#f59e0b,#fde68a)]",
  cyan: "bg-[linear-gradient(90deg,#0ea5e9,#67e8f9)]",
  hp: "bg-[linear-gradient(90deg,#10b981,#6ee7b7)]",
};

export function ProgressBar({ value, max, className, tone = "xp", label }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={cn("relative h-2 overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-inset ring-white/5", className)}
    >
      <div
        className={cn("relative h-full rounded-full transition-[width] duration-700 ease-out-expo", tones[tone])}
        style={{ width: `${pct}%` }}
      >
        <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.35),transparent)] bg-[length:200%_100%]" />
      </div>
    </div>
  );
}
