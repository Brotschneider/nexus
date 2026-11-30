import { useId } from "react";
import { cn } from "@/components/ui/cn";

const THEMES: Record<string, { wood: [string, string]; metal: [string, string]; gem: string; glow: string }> = {
  rift: { wood: ["#6b4a8a", "#33204d"], metal: ["#c9c3e6", "#6f68a0"], gem: "#a78bfa", glow: "#8b5cf6" },
  arcane: { wood: ["#2856b8", "#14275e"], metal: ["#9fe7ff", "#3a7bd5"], gem: "#22d3ee", glow: "#3b82f6" },
  astral: { wood: ["#4c2a99", "#1c0f45"], metal: ["#fde68a", "#c08a1e"], gem: "#f0abfc", glow: "#c084fc" },
  nexus: { wood: ["#1b1238", "#07040f"], metal: ["#fff1b8", "#f59e0b"], gem: "#ff4f8b", glow: "#ff4f8b" },
};

/** Treasure chest illustration; each tier has its own materials. `open` lifts the lid. */
export function ChestArt({ type, open = false, className }: { type: string; open?: boolean; className?: string }) {
  const u = "c" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = THEMES[type] ?? THEMES.rift;
  return (
    <svg viewBox="0 0 200 200" className={cn("block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${u}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.wood[0]} />
          <stop offset="1" stopColor={t.wood[1]} />
        </linearGradient>
        <linearGradient id={`${u}m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.metal[0]} />
          <stop offset="1" stopColor={t.metal[1]} />
        </linearGradient>
        <radialGradient id={`${u}g`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={t.glow} stopOpacity="0.7" />
          <stop offset="1" stopColor={t.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="104" rx="90" ry="80" fill={`url(#${u}g)`} opacity={open ? 1 : 0.55} />
      <ellipse cx="100" cy="172" rx="62" ry="8" fill="#000" opacity="0.4" />
      {/* base */}
      <path d="M42 100h116v64a8 8 0 0 1-8 8H50a8 8 0 0 1-8-8Z" fill={`url(#${u}w)`} />
      <path d="M42 112h116M42 150h116" stroke="#000" strokeOpacity=".25" strokeWidth="2" />
      <rect x="36" y="96" width="128" height="12" rx="4" fill={`url(#${u}m)`} />
      <rect x="54" y="100" width="12" height="72" rx="3" fill={`url(#${u}m)`} />
      <rect x="134" y="100" width="12" height="72" rx="3" fill={`url(#${u}m)`} />
      {open && <ellipse cx="100" cy="100" rx="56" ry="8" fill={t.glow} opacity="0.9" />}
      {/* lid */}
      <g transform={open ? "translate(0 -26) rotate(-14 42 96)" : undefined}>
        <path d="M40 96V76c0-22 26-36 60-36s60 14 60 36v20Z" fill={`url(#${u}w)`} />
        <path d="M40 96V76c0-22 26-36 60-36s60 14 60 36v20Z" fill="none" stroke={`url(#${u}m)`} strokeWidth="5" />
        <path d="M54 92V64M146 92V64" stroke={`url(#${u}m)`} strokeWidth="12" strokeLinecap="round" />
        <path d="M66 50c10-6 22-9 34-9s24 3 34 9" stroke="#fff" strokeOpacity=".18" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      {/* lock + gem */}
      <path d="M86 92h28v24a6 6 0 0 1-6 6H92a6 6 0 0 1-6-6Z" fill={`url(#${u}m)`} />
      <path d="M100 98 108 106 100 116 92 106Z" fill={t.gem} />
      <path d="M100 98 104 106 100 110 96 106Z" fill="#fff" opacity=".55" />
    </svg>
  );
}
