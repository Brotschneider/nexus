import { Blush, Eyes, Lin, Rad, Smile, Sparkles, type ArtProps } from "./kit";

export function Cindrel({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#ff9a5a", "#e2501f"]} />
        <Lin id={`${u}t`} c={["#fff07a", "#ffad33", "#ff5a1f"]} x1={1} y1={0} x2={0} y2={1} />
      </defs>
      {/* flame tails */}
      {s >= 2 && (
        <path d="M78 154C50 160 30 142 34 116C36 102 46 96 42 82C56 90 60 104 54 116C50 128 62 136 76 136Z" fill={`url(#${u}t)`} opacity={0.9} />
      )}
      <path d="M122 154C150 160 172 140 168 112C166 96 156 88 160 70C144 80 140 96 146 110C150 124 138 134 124 136Z" fill={`url(#${u}t)`} />
      <path d="M130 148C150 148 160 134 156 116C154 106 150 100 152 92C144 100 142 110 146 120C148 132 140 140 130 142Z" fill="#fff3a6" opacity={0.75} />
      {s >= 3 && (
        <path d="M118 160C146 176 178 166 184 140C186 128 180 118 186 106C170 112 168 128 170 138C168 150 152 156 132 152Z" fill={`url(#${u}t)`} opacity={0.85} />
      )}
      {/* body */}
      <ellipse cx="100" cy="140" rx="32" ry="30" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="148" rx="18" ry="19" fill="#ffe2bf" />
      <ellipse cx="86" cy="169" rx="10" ry="6" fill="#c2401a" />
      <ellipse cx="114" cy="169" rx="10" ry="6" fill="#c2401a" />
      {/* ears */}
      <path d="M70 80L60 36L94 62Z" fill="#ef6a2e" />
      <path d="M130 80L140 36L106 62Z" fill="#ef6a2e" />
      <path d="M72 70L66 46L86 62Z" fill="#ffcf8a" />
      <path d="M128 70L134 46L114 62Z" fill="#ffcf8a" />
      {s >= 3 && (
        <g fill="#ffd34d">
          <path d="M60 36C58 28 62 22 60 14C66 22 68 30 64 40Z" />
          <path d="M140 36C142 28 138 22 140 14C134 22 132 30 136 40Z" />
        </g>
      )}
      {/* head */}
      <circle cx="100" cy="92" r="34" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="107" rx="20" ry="13" fill="#ffe2bf" />
      <path d="M100 58C104 64 108 66 106 72C104 76 96 76 94 72C92 66 96 64 100 58Z" fill="#ffd34d" />
      <Eyes l={86} r={114} y={89} size={8} iris="#ffc43d" />
      <ellipse cx="100" cy="101" rx="4.5" ry="3.2" fill="#2a1636" />
      <Smile x={100} y={107} w={5} />
      <Blush l={76} r={124} y={102} color="#ff6a4d" />
      {s >= 2 && (
        <path d="M70 116C78 126 90 128 100 126C110 128 122 126 130 116C126 124 128 132 122 136C112 132 106 136 100 134C94 136 88 132 78 136C72 132 74 124 70 116Z" fill="#ffb347" />
      )}
    </g>
  );
}

