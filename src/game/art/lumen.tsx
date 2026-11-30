import { Blush, Eyes, Lin, Smile, Sparkles, type ArtProps } from "./kit";

const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)} ${y}`);

export function Lumibun({ s, u }: ArtProps) {
  const earLen = [28, 34, 36][s - 1];
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#fffdf5", "#ecdcbc"]} />
        <Lin id={`${u}e`} c={["#fff7c2", "#fbbf24"]} />
      </defs>
      <circle cx="132" cy="152" r="10" fill="#fffdf5" />
      {[-14, 14].map((r) => (
        <g key={r} transform={`rotate(${r} ${100 + r * 1.3} 86)`}>
          <ellipse cx={100 + r * 1.3} cy={86 - earLen} rx="11" ry={earLen} fill={`url(#${u}b)`} />
          <ellipse cx={100 + r * 1.3} cy={86 - earLen} rx="5.5" ry={earLen - 6} fill={`url(#${u}e)`} opacity={0.85} />
          <circle cx={100 + r * 1.3} cy={86 - earLen * 2 + 6} r="6" fill="#fde68a" opacity={0.6} />
        </g>
      ))}
      <ellipse cx="100" cy="146" rx="30" ry="25" fill={`url(#${u}b)`} />
      <ellipse cx="86" cy="169" rx="10" ry="5.5" fill="#e6d3ad" />
      <ellipse cx="114" cy="169" rx="10" ry="5.5" fill="#e6d3ad" />
      <circle cx="100" cy="104" r="30" fill={`url(#${u}b)`} />
      <path d="M106 80 A9 9 0 1 1 94 80 A7 7 0 1 0 106 80 Z" fill="#fbbf24" />
      <Eyes l={88} r={112} y={104} size={7.5} iris="#f59e0b" />
      <ellipse cx="100" cy="115" rx="3.5" ry="2.5" fill="#f9a8d4" />
      <Smile x={100} y={119} w={4} color="#7c5a2a" />
      <Blush l={77} r={123} y={116} />
      {s >= 2 && (
        <g fill="none" stroke="#fbbf24" strokeWidth="2">
          <ellipse cx="81" cy={78 - earLen} rx="10" ry="3" />
          <ellipse cx="119" cy={78 - earLen} rx="10" ry="3" />
        </g>
      )}
      {s >= 3 && (
        <g>
          <path d="M84 76 L88 64 L94 72 L100 58 L106 72 L112 64 L116 76 Z" fill="#fde047" stroke="#d97706" strokeWidth="1" />
          <Sparkles pts={[[46, 120, 4], [156, 116, 4], [56, 80, 3], [146, 76, 3]]} color="#fef3c7" />
        </g>
      )}
    </g>
  );
}

export function Prismite({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}a`} c={["#e0f7ff", "#93c5fd"]} x1={0} y1={0} x2={1} y2={1} />
        <Lin id={`${u}b`} c={["#f5d0fe", "#a78bfa"]} x1={1} y1={0} x2={0} y2={1} />
        <Lin id={`${u}c`} c={["#fef9c3", "#5eead4"]} />
      </defs>
      {/* arms */}
      <path d="M62 116 L46 132 L52 152 L66 146 Z" fill={`url(#${u}b)`} stroke="#6d5bd0" strokeWidth="1" />
      <path d="M138 116 L154 132 L148 152 L134 146 Z" fill={`url(#${u}a)`} stroke="#6d5bd0" strokeWidth="1" />
      {/* body */}
      <path d="M70 170 L62 130 L80 104 L100 112 Z" fill={`url(#${u}a)`} />
      <path d="M130 170 L138 130 L120 104 L100 112 Z" fill={`url(#${u}b)`} />
      <path d="M70 170 L100 112 L130 170 Z" fill={`url(#${u}c)`} />
      <path d="M70 170 L62 130 L80 104 L120 104 L138 130 L130 170 Z M100 112 L70 170 M100 112 L130 170 M80 104 L100 112 L120 104" fill="none" stroke="#6d5bd0" strokeOpacity=".6" strokeWidth="1.2" />
      {/* shoulder spikes */}
      <path d="M66 124 L58 98 L74 112 Z" fill={`url(#${u}b)`} />
      <path d="M134 124 L142 98 L126 112 Z" fill={`url(#${u}a)`} />
      {s >= 2 && (
        <g>
          <path d="M60 140 L44 116 L64 128 Z" fill={`url(#${u}c)`} />
          <path d="M140 140 L156 116 L136 128 Z" fill={`url(#${u}c)`} />
        </g>
      )}
      {/* head */}
      <path d="M80 106 L74 82 L90 62 L110 62 L126 82 L120 106 Z" fill={`url(#${u}a)`} />
      <path d="M90 62 L100 82 L110 62 M74 82 L100 82 L126 82 M100 82 L80 106 M100 82 L120 106" stroke="#6d5bd0" strokeOpacity=".5" strokeWidth="1.2" fill="none" />
      <Eyes l={92} r={108} y={90} size={5.5} iris="#22d3ee" glow />
      {s >= 3 && (
        <g>
          <path d="M84 62 L80 40 L92 56 Z M100 60 L100 32 L108 56 Z M116 62 L120 40 L108 56 Z" fill={`url(#${u}b)`} />
          <Sparkles pts={[[40, 90, 5], [162, 90, 5], [100, 22, 4]]} color="#f5d0fe" />
        </g>
      )}
    </g>
  );
}

