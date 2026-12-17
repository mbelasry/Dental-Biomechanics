import type { PointerEvent, RefObject } from 'react';
import {
  buildArticulatorGeometry,
  OCCLUSION_STAGE_VIEWBOX,
  type LeaderSpec,
} from '../../../anatomy/articulatorGeometry';
import type { OcclusionInput, OcclusionOutput } from '../../../engine/types';
import { useT } from '../../../i18n';

interface ArticulatorSVGProps {
  svgRef: RefObject<SVGSVGElement | null>;
  input: OcclusionInput;
  output: OcclusionOutput;
  pinnedInput?: OcclusionInput | null;
  pinnedOutput?: OcclusionOutput | null;
  isDragging: boolean;
  onArchPointerDown: (e: PointerEvent<SVGGElement>) => void;
  onArchPointerMove: (e: PointerEvent<SVGGElement>) => void;
  onArchPointerUp: (e: PointerEvent<SVGGElement>) => void;
}

function LeaderLine({
  spec,
  label,
  valueText,
  accentColor,
}: {
  spec: LeaderSpec;
  label: string;
  valueText?: string;
  accentColor?: string;
}) {
  const pathD = `M ${spec.landmark.x.toFixed(1)} ${spec.landmark.y.toFixed(1)} L ${spec.elbow.x.toFixed(1)} ${spec.elbow.y.toFixed(1)} L ${spec.shelfEnd.x.toFixed(1)} ${spec.shelfEnd.y.toFixed(1)}`;
  return (
    <g className="pointer-events-none">
      <path
        d={pathD}
        fill="none"
        stroke="var(--stage-leader)"
        strokeWidth="0.75"
      />
      <circle
        cx={spec.landmark.x}
        cy={spec.landmark.y}
        r="2.5"
        fill={accentColor ?? '#F5F5F7'}
      />
      <text
        x={spec.textX}
        y={spec.textY - 2}
        textAnchor={spec.textAnchor}
        fill="var(--stage-ink)"
        fontSize="11"
        fontWeight="500"
        fontFamily="var(--font-sans)"
        letterSpacing="0.01em"
      >
        {label}
      </text>
      {valueText && (
        <text
          x={spec.textX}
          y={spec.textY + 12}
          textAnchor={spec.textAnchor}
          fill={accentColor ?? 'var(--stage-ink-muted)'}
          fontSize="10.5"
          fontFamily="var(--font-mono)"
          className="tabular"
        >
          {valueText}
        </text>
      )}
    </g>
  );
}

