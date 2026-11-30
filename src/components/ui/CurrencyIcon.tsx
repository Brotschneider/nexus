import { useId } from "react";
import { cn } from "./cn";

export type CurrencyKind = "coins" | "gems" | "essence";

/** Hand-drawn currency glyphs so the economy has its own look (no emoji, no stock icons). */
export function CurrencyIcon({ kind, className }: { kind: CurrencyKind; className?: string }) {
  const id = useId();
  const cls = cn("size-5 shrink-0", className);
  if (kind === "coins") {
    return (
      <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
        <defs>
          <radialGradient id={`${id}c`} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff3b0" />
            <stop offset=".45" stopColor="#fbbf24" />
            <stop offset="1" stopColor="#b45309" />
          </radialGradient>
        </defs>
        <circle cx="12" cy="12" r="10" fill={`url(#${id}c)`} stroke="#92400e" strokeWidth="1" />
        <circle cx="12" cy="12" r="6.8" fill="none" stroke="#fde68a" strokeOpacity=".7" strokeWidth="1.1" />
        <path d="M12 7.6 13.4 11l3.4 1-3.4 1L12 16.4 10.6 13l-3.4-1 3.4-1Z" fill="#fffbeb" />
      </svg>
    );
  }
  if (kind === "gems") {
    return (
      <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ccfbf1" />
            <stop offset=".5" stopColor="#2dd4bf" />
            <stop offset="1" stopColor="#0e7490" />
          </linearGradient>
        </defs>
        <path d="M7 3.5h10l4.5 5.5L12 21 2.5 9Z" fill={`url(#${id}g)`} stroke="#0f766e" strokeWidth="1" strokeLinejoin="round" />
        <path
          d="M2.5 9h19M7 3.5 9.6 9 12 21l2.4-12L17 3.5M9.6 9 12 3.5 14.4 9"
          fill="none"
          stroke="#ecfeff"
          strokeOpacity=".65"
          strokeWidth=".9"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={cls} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}e`} cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#fdf4ff" />
          <stop offset=".45" stopColor="#e879f9" />
          <stop offset="1" stopColor="#7e22ce" />
        </radialGradient>
      </defs>
      <path
        d="M12 2.5c1.2 3 4.8 5.2 4.8 9.6A4.8 4.8 0 0 1 12 17a4.8 4.8 0 0 1-4.8-4.9c0-2.2 1.3-3.4 2.3-4.6.3 1.3 1 2.1 1.9 2.4-.6-2.6.1-5.4.6-7.4Z"
        fill={`url(#${id}e)`}
        stroke="#a21caf"
        strokeWidth=".9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="20" r="1.4" fill="#f0abfc" />
      <circle cx="6.5" cy="18.5" r=".9" fill="#f0abfc" fillOpacity=".7" />
      <circle cx="17.5" cy="18.8" r=".9" fill="#f0abfc" fillOpacity=".7" />
    </svg>
  );
}

export const currencyLabel: Record<CurrencyKind, string> = { coins: "Coins", gems: "Gems", essence: "Essence" };
