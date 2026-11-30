import { Eyes, Lin, Smile, Sparkles, type ArtProps } from "./kit";

const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)} ${y}`);

function Bolt({ d, color = "#fde047" }: { d: string; color?: string }) {
  return <path d={d} fill={color} stroke="#a16207" strokeWidth="1" strokeLinejoin="round" />;
}

export function Voltkit({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#fef08a", "#eab308"]} />
      </defs>
      {/* striped cat tail ending in a ball of lightning */}
      <path d={s >= 2 ? "M122 156 C156 160 172 134 162 102" : "M122 156 C150 158 162 138 156 114"} stroke="#eab308" strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d={s >= 2 ? "M122 156 C156 160 172 134 162 102" : "M122 156 C150 158 162 138 156 114"} stroke="#312e81" strokeWidth="12" strokeDasharray="4 9" fill="none" />
      <circle cx={s >= 2 ? 162 : 156} cy={s >= 2 ? 98 : 110} r={s >= 2 ? 14 : 11} fill="#7dd3fc" opacity={0.3} />
      <circle cx={s >= 2 ? 162 : 156} cy={s >= 2 ? 98 : 110} r={s >= 2 ? 9 : 7} fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
      <path d={s >= 2 ? "M156 92 l5 5 l-3 2 l6 5" : "M151 105 l4 4 l-3 2 l5 4"} stroke="#0ea5e9" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="142" rx="28" ry="27" fill={`url(#${u}b)`} />
      <path d="M73 132 l9 4 M72 143 l9 2 M127 132 l-9 4 M128 143 l-9 2" stroke="#312e81" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="100" cy="150" rx="16" ry="16" fill="#fffbe0" />
      <ellipse cx="86" cy="169" rx="9" ry="5.5" fill="#ca8a04" />
      <ellipse cx="114" cy="169" rx="9" ry="5.5" fill="#ca8a04" />
      {/* ears */}
      <path d="M72 80 L64 40 L96 66 Z" fill="#facc15" />
      <path d="M128 80 L136 40 L104 66 Z" fill="#facc15" />
      <path d="M74 72 L69 50 L88 66 Z" fill="#312e81" />
      <path d="M126 72 L131 50 L112 66 Z" fill="#312e81" />
      {s >= 2 && (
        <g stroke="#312e81" strokeWidth="2.5" strokeLinecap="round">
          <path d="M64 40 L60 28" />
          <path d="M136 40 L140 28" />
        </g>
      )}
      <circle cx="100" cy="94" r="33" fill={`url(#${u}b)`} />
      <path d="M78 68 L86 58 L92 66 L100 52 L108 66 L114 58 L122 68 Z" fill="#facc15" />
      <path d="M92 70 L100 76 L96 80 L104 84" stroke="#312e81" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="100" cy="108" rx="15" ry="10" fill="#fffbe0" />
      <Eyes l={86} r={114} y={92} size={8.5} iris="#6366f1" />
      <path d="M97 102 L100 105 L103 102" fill="#2a1636" />
      <Smile x={100} y={108} w={4} />
      <g stroke="#38bdf8" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M66 104 l-6 3 l5 3 l-6 3" />
        <path d="M134 104 l6 3 l-5 3 l6 3" />
      </g>
      {s >= 3 && (
        <g>
          <path d="M70 116 L62 124 L72 126 L64 136 L80 124 L72 122 Z M130 116 L138 124 L128 126 L136 136 L120 124 L128 122 Z" fill="#fde047" />
          <Sparkles pts={[[40, 70, 5], [160, 60, 5], [52, 140, 3]]} color="#fef9c3" />
        </g>
      )}
    </g>
  );
}