export function ArticulatorSVG({
  svgRef,
  input,
  output,
  pinnedInput,
  pinnedOutput,
  isDragging,
  onArchPointerDown,
  onArchPointerMove,
  onArchPointerUp,
}: ArticulatorSVGProps) {
  const { t, term } = useT();
  const geo = buildArticulatorGeometry(input, output);
  const pinnedGeo =
    pinnedInput && pinnedOutput
      ? buildArticulatorGeometry(pinnedInput, pinnedOutput)
      : null;

  const igRad = (input.incisalGuidanceDeg * Math.PI) / 180;
  const tableHalf = 16;
  const tableY = 348 + geo.fulcrumLiftPx * 0.5;
  const tableStart = {
    x: 202 - tableHalf * Math.cos(igRad),
    y: tableY + tableHalf * Math.sin(igRad),
  };
  const tableEnd = {
    x: 202 + tableHalf * Math.cos(igRad),
    y: tableY - tableHalf * Math.sin(igRad),
  };

  const clearanceText = `${output.posteriorClearanceMm >= 0 ? '+' : ''}${output.posteriorClearanceMm.toFixed(2)} mm`;
  const clearanceLabel = geo.hasVisualInterference
    ? term(t.occlusion.stageLabels.interferenceBadge)
    : output.posteriorClearanceMm > 0.05
      ? term(t.occlusion.stageLabels.christensenWedge)
      : term(t.occlusion.stageLabels.posteriorContact);

  const clearanceColor = geo.hasVisualInterference
    ? 'var(--status-danger)'
    : output.posteriorClearanceMm > 0.05
      ? 'var(--stress-tension)'
      : 'var(--status-optimal)';

  return (
    <svg
      ref={svgRef}
      data-stage-svg="true"
      viewBox={OCCLUSION_STAGE_VIEWBOX}
      className="w-full h-full max-w-full max-h-full"
      aria-label={term(t.occlusion.title)}
    >
      <defs>
        <pattern
          id="occ-trabecular"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(25)"
        >
          <circle cx="2" cy="2" r="0.7" fill="rgba(190,181,164,0.18)" />
          <circle cx="7" cy="6" r="0.6" fill="rgba(190,181,164,0.12)" />
        </pattern>
      </defs>

      {/* === Reference A Ghost Overlay (F2 Pinned Comparison) === */}
      {pinnedGeo && (
        <g data-testid="occlusion-pin-ghost" className="pointer-events-none" opacity="0.58">
          <path
            d={pinnedGeo.mandibleOutlinePath}
            fill="rgba(245,158,11,0.05)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.15"
            strokeDasharray="4 3"
          />
          <path
            d={pinnedGeo.lowerIncisorCrownPath}
            fill="rgba(245,158,11,0.06)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          {pinnedGeo.lowerPosteriorPaths.map((d, idx) => (
            <path
              key={`pin-lo-${idx}`}
              d={d}
              fill="rgba(245,158,11,0.05)"
              stroke="var(--accent-amber-bright)"
              strokeWidth="0.95"
              strokeDasharray="3 2.5"
            />
          ))}
          <circle
            cx={pinnedGeo.condyleLive.x}
            cy={pinnedGeo.condyleLive.y}
            r="4.5"
            fill="none"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.25"
            strokeDasharray="2 2"
          />
          <circle
            cx={pinnedGeo.incisorLive.x}
            cy={pinnedGeo.incisorLive.y}
            r="2.5"
            fill="none"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.1"
          />
        </g>
      )}

      {/* === Bone Layer: Maxillary & Mandibular Alveolar/Basal Bone === */}
      <g data-layer="bone" className="pointer-events-none">
        <path
          d={geo.maxillaOutlinePath}
          fill="url(#occ-trabecular)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1"
          opacity="0.8"
        />
      </g>

      <g
        data-layer="bone"
        data-no-pan="true"
        onPointerDown={onArchPointerDown}
        onPointerMove={onArchPointerMove}
        onPointerUp={onArchPointerUp}
        onPointerCancel={onArchPointerUp}
        onDoubleClick={(e) => e.stopPropagation()}
        className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
        style={{ touchAction: 'none' }}
      >
        {/* Invisible expanded hit area for effortless grabbing */}
        <path
          d={geo.mandibleOutlinePath}
          fill="transparent"
          stroke="transparent"
          strokeWidth="14"
        />
        <path
          d={geo.mandibleOutlinePath}
          fill="rgba(223,213,195,0.08)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1.15"
        />
      </g>

      {/* === Anatomy Layer: Articulator Frame, Housing & Dentition === */}
      <g data-layer="anatomy" className="pointer-events-none">
        <g opacity="0.85">
          {/* Upper articulator member arm */}
          <path
            d={`M 192 112 L ${geo.condyleRest.x + 22} 112 L ${geo.condyleRest.x + 22} ${geo.condyleRest.y}`}
            fill="none"
            stroke="rgba(245,245,247,0.22)"
            strokeWidth="2"
          />
          {/* Posterior vertical articulator upright */}
          <line
            x1={geo.condyleRest.x + 22}
            y1={geo.condyleRest.y}
            x2={geo.condyleRest.x + 22}
            y2="366"
            stroke="rgba(245,245,247,0.22)"
            strokeWidth="2"
          />
          {/* Lower articulator base arm */}
          <path
            d={`M 188 366 L ${geo.condyleRest.x + 22} 366`}
            fill="none"
            stroke="rgba(245,245,247,0.22)"
            strokeWidth="2"
          />
          {/* Anterior incisal pin */}
          <line
            x1={geo.incisalPinTop.x}
            y1={geo.incisalPinTop.y - 6}
            x2={geo.incisalPinBottom.x}
            y2={geo.incisalPinBottom.y}
            stroke="rgba(245,245,247,0.34)"
            strokeWidth="1.75"
          />
          <line
            x1="202"
            y1={tableY}
            x2="202"
            y2="366"
            stroke="rgba(245,245,247,0.24)"
            strokeWidth="1.5"
          />
        </g>

        {/* Horizontal Frankfort reference tick & condylar housing capsule */}
        <line
          x1={geo.condyleRest.x - 42}
          y1={geo.condyleRest.y}
          x2={geo.condyleRest.x + 24}
          y2={geo.condyleRest.y}
          stroke="rgba(245,245,247,0.20)"
          strokeWidth="0.75"
          strokeDasharray="3 3"
        />
        <circle
          cx={geo.condyleRest.x}
          cy={geo.condyleRest.y}
          r="24"
          fill="rgba(17,19,24,0.65)"
          stroke="rgba(245,245,247,0.25)"
          strokeWidth="1"
        />

        {/* Maxillary incisor root & crown + posterior teeth */}
        <path
          d={geo.upperIncisorRootPath}
          fill="rgba(223,213,195,0.12)"
          stroke="var(--anat-dentin)"
          strokeWidth="1"
        />
        <path
          d={geo.upperIncisorCrownPath}
          fill="rgba(243,239,230,0.22)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.25"
        />
        {geo.upperPosteriorPaths.map((d, idx) => (
          <path
            key={`up-${idx}`}
            d={d}
            fill="rgba(243,239,230,0.18)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Mandibular Teeth (Interactive Draggable) */}
      <g
        data-layer="anatomy"
        data-no-pan="true"
        onPointerDown={onArchPointerDown}
        onPointerMove={onArchPointerMove}
        onPointerUp={onArchPointerUp}
        onPointerCancel={onArchPointerUp}
        onDoubleClick={(e) => e.stopPropagation()}
        className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
        style={{ touchAction: 'none' }}
      >
        <path
          d={geo.lowerIncisorRootPath}
          fill="rgba(223,213,195,0.12)"
          stroke="var(--anat-dentin)"
          strokeWidth="1"
        />
        <path
          d={geo.lowerIncisorCrownPath}
          fill="rgba(243,239,230,0.22)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.25"
        />
        {geo.lowerPosteriorPaths.map((d, idx) => (
          <path
            key={`lo-${idx}`}
            d={d}
            fill="rgba(243,239,230,0.18)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* === Soft Tissue Layer: Upper & Lower Incisor Pulp Canals === */}
      <g data-layer="softTissue" className="pointer-events-none">
        <path
          d={geo.upperIncisorPulpPath}
          fill="none"
          stroke="var(--anat-pulp)"
          strokeWidth="1"
          opacity="0.7"
        />
        <path
          d={geo.lowerIncisorPulpPath}
          fill="none"
          stroke="var(--anat-pulp)"
          strokeWidth="1"
          opacity="0.7"
        />
      </g>

      {/* === Vectors Layer: Guidance Tracks, Reference Planes, Christensen Wedge & Interference === */}
      <g data-layer="vectors" className="pointer-events-none">
        {/* Adjustable anterior incisal guide table */}
        <line
          x1={tableStart.x}
          y1={tableStart.y}
          x2={tableEnd.x}
          y2={tableEnd.y}
          stroke="var(--accent-amber-bright)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Active tilted condylar guidance track */}
        <line
          x1={geo.condylarTrackStart.x}
          y1={geo.condylarTrackStart.y}
          x2={geo.condylarTrackEnd.x}
          y2={geo.condylarTrackEnd.y}
          stroke="var(--accent-amber-bright)"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
        {/* Reference Planes (Occlusal Plane & Curve of Spee) */}
        <line
          x1={geo.occlusalPlaneStart.x}
          y1={geo.occlusalPlaneStart.y}
          x2={geo.occlusalPlaneEnd.x}
          y2={geo.occlusalPlaneEnd.y}
          stroke="rgba(245,245,247,0.34)"
          strokeWidth="1"
          strokeDasharray="5 4"
        />
        <path
          d={geo.curveOfSpeePath}
          fill="none"
          stroke="var(--accent-amber-bright)"
          strokeWidth="1.25"
          strokeDasharray="4 3"
          opacity="0.8"
        />
        {/* Highlighted Incisal Guidance Incline */}
        <line
          x1={geo.incisalGuideStart.x}
          y1={geo.incisalGuideStart.y}
          x2={geo.incisalGuideEnd.x}
          y2={geo.incisalGuideEnd.y}
          stroke="var(--accent-amber-bright)"
          strokeWidth="1.5"
          strokeDasharray="3 2"
          opacity="0.85"
        />

        {/* Christensen's Phenomenon Wedge */}
        {geo.christensenWedgePath && (
          <g>
            <path
              d={geo.christensenWedgePath}
              fill="rgba(56,189,248,0.22)"
              stroke="var(--stress-tension)"
              strokeWidth="1"
            />
            <text
              x={geo.christensenLabelPos.x}
              y={geo.christensenLabelPos.y + 3}
              fill="var(--stress-tension)"
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              className="tabular"
            >
              {clearanceText}
            </text>
          </g>
        )}

        {/* Pulsing Interference Contact Marker */}
        {geo.hasVisualInterference && (
          <g>
            <circle
              cx={geo.interferencePoint.x}
              cy={geo.interferencePoint.y}
              r="13"
              fill="rgba(239,68,68,0.20)"
              stroke="var(--status-danger)"
              strokeWidth="1.5"
              className="animate-pulse"
            />
            <circle
              cx={geo.interferencePoint.x}
              cy={geo.interferencePoint.y}
              r="4.5"
              fill="var(--status-danger)"
            />
            <g transform={`translate(${geo.interferencePoint.x}, ${geo.interferencePoint.y - 34})`}>
              <rect
                x="-66"
                y="-11"
                width="132"
                height="20"
                rx="10"
                fill="rgba(239,68,68,0.92)"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="600"
                fontFamily="var(--font-sans)"
                letterSpacing="0.02em"
              >
                {term(t.occlusion.stageLabels.interferenceBadge)}
              </text>
            </g>
          </g>
        )}
      </g>

      {/* === Vectors Layer (Interactive): Condylar Pin, Incisal Contact & Chin Drag Handle === */}
      <g
        data-layer="vectors"
        data-no-pan="true"
        onPointerDown={onArchPointerDown}
        onPointerMove={onArchPointerMove}
        onPointerUp={onArchPointerUp}
        onPointerCancel={onArchPointerUp}
        onDoubleClick={(e) => e.stopPropagation()}
        className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
        style={{ touchAction: 'none' }}
      >
        <circle
          cx={geo.condyleLive.x}
          cy={geo.condyleLive.y}
          r="6.5"
          fill="#07080A"
          stroke="var(--accent-amber-bright)"
          strokeWidth="2"
        />
        <circle
          cx={geo.condyleLive.x}
          cy={geo.condyleLive.y}
          r="2.2"
          fill="#F5F5F7"
        />
        <circle
          cx={geo.incisorLive.x}
          cy={geo.incisorLive.y}
          r="3.2"
          fill="var(--accent-amber-bright)"
        />
        <g transform={`translate(${geo.dragHandlePos.x}, ${geo.dragHandlePos.y})`}>
          <circle r="18" fill="transparent" />
          <circle
            r="11"
            fill="rgba(245,158,11,0.14)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.5"
          />
          <circle r="3.5" fill="var(--accent-amber-bright)" />
          <path
            d="M -6.5 0 L -4 -2 M -6.5 0 L -4 2 M 6.5 0 L 4 -2 M 6.5 0 L 4 2"
            fill="none"
            stroke="#F5F5F7"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* === Labels Layer: Non-Overlapping Fixed-Column Hairline Leader Labels === */}
      <g data-layer="labels" className="pointer-events-none">
        <LeaderLine
          spec={geo.leaders.incisalGuidance}
          label={term(t.occlusion.stageLabels.incisalGuidance)}
          valueText={`${input.incisalGuidanceDeg.toFixed(0)}°`}
        />
        <LeaderLine
          spec={geo.leaders.occlusalPlane}
          label={term(t.occlusion.stageLabels.occlusalPlane)}
          valueText={`${input.occlusalPlaneDeg >= 0 ? '+' : ''}${input.occlusalPlaneDeg.toFixed(0)}°`}
        />
        <LeaderLine
          spec={geo.leaders.mandibularArch}
          label={term(t.occlusion.stageLabels.mandibularArch)}
          valueText={`${output.protrusionMm.toFixed(1)} mm`}
          accentColor="var(--accent-amber-bright)"
        />

        <LeaderLine
          spec={geo.leaders.condylarGuidance}
          label={term(t.occlusion.stageLabels.condylarGuidance)}
          valueText={`${input.condylarGuidanceDeg.toFixed(0)}°`}
        />
        <LeaderLine
          spec={geo.leaders.cuspInclination}
          label={term(t.occlusion.stageLabels.cuspInclination)}
          valueText={`${input.cuspInclinationDeg.toFixed(0)}°`}
        />
        <LeaderLine
          spec={geo.leaders.posteriorClearance}
          label={clearanceLabel}
          valueText={clearanceText}
          accentColor={clearanceColor}
        />
        <LeaderLine
          spec={geo.leaders.curveOfSpee}
          label={term(t.occlusion.stageLabels.curveOfSpee)}
          valueText={`${input.curveOfSpeeMm.toFixed(1)} mm`}
        />
      </g>
    </svg>
  );
}
