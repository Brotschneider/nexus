import { Blush, Eyes, Lin, Rad, Sparkles, type ArtProps } from "./kit";

const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)} ${y}`);

export function Bubbloo({ s, u }: ArtProps) {
  const gills = [
    "M64 82 C48 70 38 72 34 62 C46 60 58 66 66 76 Z",
    "M60 94 C42 92 30 98 24 90 C34 82 50 84 60 88 Z",
    "M62 106 C46 112 38 122 30 120 C34 110 48 102 60 100 Z",
  ];
  if (s >= 2) gills.push("M68 72 C60 56 54 50 54 40 C64 46 70 58 72 70 Z");
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#a8ecff", "#47b2ee"]} />
        <Lin id={`${u}g`} c={["#ffc2dc", "#ff7eb3"]} />
      </defs>
      <path d="M124 152 C150 158 168 144 166 124 C158 134 146 142 128 140 Z" fill="#5fc4f4" />
      <path d="M150 140 C160 136 166 128 166 122" stroke="#ffc2dc" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="146" rx="31" ry="25" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="152" rx="18" ry="14" fill="#e3f8ff" />
      {s >= 2 && (
        <g fill="#2f8fd0" opacity={0.6}>
          <circle cx="76" cy="138" r="3" />
          <circle cx="124" cy="136" r="3" />
          <circle cx="120" cy="156" r="2.5" />
        </g>
      )}
      <ellipse cx="80" cy="168" rx="10" ry="6" fill="#3aa2dd" />
      <ellipse cx="120" cy="168" rx="10" ry="6" fill="#3aa2dd" />
      {gills.map((d) => (
        <g key={d}>
          <path d={d} fill={`url(#${u}g)`} />
          <path d={mirror(d)} fill={`url(#${u}g)`} />
        </g>
      ))}
      <ellipse cx="100" cy="98" rx="42" ry="32" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="84" rx="24" ry="10" fill="#fff" opacity={0.18} />
      <Eyes l={84} r={116} y={96} size={8} iris="#5b7cff" />
      <path d="M88 112 Q100 121 112 112" fill="none" stroke="#1e3a6e" strokeWidth="2.4" strokeLinecap="round" />
      <Blush l={70} r={130} y={108} />
      <g fill="none" stroke="#e0f7ff" strokeWidth="1.6" opacity={0.8}>
        <circle cx="146" cy="66" r="6" />
        <circle cx="158" cy="50" r="3.5" />
        {s >= 2 && <circle cx="44" cy="54" r="4" />}
      </g>
      {s >= 3 && (
        <g>
          <path d="M78 68 C80 58 86 56 88 62 C90 52 96 48 100 56 C104 48 110 52 112 62 C114 56 120 58 122 68 Z" fill="#7fe0ff" />
          <circle cx="100" cy="56" r="4" fill="#fff" />
          <Sparkles pts={[[40, 140, 4], [160, 96, 4]]} color="#bff4ff" />
        </g>
      )}
    </g>
  );
}

export function Coralisk({ s, u }: ArtProps) {
  const coral = (x: number, y: number, k = 1) => (
    <path
      key={`${x}${y}`}
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M0 0v-16M0-8l-7-7M0-11l7-9M-7-15l-2-5M7-20l3-4"
      stroke="#ff7a93"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
  );
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#3ee0c8", "#0f8f8a"]} x1={0} y1={0} x2={1} y2={1} />
      </defs>
      <path d="M46 160 C38 134 70 126 100 136 C134 148 162 134 152 108 C144 90 116 98 104 88" stroke={`url(#${u}b)`} strokeWidth="26" fill="none" strokeLinecap="round" />
      <path d="M46 160 C38 134 70 126 100 136 C134 148 162 134 152 108 C144 90 116 98 104 88" stroke="#b8fff0" strokeOpacity=".35" strokeWidth="8" fill="none" strokeLinecap="round" />
      {coral(70, 124)}
      {coral(140, 128, 0.9)}
      {s >= 2 && coral(158, 104, 0.8)}
      {s >= 2 && coral(44, 140, 0.8)}
      {/* frills */}
      <path d="M78 74 C60 62 52 70 50 82 C58 80 66 86 76 86 Z" fill="#ff9aa8" />
      <path d="M122 74 C140 62 148 70 150 82 C142 80 134 86 124 86 Z" fill="#ff9aa8" />
      <ellipse cx="100" cy="80" rx="27" ry="23" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="92" rx="15" ry="9" fill="#a5f3e4" />
      <Eyes l={90} r={110} y={77} size={7} iris="#ffcf5a" />
      <path d="M94 94 Q100 98 106 94" fill="none" stroke="#0b4b48" strokeWidth="2.2" strokeLinecap="round" />
      {s >= 3 ? (
        <g>
          {coral(86, 60, 1.1)}
          {coral(114, 60, 1.1)}
          <circle cx="100" cy="56" r="6" fill="#fff4f8" />
          <circle cx="98" cy="54" r="2" fill="#fff" />
        </g>
      ) : (
        <path d="M92 58 C96 52 104 52 108 58 L100 66 Z" fill="#ff9aa8" />
      )}
    </g>
  );
}

