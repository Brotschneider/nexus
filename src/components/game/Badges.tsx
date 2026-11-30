import { Star } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { ELEMENTS, RARITIES, type ElementId, type RarityId } from "@/game/elements";

export function ElementBadge({ element, className, showName = true }: { element: ElementId; className?: string; showName?: boolean }) {
  const e = ELEMENTS[element];
  return (
    <span
      className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-semibold uppercase tracking-wider", className)}
      style={{ color: e.color, backgroundColor: `${e.color}1f`, boxShadow: `inset 0 0 0 1px ${e.color}40` }}
      title={`${e.name} element`}
    >
      <e.icon className="size-3.5" aria-hidden="true" />
      {showName ? e.name : <span className="sr-only">{e.name}</span>}
    </span>
  );
}

export function RarityBadge({ rarity, className }: { rarity: RarityId; className?: string }) {
  const r = RARITIES[rarity];
  if (rarity === "mythic") {
    return (
      <span className={cn("mythic-gradient inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-bold uppercase tracking-wider text-white", className)}>
        {r.name}
      </span>
    );
  }
  return (
    <span
      className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-bold uppercase tracking-wider", className)}
      style={{ color: r.color, backgroundColor: `${r.color}1f`, boxShadow: `inset 0 0 0 1px ${r.color}55` }}
    >
      {r.name}
    </span>
  );
}

export function StageStars({ stage, className }: { stage: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`Evolution stage ${stage} of 3`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} className={cn("size-3", i <= stage ? "fill-gold text-gold" : "text-white/15")} aria-hidden="true" />
      ))}
    </span>
  );
}

/** Border/glow styles that make rarities instantly recognisable. */
export function rarityFrame(rarity: RarityId) {
  const c = RARITIES[rarity].color;
  switch (rarity) {
    case "mythic":
      return { className: "mythic-gradient", style: { boxShadow: `0 0 28px -6px ${c}` } };
    case "legendary":
      return {
        className: "",
        style: { background: `linear-gradient(140deg, #fff3c4, ${c} 40%, #b45309)`, boxShadow: `0 0 24px -8px ${c}` },
      };
    case "epic":
      return { className: "", style: { background: `linear-gradient(140deg, #e9d5ff, ${c} 45%, #581c87)`, boxShadow: `0 0 18px -10px ${c}` } };
    default:
      return { className: "", style: { background: `linear-gradient(140deg, ${c}cc, ${c}33)` } };
  }
}