export function Magmaw({ s, u }: ArtProps) {
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#5a3f3c", "#2a1b1c"]} />
        <Lin id={`${u}l`} c={["#ffe066", "#ff7a1a", "#e0321a"]} />
      </defs>
      {s >= 3 && (
        <g>
          <path d="M84 84L92 56L108 56L116 84Z" fill="#3a2626" />
          <path d="M94 58C90 40 104 36 100 18C112 32 112 44 106 58Z" fill={`url(#${u}l)`} />
          <circle cx="92" cy="30" r="5" fill="#6b5a5a" opacity={0.5} />
          <circle cx="110" cy="20" r="7" fill="#6b5a5a" opacity={0.4} />
        </g>
      )}
      <path d="M38 170C30 128 58 96 100 96C142 96 170 128 162 170Z" fill={`url(#${u}b)`} />
      {s >= 2 && (
        <g fill="#3e2a2a">
          <path d="M58 116L60 96L72 108Z" />
          <path d="M142 116L140 96L128 108Z" />
          <path d="M48 136L42 118L56 126Z" />
          <path d="M152 136L158 118L144 126Z" />
        </g>
      )}
      <ellipse cx="100" cy="156" rx="40" ry="15" fill="#6a4a44" />
      <g stroke={`url(#${u}l)`} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M56 132l10 8-4 12" />
        <path d="M146 128l-10 10 6 12" />
        <path d="M84 110l6 8 8-2" />
        {s >= 2 && <path d="M118 112l-6 10 6 6" />}
      </g>
      {/* mouth */}
      <path d="M60 138Q100 162 140 138Q100 150 60 138Z" fill="#ff7a1a" />
      <path d="M60 138Q100 162 140 138" fill="none" stroke="#1a1010" strokeWidth="3" strokeLinecap="round" />
      {/* eye bumps */}
      <circle cx="74" cy="104" r="17" fill="#4a3333" />
      <circle cx="126" cy="104" r="17" fill="#4a3333" />
      <Eyes l={74} r={126} y={103} size={9} iris="#ff9f2e" glow />
      <ellipse cx="62" cy="170" rx="14" ry="6" fill="#2a1b1c" />
      <ellipse cx="138" cy="170" rx="14" ry="6" fill="#2a1b1c" />
    </g>
  );
}

export function Pyrewing({ s, u }: ArtProps) {
  const wing = s >= 2 ? 1 : 0.9;
  return (
    <g>
      <defs>
        <Lin id={`${u}w`} c={["#ffd166", "#ff6a2e", "#9c1f45"]} x1={1} y1={0} x2={0} y2={1} />
        <Lin id={`${u}w2`} c={["#ffd166", "#ff6a2e", "#9c1f45"]} x1={0} y1={0} x2={1} y2={1} />
        <Rad id={`${u}f`} c={["#fff4e0", "#ffd0a0"]} />
      </defs>
      <g transform={`translate(100 108) scale(${wing}) translate(-100 -108)`}>
        <path d="M96 100C62 56 18 64 24 102C28 128 64 128 96 112Z" fill={`url(#${u}w)`} />
        <path d="M104 100C138 56 182 64 176 102C172 128 136 128 104 112Z" fill={`url(#${u}w2)`} />
        <path d="M96 118C72 120 46 148 64 162C82 172 94 144 100 126Z" fill={`url(#${u}w)`} opacity={0.92} />
        <path d="M104 118C128 120 154 148 136 162C118 172 106 144 100 126Z" fill={`url(#${u}w2)`} opacity={0.92} />
        <circle cx="52" cy="96" r="11" fill="#2a1030" />
        <circle cx="52" cy="96" r="6" fill="#ffe066" />
        <circle cx="148" cy="96" r="11" fill="#2a1030" />
        <circle cx="148" cy="96" r="6" fill="#ffe066" />
        {s >= 3 && <Sparkles pts={[[30, 80, 5], [170, 80, 5], [60, 150, 4], [140, 150, 4]]} color="#ffe066" />}
      </g>
      {s >= 2 && (
        <g fill="#ffb347" opacity={0.7}>
          <circle cx="40" cy="132" r="3" />
          <circle cx="160" cy="132" r="3" />
          <circle cx="34" cy="146" r="2" />
          <circle cx="166" cy="146" r="2" />
        </g>
      )}
      <ellipse cx="100" cy="122" rx="15" ry="28" fill="#ffc78a" />
      <path d="M88 118h24M88 128h24M90 138h20" stroke="#e0894a" strokeWidth="2" />
      <circle cx="100" cy="94" r="20" fill={`url(#${u}f)`} />
      <circle cx="100" cy="82" r="16" fill="#ffd9ad" />
      <Eyes l={93} r={107} y={82} size={6} iris="#ff7a2e" />
      <g fill="none" stroke="#ffcf8a" strokeWidth="2.4" strokeLinecap="round">
        <path d="M94 68C90 56 82 48 74 44" />
        <path d="M106 68C110 56 118 48 126 44" />
        <path d="M86 56l-6 2M82 50l-6 0M90 62l-5 4" />
        <path d="M114 56l6 2M118 50l6 0M110 62l5 4" />
      </g>
      {s >= 3 && (
        <path d="M86 66L90 56L95 63L100 52L105 63L110 56L114 66Z" fill="#ffe066" />
      )}
    </g>
  );
}