export function Leviathorn({ s, u }: ArtProps) {
  const spines = s >= 2 ? [70, 88, 106, 124, 142] : [88, 108, 128];
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#2f6fe0", "#11285e"]} />
        <Lin id={`${u}w`} c={["#7dd3fc", "#2563eb"]} />
      </defs>
      <path d="M22 170 C40 162 56 170 72 164 C90 158 104 170 122 164 C140 158 158 170 178 164" stroke="#38bdf8" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M162 118 C178 98 194 98 196 86 C186 88 176 96 168 106 C176 92 178 80 172 72 C166 86 160 100 156 116 Z" fill="#1d4ed8" />
      {spines.map((x, i) => (
        <path key={x} d={`M${x - 8} ${96 - (i === 2 ? 4 : 0)} L${x} ${70 - i * 1.5} L${x + 8} ${96 - (i === 2 ? 4 : 0)} Z`} fill="#0d1f4d" stroke="#67e8f9" strokeWidth="1.5" strokeLinejoin="round" />
      ))}
      <path d="M26 132 C26 98 66 82 108 86 C146 90 168 108 170 128 C172 148 152 160 116 162 C76 164 26 160 26 132 Z" fill={`url(#${u}b)`} />
      <path d="M30 140 C48 152 80 156 116 156 C140 156 158 150 166 138 C160 154 140 162 112 162 C70 162 38 158 30 140 Z" fill="#bae6fd" opacity={0.85} />
      <path d="M50 152v6M64 155v6M78 157v5M92 157v5M106 157v5" stroke="#7dd3fc" strokeWidth="1.5" />
      <path d="M92 140 C102 150 116 156 128 152 C118 146 108 140 104 132 Z" fill="#1d4ed8" />
      <Eyes l={60} r={60} y={114} size={8} iris="#67e8f9" glow />
      <path d="M30 132 Q50 142 72 136" fill="none" stroke="#0b1a40" strokeWidth="2.5" strokeLinecap="round" />
      {s >= 2 && (
        <g fill="#67e8f9">
          <circle cx="96" cy="112" r="2.5" />
          <circle cx="112" cy="118" r="2" />
          <circle cx="128" cy="112" r="2.5" />
          <circle cx="144" cy="120" r="2" />
        </g>
      )}
      {s >= 3 && (
        <g>
          <path d="M44 96 L40 70 L54 90 Z M58 90 L60 64 L68 88 Z" fill="#0d1f4d" stroke="#67e8f9" strokeWidth="1.5" />
          <Sparkles pts={[[30, 90, 4], [180, 140, 4]]} color="#a5f3fc" />
        </g>
      )}
    </g>
  );
}

export function Thalassyr({ s, u }: ArtProps) {
  const tentacles = [
    "M64 112 C58 132 74 144 64 168",
    "M82 116 C78 136 92 148 84 172",
    "M100 118 C96 138 108 150 100 174",
    "M118 116 C122 136 108 148 116 172",
    "M136 112 C142 132 126 144 136 168",
  ];
  return (
    <g>
      <defs>
        <Lin id={`${u}t`} c={["#a5f3fc", "#a78bfa", "#f0abfc00"]} />
        <Lin id={`${u}b`} c={["#c4f1ff", "#7c9cff", "#c084fc"]} x1={0} y1={0} x2={1} y2={1} />
        <Rad id={`${u}m`} c={["#ffffff", "#e0f2fe", "#93c5fd"]} cx={0.4} cy={0.4} r={0.6} />
      </defs>
      {tentacles.map((d, i) => (
        <path key={d} d={d} stroke={`url(#${u}t)`} strokeWidth={i === 2 ? 9 : 7} fill="none" strokeLinecap="round" opacity={0.9} />
      ))}
      {s >= 2 && (
        <g stroke={`url(#${u}t)`} strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.7}>
          <path d="M54 108 C40 126 52 140 40 156" />
          <path d="M146 108 C160 126 148 140 160 156" />
        </g>
      )}
      {s >= 2 && <path d="M60 70 C70 52 88 44 100 36 C112 44 130 52 140 70 C126 62 112 60 100 62 C88 60 74 62 60 70 Z" fill="#c084fc" opacity={0.7} />}
      <path d="M46 112 C46 58 154 58 154 112 C140 104 128 116 116 108 C106 116 94 116 84 108 C72 116 60 104 46 112 Z" fill={`url(#${u}b)`} opacity={0.92} />
      <ellipse cx="100" cy="76" rx="34" ry="12" fill="#fff" opacity={0.22} />
      <circle cx="100" cy="82" r="13" fill={`url(#${u}m)`} />
      <circle cx="105" cy="79" r="10" fill="#9fb4ff" opacity={0.45} />
      <Eyes l={82} r={118} y={98} size={6.5} iris="#e0f7ff" />
      <path d="M94 108 Q100 112 106 108" fill="none" stroke="#3b2a7a" strokeWidth="2" strokeLinecap="round" />
      <Sparkles pts={[[40, 70, 5], [162, 64, 4], [30, 120, 3], [172, 128, 3]]} color="#e0f2fe" />
      {s >= 3 && (
        <g>
          <ellipse cx="100" cy="52" rx="34" ry="7" fill="none" stroke="#fde68a" strokeWidth="2.5" />
          <Sparkles pts={[[100, 30, 8], [74, 40, 4], [126, 40, 4]]} color="#fde68a" />
        </g>
      )}
    </g>
  );
}
