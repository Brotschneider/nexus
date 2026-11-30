import { Blush, Eyes, Lin, Smile, Sparkles, type ArtProps } from "./kit";

function Flower({ x, y, r = 4, color = "#f9a8d4" }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r} cy={y + Math.sin((a * Math.PI) / 180) * r} r={r * 0.75} fill={color} />
      ))}
      <circle cx={x} cy={y} r={r * 0.6} fill="#fde68a" />
    </g>
  );
}

export function Mossling({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#7fe39a", "#2f9e52"]} />
      </defs>
      <path d="M100 98 C100 88 101 80 100 70" stroke="#3f8f4a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M100 76 C88 62 72 62 68 72 C78 80 92 80 100 76 Z" fill="#86efac" />
      <path d="M100 72 C114 54 134 56 138 68 C126 78 110 78 100 72 Z" fill="#4ade80" />
      {s >= 2 && (
        <g>
          <path d="M100 84 C88 80 78 86 76 94" stroke="#3f8f4a" strokeWidth="3" fill="none" />
          <path d="M100 70 C100 58 104 50 112 44 C112 54 108 62 102 66 Z" fill="#86efac" />
          <path d="M100 70 C98 56 92 48 84 46 C86 56 92 64 98 68 Z" fill="#4ade80" />
        </g>
      )}
      <path d="M50 170 C38 130 60 98 100 98 C140 98 162 130 150 170 Z" fill={`url(#${u}b)`} />
      <g fill="#25823f" opacity={0.55}>
        <ellipse cx="68" cy="122" rx="10" ry="6" />
        <ellipse cx="134" cy="140" rx="9" ry="6" />
        <ellipse cx="126" cy="112" rx="6" ry="4" />
      </g>
      <ellipse cx="80" cy="170" rx="13" ry="6" fill="#2a7a41" />
      <ellipse cx="120" cy="170" rx="13" ry="6" fill="#2a7a41" />
      <Eyes l={84} r={116} y={128} size={8.5} iris="#c98a3d" />
      <Smile x={100} y={146} w={6} color="#1d4d2b" />
      <Blush l={70} r={130} y={142} />
      <Flower x={62} y={150} r={3.5} />
      {s >= 2 && <Flower x={140} y={124} r={3.5} color="#fde68a" />}
      {s >= 3 && (
        <g>
          <Flower x={80} y={100} r={5} />
          <Flower x={120} y={100} r={5} color="#c4b5fd" />
          <Flower x={100} y={46} r={7} color="#f472b6" />
          <Sparkles pts={[[44, 108, 4], [158, 96, 4]]} color="#bbf7d0" />
        </g>
      )}
    </g>
  );
}

export function Thornquill({ s, u }: ArtProps) {
  const n = s >= 2 ? 13 : 9;
  const quills = Array.from({ length: n }, (_, i) => {
    const a = (-165 + (150 / (n - 1)) * i) * (Math.PI / 180);
    const b1 = a - 0.16;
    const b2 = a + 0.16;
    const r0 = 34;
    const r1 = 62 + (i % 2) * 8;
    const cx = 100;
    const cy = 126;
    return `M${cx + Math.cos(b1) * r0} ${cy + Math.sin(b1) * r0}L${cx + Math.cos(a) * r1} ${cy + Math.sin(a) * r1}L${cx + Math.cos(b2) * r0} ${cy + Math.sin(b2) * r0}Z`;
  });
  return (
    <g>
      <defs>
        <Lin id={`${u}q`} c={["#bef264", "#2f8f3a"]} />
      </defs>
      {quills.map((d) => (
        <path key={d} d={d} fill={`url(#${u}q)`} stroke="#1f6b2c" strokeWidth="1" strokeLinejoin="round" />
      ))}
      {s >= 3 && (
        <g fill="#ef4444">
          <circle cx="54" cy="96" r="4" />
          <circle cx="146" cy="96" r="4" />
          <circle cx="100" cy="62" r="4" />
          <circle cx="74" cy="72" r="3" />
          <circle cx="128" cy="72" r="3" />
        </g>
      )}
      <ellipse cx="100" cy="134" rx="40" ry="36" fill="#7a5a34" />
      <ellipse cx="100" cy="140" rx="27" ry="24" fill="#f4e2bd" />
      <ellipse cx="82" cy="170" rx="11" ry="6" fill="#5c4226" />
      <ellipse cx="118" cy="170" rx="11" ry="6" fill="#5c4226" />
      <Eyes l={88} r={112} y={130} size={6.5} iris="#65a30d" />
      <ellipse cx="100" cy="145" rx="5" ry="3.5" fill="#2a1a10" />
      <Smile x={100} y={151} w={4} color="#2a1a10" />
      <Blush l={78} r={122} y={146} size={5} />
    </g>
  );
}

