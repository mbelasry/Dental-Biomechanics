import type { ModuleId } from '../../engine/types';

interface SpecimenPreviewSvgProps {
  moduleId: ModuleId;
}

export function SpecimenPreviewSvg({ moduleId }: SpecimenPreviewSvgProps) {
  return (
    <svg
      viewBox="0 0 420 192"
      className="w-full h-full block select-none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern
          id={`preview-grid-${moduleId}`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="rgba(255, 255, 255, 0.045)"
            strokeWidth="0.75"
          />
        </pattern>
      </defs>

      <rect width="420" height="192" fill="#07080A" />
      <rect width="420" height="192" fill={`url(#preview-grid-${moduleId})`} />

      {moduleId === 'bracket' && <BracketPreview />}
      {moduleId === 'jaw' && <JawPreview />}
      {moduleId === 'occlusion' && <OcclusionPreview />}
      {moduleId === 'atlas' && <AtlasPreview />}
    </svg>
  );
}

function BracketPreview() {
  return (
    <g>
      {/* Alveolar bone socket */}
      <path
        d="M 142 104 L 182 104 L 188 158 Q 210 174 232 158 L 238 104 L 278 104 L 278 182 L 142 182 Z"
        fill="#6E685E"
        fillOpacity="0.24"
        stroke="#BEB5A4"
        strokeWidth="1.1"
      />
      {/* Cortical crest line */}
      <line x1="142" y1="104" x2="182" y2="104" stroke="#BEB5A4" strokeWidth="1.5" />
      <line x1="238" y1="104" x2="278" y2="104" stroke="#BEB5A4" strokeWidth="1.5" />

      {/* PDL Stress ribbons: compression (labial cervical, lingual apical) + tension */}
      <path
        d="M 183 105 C 185 118 187 128 190 135"
        fill="none"
        stroke="#E85D4A"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M 237 105 C 235 118 233 128 230 135"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M 227 142 C 223 151 218 158 213 161"
        fill="none"
        stroke="#E85D4A"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M 193 142 C 197 151 202 158 207 161"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Tooth root & crown (sagittal central incisor) */}
      <path
        d="M 186 92 C 184 126 196 158 210 163 C 224 158 236 126 234 92 L 236 62 C 237 36 226 22 210 22 C 194 22 183 36 184 62 Z"
        fill="#DFD5C3"
        fillOpacity="0.92"
        stroke="#F3EFE6"
        strokeWidth="1.2"
      />
      {/* Enamel cap */}
      <path
        d="M 186 92 C 183 68 184 34 210 22 C 236 34 237 68 234 92 Q 210 86 186 92 Z"
        fill="#F3EFE6"
        fillOpacity="0.95"
      />
      {/* Pulp canal */}
      <path
        d="M 205 56 C 204 72 206 118 210 152 C 214 118 216 72 215 56 Q 210 46 205 56 Z"
        fill="#C96A63"
        fillOpacity="0.72"
      />

      {/* Orthodontic bracket + wire */}
      <rect
        x="179"
        y="53"
        width="8"
        height="11"
        rx="1.5"
        fill="#F5F5F7"
        stroke="#111318"
        strokeWidth="0.9"
      />
      <line x1="183" y1="50" x2="183" y2="68" stroke="#9BA1AE" strokeWidth="1" />

      {/* Force vector F */}
      <line
        x1="179"
        y1="58"
        x2="118"
        y2="58"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <polygon points="112,58 121,53.5 121,62.5" fill="#F59E0B" />
      <circle cx="114" cy="58" r="4.5" fill="none" stroke="#F59E0B" strokeWidth="1.2" />

      {/* C_res & C_rot markers */}
      <line x1="210" y1="18" x2="210" y2="170" stroke="rgba(245,245,247,0.22)" strokeWidth="0.75" strokeDasharray="3 3" />
      <circle cx="210" cy="126" r="4" fill="#07080A" stroke="#F59E0B" strokeWidth="1.4" />
      <line x1="205" y1="126" x2="215" y2="126" stroke="#F59E0B" strokeWidth="1" />
      <circle cx="210" cy="138" r="3" fill="#38BDF8" />

      {/* Hairline leaders */}
      <polyline points="214,126 232,126 296,126" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <circle cx="214" cy="126" r="2" fill="#F5F5F7" />
      <text x="302" y="129" fill="#F5F5F7" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        C_res
      </text>

      <polyline points="142,58 134,34 84,34" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <circle cx="142" cy="58" r="2" fill="#F59E0B" />
      <text x="34" y="37" fill="#F59E0B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        F = 100 cN
      </text>

      <polyline points="213,138 232,148 296,148" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <circle cx="213" cy="138" r="2" fill="#38BDF8" />
      <text x="302" y="151" fill="#9BA1AE" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        C_rot
      </text>
    </g>
  );
}

function JawPreview() {
  return (
    <g>
      {/* Temporal bone: Glenoid fossa & articular eminence */}
      <path
        d="M 190 22 L 320 22 L 320 62 C 304 42 288 42 272 60 C 254 80 232 76 218 52 L 190 52 Z"
        fill="#6E685E"
        fillOpacity="0.28"
        stroke="#BEB5A4"
        strokeWidth="1.2"
      />
      {/* Condylar translation track */}
      <path
        d="M 288 76 Q 268 88 245 86"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="1.1"
        strokeDasharray="3 2.5"
      />

      {/* Articular disc (biconcave healthy cyan) */}
      <path
        d="M 264 68 C 273 61 286 58 294 64 C 296 68 291 71 282 70 C 273 69 266 74 261 73 C 258 72 260 70 264 68 Z"
        fill="#7DD3FC"
        fillOpacity="0.82"
        stroke="#7DD3FC"
        strokeWidth="0.9"
      />

      {/* Mandible ramus + body + incisor */}
      <path
        d="M 274 75 C 284 72 294 79 294 92 L 296 142 C 296 154 286 162 272 162 L 146 162 C 132 162 122 150 122 134 L 124 114 L 142 114 L 146 134 L 254 134 L 266 94 C 268 83 270 76 274 75 Z"
        fill="#DFD5C3"
        fillOpacity="0.22"
        stroke="#DFD5C3"
        strokeWidth="1.25"
      />
      {/* Condyle head highlight */}
      <ellipse cx="281" cy="86" rx="11" ry="12" fill="#DFD5C3" fillOpacity="0.85" stroke="#F3EFE6" strokeWidth="1" />
      {/* Lower incisor */}
      <path
        d="M 124 114 L 126 95 C 127 91 134 91 136 95 L 138 114 Z"
        fill="#F3EFE6"
        stroke="#F3EFE6"
        strokeWidth="0.8"
      />
      {/* Upper incisor reference */}
      <path
        d="M 118 52 L 120 76 C 121 81 128 81 130 76 L 132 52 Z"
        fill="#F3EFE6"
        fillOpacity="0.7"
        stroke="#BEB5A4"
        strokeWidth="0.9"
      />

      {/* Incisor opening arc + grab handle */}
      <path
        d="M 124 84 A 155 155 0 0 0 130 116"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="1.2"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="131" cy="144" r="5" fill="#07080A" stroke="#F59E0B" strokeWidth="1.5" />

      {/* Mini Posselt inset */}
      <g transform="translate(328, 108)">
        <rect width="74" height="68" rx="6" fill="#111318" stroke="#23262E" strokeWidth="1" />
        <path
          d="M 18 14 L 28 18 L 42 52 Q 20 56 14 34 Z"
          fill="rgba(56,189,248,0.08)"
          stroke="#9BA1AE"
          strokeWidth="1"
        />
        <circle cx="22" cy="28" r="3" fill="#F59E0B" />
        <text x="8" y="61" fill="#9BA1AE" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
          POSSELT
        </text>
      </g>

      {/* Hairline leaders */}
      <polyline points="278,66 254,38 206,38" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <circle cx="278" cy="66" r="2" fill="#7DD3FC" />
      <text x="128" y="41" fill="#F5F5F7" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        Articular Disc
      </text>

      <polyline points="131,144 98,144 82,144" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <text x="24" y="147" fill="#F59E0B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        28.4 mm
      </text>
    </g>
  );
}

function OcclusionPreview() {
  return (
    <g>
      {/* Articulator upper & lower reference beams */}
      <line x1="78" y1="36" x2="334" y2="36" stroke="#23262E" strokeWidth="2" />
      <line x1="94" y1="164" x2="334" y2="164" stroke="#23262E" strokeWidth="2" />
      <line x1="334" y1="36" x2="334" y2="164" stroke="#23262E" strokeWidth="2" />

      {/* Condylar guidance housing */}
      <circle cx="334" cy="56" r="14" fill="#111318" stroke="#BEB5A4" strokeWidth="1.2" />
      <line x1="316" y1="45" x2="350" y2="66" stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="3 2" />
      <circle cx="326" cy="51" r="4" fill="#F59E0B" />

      {/* Maxillary arch teeth (incisor + molars) */}
      <path
        d="M 106 42 L 106 94 L 116 105 C 122 102 125 90 124 72 L 124 42 Z"
        fill="#F3EFE6"
        stroke="#BEB5A4"
        strokeWidth="1"
      />
      <path
        d="M 178 44 L 178 88 L 194 94 L 210 88 L 226 94 L 242 88 L 242 44 Z"
        fill="#DFD5C3"
        fillOpacity="0.88"
        stroke="#F3EFE6"
        strokeWidth="1"
      />

      {/* Mandibular arch teeth shifted slightly protrusive */}
      <path
        d="M 96 156 L 96 112 L 104 102 L 114 114 L 114 156 Z"
        fill="#F3EFE6"
        stroke="#BEB5A4"
        strokeWidth="1"
      />
      <path
        d="M 168 156 L 168 112 L 184 104 L 200 112 L 216 104 L 232 112 L 232 156 Z"
        fill="#DFD5C3"
        fillOpacity="0.88"
        stroke="#F3EFE6"
        strokeWidth="1"
      />

      {/* Christensen's posterior separation wedge */}
      <polygon
        points="170,104 242,96 242,110 170,106"
        fill="#38BDF8"
        fillOpacity="0.22"
        stroke="#38BDF8"
        strokeWidth="1"
      />

      {/* Incisal guidance vector */}
      <line x1="124" y1="90" x2="100" y2="108" stroke="#F59E0B" strokeWidth="1.6" />
      <circle cx="104" cy="105" r="3" fill="#F59E0B" />

      {/* Leaders */}
      <polyline points="208,101 232,126 274,126" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <circle cx="208" cy="101" r="2" fill="#38BDF8" />
      <text x="279" y="129" fill="#38BDF8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        +1.4 mm
      </text>

      <polyline points="326,51 298,32 252,32" fill="none" stroke="rgba(245,245,247,0.5)" strokeWidth="0.75" />
      <circle cx="326" cy="51" r="2" fill="#F59E0B" />
      <text x="190" y="35" fill="#F5F5F7" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        H = 30°
      </text>
    </g>
  );
}

function AtlasPreview() {
  // 16 maxillary arch positions and 16 mandibular arch positions along smooth parabolas
  const upperTeeth = Array.from({ length: 16 }, (_, idx) => {
    const t = (idx - 7.5) / 7.5; // -1..1
    const x = 210 + t * 136;
    const y = 34 + t * t * 44;
    const size = idx >= 6 && idx <= 9 ? 11 : idx <= 2 || idx >= 13 ? 13 : 10;
    const selected = idx === 7; // FDI 11
    return { x, y, size, selected, idx };
  });

  const lowerTeeth = Array.from({ length: 16 }, (_, idx) => {
    const t = (idx - 7.5) / 7.5;
    const x = 210 + t * 130;
    const y = 158 - t * t * 42;
    const size = idx >= 6 && idx <= 9 ? 9.5 : idx <= 2 || idx >= 13 ? 13 : 10;
    return { x, y, size, idx };
  });

  return (
    <g>
      {/* Quadrant crosshairs */}
      <line x1="210" y1="18" x2="210" y2="174" stroke="rgba(245,245,247,0.22)" strokeWidth="0.75" strokeDasharray="3 3" />
      <line x1="48" y1="96" x2="372" y2="96" stroke="rgba(245,245,247,0.22)" strokeWidth="0.75" strokeDasharray="3 3" />

      {/* Alveolar arch horseshoe guide */}
      <path
        d="M 74 78 Q 210 12 346 78"
        fill="none"
        stroke="#6E685E"
        strokeWidth="12"
        strokeOpacity="0.22"
        strokeLinecap="round"
      />
      <path
        d="M 80 116 Q 210 180 340 116"
        fill="none"
        stroke="#6E685E"
        strokeWidth="12"
        strokeOpacity="0.22"
        strokeLinecap="round"
      />

      {/* Maxillary teeth */}
      {upperTeeth.map((tooth) => (
        <g key={`u-${tooth.idx}`}>
          <rect
            x={tooth.x - tooth.size / 2}
            y={tooth.y - tooth.size / 2}
            width={tooth.size}
            height={tooth.size * 0.95}
            rx={3}
            fill={tooth.selected ? '#F59E0B' : '#F3EFE6'}
            fillOpacity={tooth.selected ? 0.28 : 0.9}
            stroke={tooth.selected ? '#F59E0B' : '#BEB5A4'}
            strokeWidth={tooth.selected ? 1.5 : 0.9}
          />
        </g>
      ))}

      {/* Mandibular teeth */}
      {lowerTeeth.map((tooth) => (
        <rect
          key={`l-${tooth.idx}`}
          x={tooth.x - tooth.size / 2}
          y={tooth.y - tooth.size / 2}
          width={tooth.size}
          height={tooth.size * 0.95}
          rx={3}
          fill="#DFD5C3"
          fillOpacity="0.88"
          stroke="#BEB5A4"
          strokeWidth={0.9}
        />
      ))}

      {/* Quadrant labels */}
      <text x="54" y="34" fill="#9BA1AE" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
        Q1
      </text>
      <text x="352" y="34" fill="#9BA1AE" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
        Q2
      </text>
      <text x="54" y="168" fill="#9BA1AE" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
        Q4
      </text>
      <text x="352" y="168" fill="#9BA1AE" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
        Q3
      </text>

      {/* Selected tooth #11 leader + centered interior callout pill */}
      <line x1="201" y1="39.5" x2="201" y2="69" stroke="rgba(245,245,247,0.55)" strokeWidth="0.75" />
      <circle cx="201" cy="39.5" r="2" fill="#F59E0B" />
      <g>
        <rect
          x="154"
          y="69"
          width="112"
          height="18"
          rx="9"
          fill="#07080A"
          stroke="rgba(245,158,11,0.55)"
          strokeWidth="0.9"
        />
        <text
          x="210"
          y="81"
          textAnchor="middle"
          fill="#F59E0B"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          FDI 11 · #8 · 1┘
        </text>
      </g>
    </g>
  );
}
