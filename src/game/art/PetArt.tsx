import { useId, type ComponentType } from "react";
import { cn } from "@/components/ui/cn";
import { ELEMENTS, type ElementId } from "@/game/elements";
import { Ashkarion, Cindrel, Magmaw, Pyrewing } from "./ember";
import { stageScale, type ArtProps } from "./kit";

const ART: Record<string, ComponentType<ArtProps>> = {
  cindrel: Cindrel,
  magmaw: Magmaw,
  pyrewing: Pyrewing,
  ashkarion: Ashkarion,
};

export function registerArt(entries: Record<string, ComponentType<ArtProps>>) {
  Object.assign(ART, entries);
}

interface PetArtProps {
  species: string;
  element: ElementId;
  stage?: number;
  className?: string;
  /** Undiscovered codex entries are shown as a dark silhouette. */
  silhouette?: boolean;
  /** Draw the soft elemental aura behind the creature. */
  aura?: boolean;
  title?: string;
}

/** Original creature illustration for a species at a given evolution stage. */
export function PetArt({ species, element, stage = 1, className, silhouette, aura = true, title }: PetArtProps) {
  const u = "a" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const Art = ART[species];
  const color = ELEMENTS[element]?.color ?? "#a78bfa";
  const k = stageScale(stage);
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("block", silhouette && "brightness-0 drop-shadow-[0_0_6px_rgb(139_92_246/0.55)]", className)}
      role="img"
      aria-label={title ?? species}
    >
      <defs>
        <radialGradient id={`${u}aura`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={color} stopOpacity={0.55} />
          <stop offset="0.6" stopColor={color} stopOpacity={0.14} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {aura && !silhouette && <circle cx="100" cy="108" r={70 + stage * 8} fill={`url(#${u}aura)`} />}
      {stage >= 3 && aura && !silhouette && (
        <circle cx="100" cy="108" r="86" fill="none" stroke={color} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="2 7" />
      )}
      <ellipse cx="100" cy="174" rx={46 * k} ry={7 * k} fill="#000" opacity={0.35} />
      <g transform={`translate(100 174) scale(${k}) translate(-100 -174)`}>{Art ? <Art s={stage} u={u} /> : <Fallback />}</g>
    </svg>
  );
}

function Fallback() {
  return <circle cx="100" cy="120" r="40" fill="#2a2450" />;
}