export function Bloomwyrm({ s, u }: ArtProps) {
  const petals = s >= 2 ? 10 : 7;
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#b6f09c", "#4d9e3f"]} />
        <Lin id={`${u}p`} c={["#ffd1ec", "#f0569b"]} />
      </defs>
      <path d="M56 168 C34 162 38 140 66 140 C98 140 146 144 146 160 C146 172 92 176 56 168 Z" fill={`url(#${u}b)`} />
      <path d="M100 152 C96 132 108 116 100 96" stroke={`url(#${u}b)`} strokeWidth="24" fill="none" strokeLinecap="round" />
      <path d="M100 150 C97 134 106 120 100 100" stroke="#e6ffd6" strokeOpacity=".4" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M126 150 C138 140 150 142 156 148 C148 154 136 156 126 150 Z" fill="#65c94f" />
      <path d="M70 146 C58 134 46 136 40 142 C48 148 60 150 70 146 Z" fill="#65c94f" />
      {Array.from({ length: petals }, (_, i) => {
        const a = (360 / petals) * i;
        return (
          <ellipse key={a} cx="100" cy="56" rx="11" ry="22" fill={`url(#${u}p)`} transform={`rotate(${a} 100 82)`} opacity={0.95} />
        );
      })}
      {s >= 3 &&
        Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx="100" cy="46" rx="8" ry="16" fill="#fde68a" opacity={0.8} transform={`rotate(${22 + 45 * i} 100 82)`} />
        ))}
      <circle cx="100" cy="82" r="23" fill={`url(#${u}b)`} />
      <Eyes l={91} r={109} y={80} size={6.5} iris="#ec4899" />
      <path d="M95 94 Q100 97 105 94" fill="none" stroke="#1f4d1a" strokeWidth="2" strokeLinecap="round" />
      {s >= 2 && <Sparkles pts={[[50, 100, 3.5], [150, 104, 3.5], [140, 60, 3]]} color="#fde68a" />}
    </g>
  );
}

export function Sylvarch({ s, u }: ArtProps) {
  const leaf = (x: number, y: number, r = 0) => (
    <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="7" ry="4" fill="#4ade80" transform={`rotate(${r} ${x} ${y})`} />
  );
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#a8744e", "#5a3824"]} />
      </defs>
      {/* antlers */}
      <g stroke="#6b4a2b" strokeWidth={s >= 2 ? 5 : 4} fill="none" strokeLinecap="round">
        <path d={s >= 2 ? "M90 66 C82 46 70 38 58 30" : "M90 66 C86 58 82 54 78 50"} />
        <path d={s >= 2 ? "M110 66 C118 46 130 38 142 30" : "M110 66 C114 58 118 54 122 50"} />
        {s >= 2 && <path d="M78 46 L70 54M70 40 L64 28M122 46 L130 54M130 40 L136 28" />}
        {s >= 3 && <path d="M58 30 L44 26M58 30 L56 14M142 30 L156 26M142 30 L144 14" />}
      </g>
      {s >= 2 && [leaf(64, 28, -30), leaf(70, 54, 20), leaf(136, 28, 30), leaf(130, 54, -20)]}
      {s >= 3 && (
        <g>
          {[leaf(44, 24, -10), leaf(56, 12, -60), leaf(156, 24, 10), leaf(144, 12, 60)]}
          <circle cx="50" cy="20" r="3.5" fill="#f9a8d4" />
          <circle cx="150" cy="20" r="3.5" fill="#f9a8d4" />
          <Sparkles pts={[[36, 60, 4], [166, 64, 4], [100, 30, 5]]} color="#bbf7d0" />
        </g>
      )}
      {/* legs */}
      <g fill="#4a2e1d">
        <rect x="76" y="148" width="9" height="24" rx="4" />
        <rect x="115" y="148" width="9" height="24" rx="4" />
      </g>
      <ellipse cx="100" cy="138" rx="36" ry="26" fill={`url(#${u}b)`} />
      <g fill="#fde68a" opacity={0.55}>
        <circle cx="80" cy="132" r="3" />
        <circle cx="120" cy="128" r="3" />
        <circle cx="112" cy="144" r="2.5" />
      </g>
      <path d="M72 116 C84 124 116 124 128 116 C124 126 112 132 100 132 C88 132 76 126 72 116 Z" fill="#4ade80" />
      {/* ears */}
      <path d="M80 82 C66 74 58 78 54 84 C62 88 72 88 80 86 Z" fill="#8a5a3a" />
      <path d="M120 82 C134 74 142 78 146 84 C138 88 128 88 120 86 Z" fill="#8a5a3a" />
      <path d="M76 83 C68 79 62 80 60 83 C66 85 72 85 76 84 Z" fill="#86efac" />
      <path d="M124 83 C132 79 138 80 140 83 C134 85 128 85 124 84 Z" fill="#86efac" />
      <ellipse cx="100" cy="88" rx="22" ry="26" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="104" rx="12" ry="9" fill="#e8c9a0" />
      <ellipse cx="100" cy="100" rx="4.5" ry="3" fill="#2a1a10" />
      <Eyes l={91} r={109} y={86} size={5.5} iris="#4ade80" />
      <path d="M100 66 C103 70 103 74 100 77 C97 74 97 70 100 66 Z" fill="#86efac" />
    </g>
  );
}
