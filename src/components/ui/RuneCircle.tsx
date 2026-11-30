import { useId } from "react";
import { cn } from "./cn";

/**
 * Slowly rotating arcane circle used as a backdrop for heroes, loading and reward moments.
 * Always absolutely positioned: pass placement classes (top/left/w-…) via className.
 */
export function RuneCircle({ className, glow = true }: { className?: string; glow?: boolean }) {
  const id = useId();
  const ticks = Array.from({ length: 48 }, (_, i) => i);
  const runes = Array.from({ length: 12 }, (_, i) => i);
  return (
    <div className={cn("pointer-events-none absolute aspect-square", className)} aria-hidden="true">
      {glow && (
        <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(139_92_246/0.45),rgb(59_130_246/0.18)_45%,transparent_70%)] blur-2xl" />
      )}
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full animate-spin-slower">
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="190" fill="none" stroke={`url(#${id}a)`} strokeOpacity=".35" strokeWidth="1" />
        <circle cx="200" cy="200" r="176" fill="none" stroke={`url(#${id}a)`} strokeOpacity=".22" strokeWidth="10" strokeDasharray="2 10" />
        {ticks.map((i) => (
          <line
            key={i}
            x1="200"
            y1="14"
            x2="200"
            y2={i % 4 === 0 ? 30 : 22}
            stroke="#c4b5fd"
            strokeOpacity={i % 4 === 0 ? 0.55 : 0.25}
            strokeWidth="1.5"
            transform={`rotate(${i * 7.5} 200 200)`}
          />
        ))}
      </svg>
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full animate-spin-slow [animation-direction:reverse]">
        <circle cx="200" cy="200" r="140" fill="none" stroke="#60a5fa" strokeOpacity=".3" strokeWidth="1.2" />
        <polygon
          points="200,62 319,269 81,269"
          fill="none"
          stroke="#a78bfa"
          strokeOpacity=".35"
          strokeWidth="1.2"
        />
        <polygon
          points="200,338 81,131 319,131"
          fill="none"
          stroke="#22d3ee"
          strokeOpacity=".28"
          strokeWidth="1.2"
        />
        {runes.map((i) => (
          <g key={i} transform={`rotate(${i * 30} 200 200)`}>
            <path
              d="M200 52v12m-5-6h10m-8 8 6-6"
              stroke="#ddd6fe"
              strokeOpacity=".55"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
