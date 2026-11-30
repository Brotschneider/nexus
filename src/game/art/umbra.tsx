import { Eyes, Lin, Sparkles, type ArtProps } from "./kit";

const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)} ${y}`);

export function Duskling({ s, u }: ArtProps) {
  const wing =
    s >= 2
      ? "M76 112 C52 82 20 82 8 102 C22 102 26 110 24 118 C36 114 42 122 42 130 C52 124 62 126 70 134 Z"
      : "M76 114 C58 94 34 94 24 108 C34 108 38 114 36 122 C46 118 52 124 52 132 C60 126 68 128 74 134 Z";
  return (
    <g>
      <defs>
        <Lin id={`${u}w`} c={["#6d28d9", "#2e1065"]} x1={1} y1={0} x2={0} y2={1} />
        <Lin id={`${u}b`} c={["#7c3aed", "#3b0764"]} />
      </defs>
      <path d={wing} fill={`url(#${u}w)`} stroke="#1e0b3a" strokeWidth="2" strokeLinejoin="round" />
      <path d={mirror(wing)} fill={`url(#${u}w)`} stroke="#1e0b3a" strokeWidth="2" strokeLinejoin="round" />
      <path d="M124 152 C146 162 158 150 152 140" stroke="#3b0764" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M152 140 L146 132 L160 134 Z" fill="#3b0764" />
      {/* ears + horns */}
      <path d="M76 110 L70 80 L92 100 Z" fill="#5b21b6" />
      <path d="M124 110 L130 80 L108 100 Z" fill="#5b21b6" />
      <path d={s >= 3 ? "M86 104 C80 84 84 70 94 62 C92 78 94 90 98 100 Z" : "M88 104 C84 94 86 86 90 82 C92 90 94 96 96 102 Z"} fill="#1e1033" />
      <path d={s >= 3 ? "M114 104 C120 84 116 70 106 62 C108 78 106 90 102 100 Z" : "M112 104 C116 94 114 86 110 82 C108 90 106 96 104 102 Z"} fill="#1e1033" />
      <circle cx="100" cy="134" r="33" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="148" rx="18" ry="13" fill="#a78bfa" opacity={0.35} />
      <ellipse cx="86" cy="168" rx="8" ry="5" fill="#2e1065" />
      <ellipse cx="114" cy="168" rx="8" ry="5" fill="#2e1065" />
      <Eyes l={87} r={113} y={126} size={9} iris="#f0abfc" glow />
      <path d="M90 146 Q100 154 110 146" fill="none" stroke="#1e0b3a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M93 148 L95 154 L97 149 Z M107 148 L105 154 L103 149 Z" fill="#fff" />
      {s >= 2 && (
        <g fill="#c084fc" opacity={0.55}>
          <circle cx="44" cy="80" r="5" />
          <circle cx="158" cy="76" r="4" />
        </g>
      )}
      {s >= 3 && <Sparkles pts={[[100, 50, 5], [60, 60, 3], [140, 60, 3]]} color="#e9d5ff" />}
    </g>
  );
}

export function Shadefang({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#43357a", "#15102b"]} />
        <Lin id={`${u}t`} c={["#c084fc", "#43357a"]} x1={1} y1={0} x2={0} y2={1} />
      </defs>
      <g fill="#7c3aed" opacity={0.25}>
        <ellipse cx="66" cy="170" rx="26" ry="7" />
        <ellipse cx="136" cy="168" rx="24" ry="7" />
      </g>
      <path d="M128 162 C160 162 174 136 162 108 C158 126 148 138 132 140 Z" fill={`url(#${u}t)`} />
      <path d="M66 172 C60 140 72 118 100 116 C128 118 140 140 134 172 Z" fill={`url(#${u}b)`} />
      <path d="M84 120 L92 142 L100 128 L108 142 L116 120 Z" fill="#8b5cf6" opacity={0.85} />
      {s >= 2 && (
        <path d="M70 102 L60 118 L74 116 L66 132 L84 118 Z M130 102 L140 118 L126 116 L134 132 L116 118 Z" fill="#8b5cf6" opacity={0.8} />
      )}
      <path d="M74 80 L68 40 L94 64 Z" fill="#2a2150" />
      <path d="M126 80 L132 40 L106 64 Z" fill="#2a2150" />
      <path d="M77 72 L73 50 L88 64 Z" fill="#a78bfa" opacity={0.7} />
      <path d="M123 72 L127 50 L112 64 Z" fill="#a78bfa" opacity={0.7} />
      <path d="M70 92 C70 70 84 58 100 58 C116 58 130 70 130 92 C130 106 116 118 100 118 C84 118 70 106 70 92 Z" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="104" rx="15" ry="11" fill="#54468f" />
      <ellipse cx="100" cy="98" rx="5" ry="3.5" fill="#0a0716" />
      <path d="M93 110 Q100 114 107 110" fill="none" stroke="#0a0716" strokeWidth="2" strokeLinecap="round" />
      <path d="M80 78 L94 82 M120 78 L106 82" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
      <Eyes l={88} r={112} y={86} size={6} iris="#d8b4fe" glow />
      {s >= 3 && (
        <g>
          <path d="M106 62 A10 10 0 1 1 94 62 A8 8 0 1 0 106 62 Z" fill="#e9d5ff" />
          <Sparkles pts={[[40, 100, 4], [164, 92, 4], [52, 60, 3]]} color="#d8b4fe" />
        </g>
      )}
    </g>
  );
}