export function Skyrend({ s, u }: ArtProps) {
  const wing = "M86 110 C60 92 30 86 10 96 C24 100 28 106 26 112 C38 110 42 116 40 124 C52 120 60 124 62 132 C70 124 80 122 88 124 Z";
  return (
    <g>
      <defs>
        <Lin id={`${u}w`} c={["#94a3b8", "#1e293b"]} x1={1} y1={0} x2={0} y2={1} />
        <Lin id={`${u}b`} c={["#64748b", "#273449"]} />
      </defs>
      <path d={wing} fill={`url(#${u}w)`} />
      <path d={mirror(wing)} fill={`url(#${u}w)`} />
      {s >= 2 && (
        <g stroke="#facc15" strokeWidth="2.5" fill="none" strokeLinejoin="round">
          <path d="M70 108 L56 104 L60 110 L42 106" />
          <path d="M130 108 L144 104 L140 110 L158 106" />
        </g>
      )}
      <path d="M90 156 L84 172 L100 164 L116 172 L110 156 Z" fill="#334155" />
      <ellipse cx="100" cy="128" rx="23" ry="32" fill={`url(#${u}b)`} />
      <path d="M100 104 C114 110 116 138 100 154 C84 138 86 110 100 104 Z" fill="#e2e8f0" />
      <path d="M92 122 l8 5 l8 -5 M92 134 l8 5 l8 -5" stroke="#94a3b8" strokeWidth="2" fill="none" />
      <path d="M90 160 v8 M110 160 v8" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
      {/* crest */}
      <path d={s >= 3 ? "M84 74 L74 44 L90 62 L92 36 L100 58 L108 36 L110 62 L126 44 L116 74 Z" : "M88 72 L84 54 L94 64 L100 50 L106 64 L116 54 L112 72 Z"} fill="#facc15" />
      <circle cx="100" cy="84" r="20" fill={`url(#${u}b)`} />
      <path d="M86 78 L96 82 M114 78 L104 82" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <Eyes l={92} r={108} y={86} size={5.5} iris="#facc15" />
      <path d="M94 92 L100 104 L106 92 Z" fill="#f59e0b" />
      {s >= 3 && <Sparkles pts={[[24, 70, 5], [176, 70, 5], [100, 24, 4]]} color="#fef08a" />}
    </g>
  );
}

export function Thundrake({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#5b54e8", "#1e1b4b"]} />
      </defs>
      <path d="M70 156 C44 166 30 150 34 132 C36 124 28 120 22 124 C24 112 38 110 42 122 C42 140 54 148 72 146 Z" fill="#312e81" />
      <Bolt d="M22 124 L14 116 L24 114 L18 104 L32 114 L24 118 Z" />
      {/* dorsal plates */}
      {[64, 84, 116, 136].map((x, i) => (
        <path key={x} d={`M${x - 8} 118 L${x + (x < 100 ? -4 : 4)} ${s >= 2 ? 92 - (i % 2) * 6 : 102} L${x + 8} 116 Z`} fill="#facc15" stroke="#a16207" strokeWidth="1" />
      ))}
      {s >= 2 && (
        <g fill="#4338ca" opacity={0.9}>
          <path d="M72 118 C56 96 40 94 30 102 C42 106 48 114 50 124 Z" />
          <path d="M128 118 C144 96 160 94 170 102 C158 106 152 114 150 124 Z" />
        </g>
      )}
      <ellipse cx="100" cy="138" rx="36" ry="30" fill={`url(#${u}b)`} />
      <path d="M100 116 C114 120 118 140 114 156 C110 166 90 166 86 156 C82 140 86 120 100 116 Z" fill="#a5b4fc" />
      <path d="M88 130h24M86 142h28M88 154h24" stroke="#6366f1" strokeWidth="2" />
      <ellipse cx="80" cy="168" rx="12" ry="6" fill="#1e1b4b" />
      <ellipse cx="120" cy="168" rx="12" ry="6" fill="#1e1b4b" />
      <Bolt d="M80 70 L66 50 L76 50 L64 30 L86 52 L78 54 L88 66 Z" />
      <Bolt d="M120 70 L134 50 L124 50 L136 30 L114 52 L122 54 L112 66 Z" />
      <ellipse cx="100" cy="88" rx="29" ry="25" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="102" rx="18" ry="11" fill="#4338ca" />
      <circle cx="94" cy="102" r="2" fill="#fde047" />
      <circle cx="106" cy="102" r="2" fill="#fde047" />
      <Eyes l={88} r={112} y={86} size={7} iris="#fde047" glow />
      {s >= 3 && (
        <g>
          <path d="M40 60 C32 50 40 38 52 42 C56 30 74 30 76 42 C86 40 90 52 82 58 Z" fill="#475569" opacity={0.85} />
          <path d="M160 60 C168 50 160 38 148 42 C144 30 126 30 124 42 C114 40 110 52 118 58 Z" fill="#475569" opacity={0.85} />
          <Bolt d="M58 58 L52 72 L60 72 L54 86 L68 68 L60 68 L64 58 Z" />
          <Bolt d="M142 58 L148 72 L140 72 L146 86 L132 68 L140 68 L136 58 Z" />
        </g>
      )}
    </g>
  );
}

