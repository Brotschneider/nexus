import { cn } from "./cn";

/** Hex badge with the player's initials and level. Becomes a pet portrait once one is chosen. */
export function PlayerAvatar({
  name,
  level,
  className,
  size = "md",
}: {
  name: string;
  level?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims = { sm: "size-9 text-sm", md: "size-11 text-base", lg: "size-20 text-2xl" }[size];
  const initials = name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "??";
  return (
    <div className={cn("relative shrink-0", dims, className)}>
      <div
        className="absolute inset-0 bg-[linear-gradient(135deg,#a78bfa,#3b82f6_55%,#22d3ee)] p-[2px]"
        style={{ clipPath: "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)" }}
      >
        <div
          className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,#2e2670,#120f2b)] font-display font-bold text-ink"
          style={{ clipPath: "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)" }}
        >
          {initials}
        </div>
      </div>
      {level !== undefined && (
        <span
          className={cn(
            "absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-arcane/60 bg-abyss px-1.5 font-bold leading-tight text-arcane-bright tabular-nums",
            size === "lg" ? "text-xs" : "text-[10px]",
          )}
        >
          {level}
        </span>
      )}
    </div>
  );
}