export function Wraithmoth({ s, u }: ArtProps) {
  const upper = "M96 100 C70 60 30 58 22 80 L34 84 L24 96 L40 98 L32 112 L50 110 L48 122 C66 120 84 114 96 108 Z";
  const lower = "M96 118 C74 124 56 140 58 160 L68 152 L70 166 L80 154 L88 164 C92 146 96 132 100 124 Z";
  return (
    <g>
      <defs>
        <Lin id={`${u}w`} c={["#ddd6fe", "#7c3aed", "#2e1065"]} x1={1} y1={0} x2={0} y2={1} />
        <Lin id={`${u}c`} c={["#ede9fe", "#a78bfa"]} />
      </defs>
      <g opacity={0.88}>
        <path d={upper} fill={`url(#${u}w)`} />
        <path d={mirror(upper)} fill={`url(#${u}w)`} />
        <path d={lower} fill={`url(#${u}w)`} />
        <path d={mirror(lower)} fill={`url(#${u}w)`} />
      </g>
      <g fill="none" stroke="#1e0b3a" strokeWidth="1.5" opacity={0.6}>
        <circle cx="56" cy="88" r="8" />
        <circle cx="144" cy="88" r="8" />
      </g>
      {s >= 2 && (
        <g fill="#5eead4">
          <circle cx="32" cy="130" r="3" opacity={0.8} />
          <circle cx="168" cy="126" r="3" opacity={0.8} />
          <circle cx="46" cy="148" r="2" opacity={0.6} />
          <circle cx="154" cy="150" r="2" opacity={0.6} />
        </g>
      )}
      <path d="M76 162 C72 122 80 92 100 90 C120 92 128 122 124 162 L116 152 L108 164 L100 152 L92 164 L84 152 Z" fill={`url(#${u}c)`} opacity={0.95} />
      <ellipse cx="100" cy="108" rx="16" ry="14" fill="#1a1030" />
      <path d="M88 106 Q93 102 97 107 M103 107 Q107 102 112 106" stroke="#5eead4" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="92" cy="106" r="5" fill="#5eead4" opacity={0.25} />
      <circle cx="108" cy="106" r="5" fill="#5eead4" opacity={0.25} />
      <g fill="none" stroke="#c4b5fd" strokeWidth="2.2" strokeLinecap="round">
        <path d="M94 92 C90 78 82 70 72 66" />
        <path d="M106 92 C110 78 118 70 128 66" />
        <path d="M84 76 l-6 0 M80 70 l-5 -2 M116 76 l6 0 M120 70 l5 -2" />
      </g>
      {s >= 3 && (
        <g>
          <path d="M86 90 L90 80 L95 87 L100 74 L105 87 L110 80 L114 90 Z" fill="#5eead4" />
          <Sparkles pts={[[24, 60, 4], [176, 60, 4]]} color="#99f6e4" />
        </g>
      )}
    </g>
  );
}

export function Nyxareth({ s, u }: ArtProps) {
  const stars: [number, number][] = [
    [58, 150], [74, 162], [96, 166], [124, 162], [146, 152], [134, 132], [70, 132], [98, 138], [92, 112], [106, 124],
  ];
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#2a1a5e", "#0b0620"]} />
        <Lin id={`${u}r`} c={["#c084fc", "#22d3ee"]} x1={0} y1={0} x2={1} y2={1} />
      </defs>
      {s >= 3 ? (
        <g>
          <circle cx="100" cy="80" r="52" fill="#05030d" />
          <circle cx="100" cy="80" r="52" fill="none" stroke={`url(#${u}r)`} strokeWidth="4" />
          <circle cx="100" cy="80" r="60" fill="none" stroke={`url(#${u}r)`} strokeWidth="1.2" strokeOpacity=".6" />
        </g>
      ) : (
        <circle cx="100" cy="80" r="42" fill="none" stroke={`url(#${u}r)`} strokeWidth="2.5" strokeOpacity=".8" />
      )}
      <path d="M50 160 C28 140 52 118 100 122 C150 126 172 146 150 160 C130 174 70 174 50 160 Z" fill="none" stroke={`url(#${u}b)`} strokeWidth="22" />
      <path d="M50 160 C28 140 52 118 100 122 C150 126 172 146 150 160" fill="none" stroke={`url(#${u}r)`} strokeWidth="1.5" strokeOpacity=".7" />
      <path d="M100 150 C74 140 76 112 100 98" fill="none" stroke={`url(#${u}b)`} strokeWidth="22" strokeLinecap="round" />
      {stars.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" fill="#fff" opacity={0.85} />
      ))}
      {/* hood */}
      <path d={s >= 2 ? "M100 58 C70 56 56 78 64 100 C74 96 84 98 100 104 C116 98 126 96 136 100 C144 78 130 56 100 58 Z" : "M100 62 C80 62 70 78 74 96 C82 94 90 96 100 100 C110 96 118 94 126 96 C130 78 120 62 100 62 Z"} fill="#1a0f3d" stroke={`url(#${u}r)`} strokeWidth="2" />
      {s >= 2 && <Sparkles pts={[[74, 76, 2.5], [126, 76, 2.5], [80, 90, 2], [120, 90, 2]]} color="#a5f3fc" />}
      <ellipse cx="100" cy="86" rx="20" ry="17" fill={`url(#${u}b)`} />
      <Eyes l={92} r={108} y={88} size={5} iris="#f0abfc" glow />
      <path d="M100 70 L104 76 L100 82 L96 76 Z" fill="#22d3ee" />
      <circle cx="100" cy="76" r="7" fill="#22d3ee" opacity={0.25} />
      {s >= 3 && <Sparkles pts={[[100, 24, 6], [56, 40, 4], [144, 40, 4], [40, 100, 3], [160, 100, 3]]} color="#e0f2fe" />}
    </g>
  );
}