export function Tempestra({ s, u }: ArtProps) {
  const wing = "M84 114 C64 76 38 54 12 50 C24 60 28 68 26 76 C36 76 40 82 38 90 C48 90 52 96 50 104 C60 104 66 110 68 120 Z";
  return (
    <g>
      <defs>
        <Lin id={`${u}w`} c={["#eef2ff", "#818cf8", "#3730a3"]} x1={1} y1={1} x2={0} y2={0} />
        <Lin id={`${u}b`} c={["#c7d2fe", "#4f46e5"]} />
      </defs>
      {s >= 3 && (
        <g fill="#334155" opacity={0.8}>
          <ellipse cx="60" cy="168" rx="30" ry="9" />
          <ellipse cx="140" cy="168" rx="30" ry="9" />
          <ellipse cx="100" cy="172" rx="34" ry="8" />
        </g>
      )}
      <path d={wing} fill={`url(#${u}w)`} />
      <path d={mirror(wing)} fill={`url(#${u}w)`} />
      <g stroke="#fde047" strokeWidth="2" fill="none" strokeLinejoin="round">
        <path d="M26 76 L36 80 L34 84 L44 88" />
        <path d="M174 76 L164 80 L166 84 L156 88" />
      </g>
      <path d="M88 156 L78 176 L94 166 L100 178 L106 166 L122 176 L112 156 Z" fill="#6366f1" />
      <ellipse cx="100" cy="132" rx="26" ry="32" fill={`url(#${u}b)`} />
      <path d="M100 108 C114 114 116 140 100 156 C84 140 86 114 100 108 Z" fill="#eef2ff" />
      <g stroke="#fde047" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M92 70 C80 56 70 54 60 56" />
        <path d="M100 66 C100 50 94 40 86 34" />
        <path d="M108 70 C120 56 130 54 140 56" />
      </g>
      {s >= 2 && <Sparkles pts={[[58, 56, 4], [142, 56, 4], [86, 32, 4]]} color="#fde047" />}
      <circle cx="100" cy="84" r="21" fill="#e0e7ff" />
      <path d="M84 78 L96 82 M116 78 L104 82" stroke="#3730a3" strokeWidth="2.5" strokeLinecap="round" />
      <Eyes l={93} r={107} y={86} size={5.5} iris="#22d3ee" />
      <path d="M94 92 L100 104 L106 92 Z" fill="#fbbf24" />
      {s >= 3 && (
        <g>
          <Bolt d="M30 130 L22 146 L32 146 L26 162 L42 142 L32 142 L38 130 Z" />
          <Bolt d="M170 130 L178 146 L168 146 L174 162 L158 142 L168 142 L162 130 Z" />
        </g>
      )}
    </g>
  );
}
