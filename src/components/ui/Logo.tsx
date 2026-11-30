import { useId } from "react";
import { cn } from "./cn";

/** Hexagonal NEXUS sigil. */
export function Sigil({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset=".55" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id}f)`} fill="none" stroke={`url(#${id}s)`} strokeLinejoin="round" strokeLinecap="round">
        <path d="M32 6 55 19v26L32 58 9 45V19Z" strokeWidth="3" />
        <path d="M22 43V21l20 22V21" strokeWidth="4.6" />
      </g>
    </svg>
  );
}

export function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Sigil className={size === "lg" ? "size-14" : "size-9"} />
      <span
        className={cn(
          "font-display font-bold tracking-[0.28em] text-gradient",
          size === "lg" ? "text-4xl sm:text-5xl" : "text-xl",
        )}
      >
        NEXUS
      </span>
    </div>
  );
}
