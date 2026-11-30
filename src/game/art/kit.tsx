/** Small drawing kit shared by all creature illustrations (200x200 canvas, ground at y≈172). */

export interface ArtProps {
  /** Evolution stage 1-3. */
  s: number;
  /** Unique prefix for gradient ids (several pets can share a page). */
  u: string;
}

export function Lin({ id, c, x1 = 0, y1 = 0, x2 = 0, y2 = 1 }: { id: string; c: string[]; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      {c.map((col, i) => (
        <stop key={i} offset={c.length === 1 ? 0 : i / (c.length - 1)} stopColor={col} />
      ))}
    </linearGradient>
  );
}

export function Rad({ id, c, cx = 0.4, cy = 0.35, r = 0.75 }: { id: string; c: string[]; cx?: number; cy?: number; r?: number }) {
  return (
    <radialGradient id={id} cx={cx} cy={cy} r={r}>
      {c.map((col, i) => (
        <stop key={i} offset={c.length === 1 ? 0 : i / (c.length - 1)} stopColor={col} />
      ))}
    </radialGradient>
  );
}

/** Pair of big glossy eyes. */
export function Eyes({ l, r, y, size = 9, iris = "#7dd3fc", glow = false }: { l: number; r: number; y: number; size?: number; iris?: string; glow?: boolean }) {
  return (
    <g>
      {(l === r ? [l] : [l, r]).map((x, i) => (
        <g key={i}>
          {glow && <circle cx={x} cy={y} r={size * 1.7} fill={iris} opacity={0.25} />}
          <ellipse cx={x} cy={y} rx={size} ry={size * 1.12} fill="#150d2b" />
          <ellipse cx={x} cy={y + size * 0.15} rx={size * 0.66} ry={size * 0.74} fill={iris} />
          <ellipse cx={x} cy={y + size * 0.2} rx={size * 0.34} ry={size * 0.42} fill="#150d2b" />
          <circle cx={x - size * 0.32} cy={y - size * 0.38} r={size * 0.34} fill="#fff" />
          <circle cx={x + size * 0.3} cy={y + size * 0.35} r={size * 0.14} fill="#fff" opacity={0.85} />
        </g>
      ))}
    </g>
  );
}

/** Four-pointed sparkle path. */
export function star(cx: number, cy: number, r: number) {
  const k = r * 0.22;
  return `M${cx} ${cy - r}C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy}C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r}C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy}C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
}

export function Sparkles({ pts, color = "#fff", opacity = 0.9 }: { pts: [number, number, number][]; color?: string; opacity?: number }) {
  return (
    <g fill={color} opacity={opacity}>
      {pts.map(([x, y, r], i) => (
        <path key={i} d={star(x, y, r)} />
      ))}
    </g>
  );
}

/** Soft rosy cheek blush. */
export function Blush({ l, r, y, color = "#ff8fb1", size = 6 }: { l: number; r: number; y: number; color?: string; size?: number }) {
  return (
    <g fill={color} opacity={0.45}>
      <ellipse cx={l} cy={y} rx={size} ry={size * 0.6} />
      <ellipse cx={r} cy={y} rx={size} ry={size * 0.6} />
    </g>
  );
}

/** Simple curved smile. */
export function Smile({ x, y, w = 8, color = "#2a1636" }: { x: number; y: number; w?: number; color?: string }) {
  return <path d={`M${x - w} ${y}Q${x} ${y + w * 0.8} ${x + w} ${y}`} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" />;
}

/** Evolution-stage scale: early forms are smaller and cuter. */
export const stageScale = (s: number) => [0.82, 0.92, 1][s - 1] ?? 1;