export function Solowl({ s, u }: ArtProps) {
  const rays = [7, 11, 16][s - 1];
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#fcd34d", "#c2620c"]} />
      </defs>
      {Array.from({ length: rays }, (_, i) => {
        const a = (-170 + (160 / (rays - 1)) * i) * (Math.PI / 180);
        const r0 = 36;
        const r1 = s >= 3 ? 62 : 52;
        const cx = 100;
        const cy = 104;
        return (
          <path
            key={i}
            d={`M${cx + Math.cos(a - 0.1) * r0} ${cy + Math.sin(a - 0.1) * r0}L${cx + Math.cos(a) * r1} ${cy + Math.sin(a) * r1}L${cx + Math.cos(a + 0.1) * r0} ${cy + Math.sin(a + 0.1) * r0}Z`}
            fill="#fde047"
            opacity={0.9}
          />
        );
      })}
      {s >= 3 && <circle cx="100" cy="104" r="44" fill="none" stroke="#fde047" strokeWidth="2" opacity={0.5} />}
      <ellipse cx="100" cy="128" rx="38" ry="42" fill={`url(#${u}b)`} />
      <path d="M64 120 C56 136 60 156 74 166 C74 148 72 134 66 120 Z" fill="#b45309" />
      <path d="M136 120 C144 136 140 156 126 166 C126 148 128 134 134 120 Z" fill="#b45309" />
      <path d="M100 98 C112 90 132 96 132 114 C132 128 116 134 100 128 C84 134 68 128 68 114 C68 96 88 90 100 98 Z" fill="#fef3c7" />
      <path d="M88 146 l6 5 l6 -5 l6 5 l6 -5 M92 156 l4 4 l4 -4 l4 4 l4 -4" stroke="#92400e" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Eyes l={85} r={115} y={113} size={10} iris="#f97316" />
      <path d="M96 122 L100 130 L104 122 Z" fill="#92400e" />
      <path d="M86 170 l-4 4 M90 170 v5 M94 170 l4 4 M106 170 l-4 4 M110 170 v5 M114 170 l4 4" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
      {s >= 2 && <Sparkles pts={[[52, 70, 4], [148, 70, 4]]} color="#fef08a" />}
    </g>
  );
}

export function Seraphyx({ s, u }: ArtProps) {
  const ws = [0.72, 0.9, 1.05][s - 1];
  const wing =
    "M82 118 C66 84 40 66 14 64 C22 72 24 78 22 84 C32 84 36 90 34 96 C44 96 48 102 46 108 C56 108 60 114 58 120 C66 120 72 124 76 130 Z";
  return (
    <g>
      <defs>
        <Lin id={`${u}w`} c={["#ffffff", "#fde68a", "#f59e0b"]} x1={1} y1={1} x2={0} y2={0} />
        <Lin id={`${u}b`} c={["#fff1c2", "#d9a521"]} />
      </defs>
      <g transform={`translate(100 118) scale(${ws}) translate(-100 -118)`}>
        <path d={wing} fill={`url(#${u}w)`} stroke="#e0a516" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={mirror(wing)} fill={`url(#${u}w)`} stroke="#e0a516" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
      <path d="M130 160 C152 164 162 150 156 138" stroke="#d9a521" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="156" cy="136" r="6" fill="#f59e0b" />
      <ellipse cx="100" cy="142" rx="32" ry="28" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="148" rx="17" ry="18" fill="#fffbeb" />
      <ellipse cx="82" cy="169" rx="11" ry="6" fill="#c8941a" />
      <ellipse cx="118" cy="169" rx="11" ry="6" fill="#c8941a" />
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx="100" cy="62" rx="9" ry="16" fill={i % 2 ? "#f59e0b" : "#fbbf24"} transform={`rotate(${(360 / 14) * i} 100 92)`} />
      ))}
      <circle cx="100" cy="92" r="24" fill="#fff4d6" />
      <ellipse cx="100" cy="104" rx="12" ry="8" fill="#fffbeb" />
      <path d="M96 99 L100 103 L104 99 Z" fill="#b4533a" />
      <path d="M95 107 Q100 110 105 107" fill="none" stroke="#7c4a1a" strokeWidth="2" strokeLinecap="round" />
      <Eyes l={91} r={109} y={90} size={5.5} iris="#38bdf8" />
      {s >= 2 && <ellipse cx="100" cy="52" rx="20" ry="5" fill="none" stroke="#fde047" strokeWidth="3" />}
      {s >= 3 && (
        <g>
          <ellipse cx="100" cy="52" rx="28" ry="7" fill="none" stroke="#fef9c3" strokeWidth="1.2" />
          <Sparkles pts={[[30, 130, 5], [170, 130, 5], [100, 28, 5], [56, 40, 3], [144, 40, 3]]} color="#fef9c3" />
        </g>
      )}
    </g>
  );
}
