import { useState, type KeyboardEvent } from 'react';
import {
  ATLAS_ARCH_LAYOUT,
  ATLAS_PRIMARY_ARCH_LAYOUT,
  ATLAS_STAGE_VIEWBOX,
  MANDIBULAR_BONE_PATH,
  MAXILLARY_BONE_PATH,
  PRIMARY_MANDIBULAR_BONE_PATH,
  PRIMARY_MAXILLARY_BONE_PATH,
} from '../../../anatomy/atlasGeometry';
import {
  formatToothCode,
  getTeethByDentition,
  type DentitionMode,
  type NomenclatureSystem,
} from '../../../anatomy/dentalNomenclature';
import { useT } from '../../../i18n';

interface AtlasSVGProps {
  selectedFdi: string;
  dentitionMode?: DentitionMode;
  nomenclature: NomenclatureSystem;
  onSelectTooth: (fdi: string) => void;
}

export function AtlasSVG({
  selectedFdi,
  dentitionMode = 'permanent',
  nomenclature,
  onSelectTooth,
}: AtlasSVGProps) {
  const { t, term, locale, terminology } = useT();
  const [hoveredFdi, setHoveredFdi] = useState<string | null>(null);

  const teeth = getTeethByDentition(dentitionMode);
  const layoutMap = dentitionMode === 'primary' ? ATLAS_PRIMARY_ARCH_LAYOUT : ATLAS_ARCH_LAYOUT;
  const maxBonePath =
    dentitionMode === 'primary' ? PRIMARY_MAXILLARY_BONE_PATH : MAXILLARY_BONE_PATH;
  const mandBonePath =
    dentitionMode === 'primary' ? PRIMARY_MANDIBULAR_BONE_PATH : MANDIBULAR_BONE_PATH;
  const fallbackFdi = dentitionMode === 'primary' ? '51' : '11';

  const selectedLayout = layoutMap[selectedFdi] ?? layoutMap[fallbackFdi];
  const hoveredLayout = hoveredFdi && hoveredFdi !== selectedFdi ? layoutMap[hoveredFdi] : null;

  const handleToothKeyDown = (e: KeyboardEvent<SVGGElement>, fdi: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectTooth(fdi);
    }
  };

  return (
    <svg
      data-stage-svg="true"
      viewBox={`0 0 ${ATLAS_STAGE_VIEWBOX.width} ${ATLAS_STAGE_VIEWBOX.height}`}
      className="w-full h-full max-w-full max-h-full"
      aria-label={term(t.atlas.title)}
    >
      <defs>
        <pattern id="atlas-trabecular" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1" fill="rgba(7, 8, 10, 0.38)" />
          <circle cx="7.5" cy="6.5" r="0.85" fill="rgba(7, 8, 10, 0.28)" />
          <circle cx="5" cy="9" r="0.7" fill="rgba(245, 245, 247, 0.05)" />
        </pattern>
      </defs>

      {/* Layer 1: Alveolar Bone Horseshoes */}
      <g data-layer="bone" pointerEvents="none">
        <path
          d={maxBonePath}
          fill="var(--anat-bone-trabecular)"
          fillOpacity="0.28"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />
        <path d={maxBonePath} fill="url(#atlas-trabecular)" />

        <path
          d={mandBonePath}
          fill="var(--anat-bone-trabecular)"
          fillOpacity="0.28"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />
        <path d={mandBonePath} fill="url(#atlas-trabecular)" />
      </g>

      {/* Layer 2: Interactive Anatomical Tooth Crowns */}
      <g data-layer="anatomy">
        {teeth.map((tooth) => {
          const layout = layoutMap[tooth.fdi];
          if (!layout) return null;
          const isSelected = tooth.fdi === selectedFdi;
          const isHovered = tooth.fdi === hoveredFdi;
          const code = formatToothCode(tooth, nomenclature);

          return (
            <g
              key={tooth.fdi}
              transform={`translate(${layout.x}, ${layout.y}) rotate(${layout.angleDeg})`}
              role="button"
              tabIndex={0}
              aria-label={`${tooth.name[locale][terminology]} (${code})`}
              aria-pressed={isSelected}
              className="cursor-pointer outline-none"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onSelectTooth(tooth.fdi)}
              onKeyDown={(e) => handleToothKeyDown(e, tooth.fdi)}
              onPointerEnter={() => setHoveredFdi(tooth.fdi)}
              onPointerLeave={() => setHoveredFdi((prev) => (prev === tooth.fdi ? null : prev))}
            >
              {/* Invisible generous hit target for effortless mobile & desktop tapping */}
              <rect
                x={-(layout.width * 0.56)}
                y={-(layout.depth * 0.58)}
                width={layout.width * 1.12}
                height={layout.depth * 1.16}
                rx="4"
                fill="transparent"
              />
              <path
                d={layout.crownPath}
                fill={isSelected ? 'var(--anat-enamel)' : 'var(--anat-dentin)'}
                fillOpacity={isSelected ? 0.98 : isHovered ? 0.92 : 0.82}
                stroke={isSelected ? 'var(--stage-ink)' : 'rgba(243, 239, 230, 0.55)'}
                strokeWidth={isSelected ? 1.15 : 0.85}
              />
              <path
                d={layout.detailPath}
                fill="none"
                stroke="rgba(17, 19, 24, 0.42)"
                strokeWidth="0.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })}
      </g>

      {/* Layer 3: Pulp Chambers & Canal Orifices */}
      <g data-layer="softTissue" pointerEvents="none">
        {teeth.map((tooth) => {
          const layout = layoutMap[tooth.fdi];
          if (!layout) return null;
          return (
            <g
              key={tooth.fdi}
              transform={`translate(${layout.x}, ${layout.y}) rotate(${layout.angleDeg})`}
            >
              <path
                d={layout.pulpPath}
                fill="var(--anat-pulp)"
                fillOpacity="0.65"
                stroke="rgba(201, 106, 99, 0.85)"
                strokeWidth="0.6"
              />
            </g>
          );
        })}
      </g>

      {/* Layer 4: Selection Ring, Callout & Subtle Hover Highlight */}
      <g data-layer="vectors" pointerEvents="none">
        {hoveredLayout && (
          <g
            transform={`translate(${hoveredLayout.x}, ${hoveredLayout.y}) rotate(${hoveredLayout.angleDeg})`}
          >
            <rect
              x={-(hoveredLayout.width * 0.58)}
              y={-(hoveredLayout.depth * 0.58)}
              width={hoveredLayout.width * 1.16}
              height={hoveredLayout.depth * 1.16}
              rx="6"
              fill="rgba(245, 245, 247, 0.06)"
              stroke="rgba(245, 245, 247, 0.5)"
              strokeWidth="1"
              strokeDasharray="2.5 2"
            />
          </g>
        )}

        {selectedLayout && (
          <g>
            <g
              transform={`translate(${selectedLayout.x}, ${selectedLayout.y}) rotate(${selectedLayout.angleDeg})`}
            >
              <rect
                x={-(selectedLayout.width * 0.64)}
                y={-(selectedLayout.depth * 0.64)}
                width={selectedLayout.width * 1.28}
                height={selectedLayout.depth * 1.28}
                rx="7"
                fill="rgba(245, 158, 11, 0.14)"
                stroke="var(--accent-amber-bright)"
                strokeWidth="1.75"
              />
              {/* Precision corner crosshair ticks */}
              <circle cx="0" cy={-(selectedLayout.depth * 0.64)} r="2" fill="var(--accent-amber-bright)" />
            </g>

            {/* Hairline callout connecting selected crown to its outer code */}
            <line
              x1={selectedLayout.x}
              y1={selectedLayout.y}
              x2={selectedLayout.lx}
              y2={selectedLayout.ly}
              stroke="var(--accent-amber-bright)"
              strokeWidth="0.9"
              strokeOpacity="0.55"
              strokeDasharray="2 2"
            />
          </g>
        )}
      </g>

      {/* Layer 5: Quadrant Dividers, Orientation Markers & Tooth Codes */}
      <g data-layer="labels" pointerEvents="none">
        {/* Sagittal midline & horizontal occlusal plane quadrant dividers */}
        <line
          x1="400"
          y1="52"
          x2="400"
          y2="444"
          stroke="rgba(245, 245, 247, 0.18)"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />
        <line
          x1="138"
          y1="250"
          x2="662"
          y2="250"
          stroke="rgba(245, 245, 247, 0.18)"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />

        {/* Arch interior headers */}
        <text
          x="400"
          y="176"
          textAnchor="middle"
          fill="rgba(155, 161, 174, 0.72)"
          fontSize="10.5"
          fontWeight="500"
          letterSpacing="0.04em"
          fontFamily="var(--font-sans)"
        >
          {term(t.atlas.archLabels.maxillary).toUpperCase()}
        </text>
        <text
          x="400"
          y="328"
          textAnchor="middle"
          fill="rgba(155, 161, 174, 0.72)"
          fontSize="10.5"
          fontWeight="500"
          letterSpacing="0.04em"
          fontFamily="var(--font-sans)"
        >
          {term(t.atlas.archLabels.mandibular).toUpperCase()}
        </text>

        {/* Patient Right / Left anatomical orientation & Quadrant markers */}
        <text
          x="36"
          y="236"
          textAnchor="start"
          fill="rgba(155, 161, 174, 0.78)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {dentitionMode === 'primary' ? t.atlas.primaryQuadrants.q5 : t.atlas.quadrants.q1}
        </text>
        <text
          x="36"
          y="253"
          textAnchor="start"
          fill="var(--stage-ink)"
          fillOpacity="0.82"
          fontSize="10"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          {term(t.atlas.archLabels.right)}
        </text>
        <text
          x="36"
          y="270"
          textAnchor="start"
          fill="rgba(155, 161, 174, 0.78)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {dentitionMode === 'primary' ? t.atlas.primaryQuadrants.q8 : t.atlas.quadrants.q4}
        </text>

        <text
          x="764"
          y="236"
          textAnchor="end"
          fill="rgba(155, 161, 174, 0.78)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {dentitionMode === 'primary' ? t.atlas.primaryQuadrants.q6 : t.atlas.quadrants.q2}
        </text>
        <text
          x="764"
          y="253"
          textAnchor="end"
          fill="var(--stage-ink)"
          fillOpacity="0.82"
          fontSize="10"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          {term(t.atlas.archLabels.left)}
        </text>
        <text
          x="764"
          y="270"
          textAnchor="end"
          fill="rgba(155, 161, 174, 0.78)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {dentitionMode === 'primary' ? t.atlas.primaryQuadrants.q7 : t.atlas.quadrants.q3}
        </text>

        {/* Live Nomenclature Code Label per Tooth */}
        {teeth.map((tooth) => {
          const layout = layoutMap[tooth.fdi];
          if (!layout) return null;
          const isSelected = tooth.fdi === selectedFdi;
          const code = formatToothCode(tooth, nomenclature);

          return (
            <text
              key={tooth.fdi}
              x={layout.lx}
              y={layout.ly + 3.5}
              textAnchor="middle"
              fill={isSelected ? 'var(--accent-amber-bright)' : '#E5E7EB'}
              fillOpacity={isSelected ? 1 : 0.88}
              fontSize={isSelected ? '11.5' : '10'}
              fontWeight={isSelected ? '700' : '500'}
              fontFamily="var(--font-mono)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {code}
            </text>
          );
        })}
      </g>
    </svg>
  );
}