export function Ashkarion({ s, u }: ArtProps) {
  const ws = [0.7, 0.88, 1][s - 1];
  return (
    <g>
      <defs>
        <Lin id={`${u}b`} c={["#4a3d5e", "#1b1424"]} />
        <Lin id={`${u}m`} c={["#ffe066", "#ff7a1a", "#c22a12"]} />
        <Lin id={`${u}w`} c={["#3a2b4d", "#6b2318"]} />
      </defs>
      <g transform={`translate(100 112) scale(${ws}) translate(-100 -112)`}>
        <path d="M80 104C52 66 20 66 8 92C24 90 30 102 26 116C40 106 48 118 46 132C58 120 70 124 80 130Z" fill={`url(#${u}w)`} stroke="#1b1424" strokeWidth="3" strokeLinejoin="round" />
        <path d="M120 104C148 66 180 66 192 92C176 90 170 102 174 116C160 106 152 118 154 132C142 120 130 124 120 130Z" fill={`url(#${u}w)`} stroke="#1b1424" strokeWidth="3" strokeLinejoin="round" />
        <path d="M80 104C60 86 40 82 26 90M80 112C64 104 50 106 40 116" stroke="#ff7a1a" strokeOpacity=".5" strokeWidth="1.5" fill="none" />
        <path d="M120 104C140 86 160 82 174 90M120 112C136 104 150 106 160 116" stroke="#ff7a1a" strokeOpacity=".5" strokeWidth="1.5" fill="none" />
      </g>
      <path d="M128 158C158 168 176 150 170 130C168 124 176 120 180 124C178 114 166 112 162 122C164 140 152 150 130 146Z" fill="#2a2036" />
      <ellipse cx="100" cy="138" rx="34" ry="33" fill={`url(#${u}b)`} />
      <path d="M100 112C112 116 118 134 116 150C114 162 108 168 100 168C92 168 86 162 84 150C82 134 88 116 100 112Z" fill={`url(#${u}m)`} />
      <path d="M88 128h24M86 140h28M88 152h24" stroke="#7a1f10" strokeWidth="2" />
      <ellipse cx="80" cy="168" rx="12" ry="6" fill="#1b1424" />
      <ellipse cx="120" cy="168" rx="12" ry="6" fill="#1b1424" />
      {/* horns */}
      <path d="M78 74C70 54 58 46 46 48C58 56 64 68 68 82Z" fill="#241b30" />
      <path d="M122 74C130 54 142 46 154 48C142 56 136 68 132 82Z" fill="#241b30" />
      {s >= 2 && (
        <g fill={`url(#${u}m)`}>
          <path d="M48 48C52 50 54 52 56 55L50 52Z" />
          <path d="M152 48C148 50 146 52 144 55L150 52Z" />
        </g>
      )}
      <ellipse cx="100" cy="84" rx="31" ry="27" fill={`url(#${u}b)`} />
      <ellipse cx="100" cy="98" rx="20" ry="13" fill="#3a2f4a" />
      <circle cx="94" cy="98" r="2" fill="#ff7a1a" />
      <circle cx="106" cy="98" r="2" fill="#ff7a1a" />
      <path d="M78 64C86 70 92 66 100 72C108 66 114 70 122 64" stroke="#ff7a1a" strokeWidth="2" fill="none" opacity={0.7} />
      <Eyes l={88} r={112} y={82} size={7} iris="#ffb020" glow />
      {s >= 3 && (
        <g>
          <path d="M80 58L86 44L92 54L100 36L108 54L114 44L120 58Z" fill={`url(#${u}m)`} />
          <Sparkles pts={[[40, 150, 4], [162, 150, 4], [56, 38, 3], [148, 36, 3]]} color="#ffb020" />
        </g>
      )}
    </g>
  );
}
