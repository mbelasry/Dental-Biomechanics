import type { PointerEvent, RefObject } from 'react';
import {
  buildArticulatorLateralGeometry,
  OCCLUSION_LATERAL_VIEWBOX,
} from '../../../anatomy/articulatorLateralGeometry';
import type { LeaderSpec } from '../../../anatomy/articulatorGeometry';
import type {
  OcclusionLateralInput,
  OcclusionLateralOutput,
} from '../../../engine/types';
import { useT } from '../../../i18n';

interface ArticulatorLateralSVGProps {
  svgRef: RefObject<SVGSVGElement | null>;
  input: OcclusionLateralInput;
  output: OcclusionLateralOutput;
  pinnedInput?: OcclusionLateralInput | null;
  pinnedOutput?: OcclusionLateralOutput | null;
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
        stroke={accentColor ?? 'var(--stage-leader)'}
        strokeWidth="0.75"
        strokeOpacity={accentColor ? 0.8 : 1}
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

export function ArticulatorLateralSVG({
  svgRef,
  input,
  output,
  pinnedInput,
  pinnedOutput,
  isDragging,
  onArchPointerDown,
  onArchPointerMove,
  onArchPointerUp,
}: ArticulatorLateralSVGProps) {
  const { t, term } = useT();
  const geo = buildArticulatorLateralGeometry(input, output);
  const pinnedGeo =
    pinnedInput && pinnedOutput
      ? buildArticulatorLateralGeometry(pinnedInput, pinnedOutput)
      : null;

  const workingClearanceText = `${output.workingMolarClearanceMm >= 0 ? '+' : ''}${output.workingMolarClearanceMm.toFixed(2)} mm`;
  const balancingClearanceText = `${output.nonWorkingClearanceMm >= 0 ? '+' : ''}${output.nonWorkingClearanceMm.toFixed(2)} mm`;

  const workingAccent = output.hasWorkingInterference
    ? 'var(--stress-compression)'
    : output.workingMolarClearanceMm > 0.05
      ? 'var(--stress-tension)'
      : 'var(--status-optimal)';

  const balancingAccent = output.hasBalancingInterference
    ? 'var(--stress-compression)'
    : output.nonWorkingClearanceMm > 0.05
      ? 'var(--stress-tension)'
      : 'var(--status-optimal)';

  return (
    <svg
      ref={svgRef}
      data-stage-svg="true"
      data-testid="articulator-lateral-svg"
      viewBox={OCCLUSION_LATERAL_VIEWBOX}
      className="w-full h-full max-w-full max-h-full"
      aria-label={term(t.occlusion.badgeFrontal)}
    >
      <defs>
        <pattern
          id="occ-lat-trabecular"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(20)"
        >
          <circle cx="2" cy="2" r="0.7" fill="rgba(190,181,164,0.18)" />
          <circle cx="7" cy="6" r="0.6" fill="rgba(190,181,164,0.12)" />
        </pattern>
      </defs>

      {/* === Reference A Ghost Overlay (F2 Pinned Comparison) === */}
      {pinnedGeo && (
        <g data-testid="occlusion-lateral-pin-ghost" className="pointer-events-none" opacity="0.58">
          <path
            d={pinnedGeo.mandibleOutlinePath}
            fill="rgba(245,158,11,0.05)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.15"
            strokeDasharray="4 3"
          />
          {pinnedGeo.lowerAnteriorPaths.map((d, idx) => (
            <path
              key={`pin-lat-ant-${idx}`}
              d={d}
              fill="rgba(245,158,11,0.05)"
              stroke="var(--accent-amber-bright)"
              strokeWidth="0.95"
              strokeDasharray="3 2.5"
            />
          ))}
          <path
            d={pinnedGeo.lowerWorkingCaninePath}
            fill="rgba(245,158,11,0.06)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          <path
            d={pinnedGeo.lowerWorkingMolarPath}
            fill="rgba(245,158,11,0.06)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          <path
            d={pinnedGeo.lowerBalancingMolarPath}
            fill="rgba(245,158,11,0.06)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />
          <circle
            cx={pinnedGeo.workingCondyleLive.x}
            cy={pinnedGeo.workingCondyleLive.y}
            r="4.5"
            fill="none"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <circle
            cx={pinnedGeo.balancingCondyleLive.x}
            cy={pinnedGeo.balancingCondyleLive.y}
            r="4.5"
            fill="none"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        </g>
      )}

      {/* === Bone Layer: Maxillary Base, Glenoid Fossae & Interactive Mandible === */}
      <g data-layer="bone" className="pointer-events-none">
        <path
          d={geo.maxillaOutlinePath}
          fill="url(#occ-lat-trabecular)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1"
          opacity="0.82"
        />
        <path
          d={geo.workingFossaPath}
          fill="rgba(17,19,24,0.65)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1.25"
        />
        <path
          d={geo.balancingFossaPath}
          fill="rgba(17,19,24,0.65)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1.25"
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

      {/* === Anatomy Layer: Frontal Maxillary & Mandibular Dentition === */}
      <g data-layer="anatomy" className="pointer-events-none">
        {/* Facial midline datum */}
        <line
          x1={geo.midlineX}
          y1="72"
          x2={geo.midlineX}
          y2="375"
          stroke="rgba(245,245,247,0.14)"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />

        {/* Upper Anterior Teeth (12, 11, 21, 22, 23) */}
        {geo.upperAnteriorPaths.map((d, idx) => (
          <path
            key={`lat-up-ant-${idx}`}
            d={d}
            fill="rgba(243,239,230,0.19)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        ))}
        {/* Upper Working Canine (13) */}
        <path
          d={geo.upperWorkingCaninePath}
          fill="rgba(243,239,230,0.25)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Upper Working Molar (16) & Balancing Molar (26) */}
        <path
          d={geo.upperWorkingMolarPath}
          fill="rgba(243,239,230,0.20)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d={geo.upperBalancingMolarPath}
          fill="rgba(243,239,230,0.20)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Interactive Lower Dentition */}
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
        {geo.lowerAnteriorPaths.map((d, idx) => (
          <path
            key={`lat-lo-ant-${idx}`}
            d={d}
            fill="rgba(243,239,230,0.19)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        ))}
        <path
          d={geo.lowerWorkingCaninePath}
          fill="rgba(243,239,230,0.25)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d={geo.lowerWorkingMolarPath}
          fill="rgba(243,239,230,0.20)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d={geo.lowerBalancingMolarPath}
          fill="rgba(243,239,230,0.20)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>

      {/* === Vectors Layer: Occlusal Plane, Canine Ramp, Bennett Angle, Clearances & Interference === */}
      <g data-layer="vectors" className="pointer-events-none">
        {/* Horizontal occlusal plane reference */}
        <line
          x1={geo.occlusalPlaneStart.x}
          y1={geo.occlusalPlaneStart.y}
          x2={geo.occlusalPlaneEnd.x}
          y2={geo.occlusalPlaneEnd.y}
          stroke="rgba(245,245,247,0.28)"
          strokeWidth="0.9"
          strokeDasharray="5 4"
        />

        {/* Working Canine Guidance Ramp */}
        <line
          x1={geo.canineGuidanceRampStart.x}
          y1={geo.canineGuidanceRampStart.y}
          x2={geo.canineGuidanceRampEnd.x}
          y2={geo.canineGuidanceRampEnd.y}
          stroke="var(--accent-amber-bright)"
          strokeWidth="1.85"
          strokeDasharray="3 2"
          strokeLinecap="round"
        />

        {/* Bennett Angle Reference, Vector & Arc on Mediotrusive Condyle */}
        <line
          x1={geo.bennettSagittalRefStart.x}
          y1={geo.bennettSagittalRefStart.y}
          x2={geo.bennettSagittalRefEnd.x}
          y2={geo.bennettSagittalRefEnd.y}
          stroke="rgba(245,245,247,0.34)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1={geo.bennettVectorStart.x}
          y1={geo.bennettVectorStart.y}
          x2={geo.bennettVectorEnd.x}
          y2={geo.bennettVectorEnd.y}
          stroke="var(--accent-amber-bright)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d={geo.bennettAngleArcPath}
          fill="none"
          stroke="var(--accent-amber-bright)"
          strokeWidth="1.25"
        />
        <text
          x={geo.bennettLabelPos.x - 4}
          y={geo.bennettLabelPos.y + 4}
          textAnchor="end"
          fill="var(--accent-amber-bright)"
          fontSize="10.5"
          fontFamily="var(--font-mono)"
          fontWeight="600"
          className="tabular"
        >
          {`β ${input.bennettAngleDeg.toFixed(0)}°`}
        </text>

        {/* Working Molar Clearance Wedge */}
        {geo.workingClearanceWedgePath && (
          <g>
            <path
              d={geo.workingClearanceWedgePath}
              fill="rgba(56,189,248,0.22)"
              stroke="var(--stress-tension)"
              strokeWidth="1"
            />
            <text
              x={geo.workingClearanceLabelPos.x}
              y={geo.workingClearanceLabelPos.y + 3}
              textAnchor="middle"
              fill="var(--stress-tension)"
              fontSize="10"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              className="tabular"
            >
              {workingClearanceText}
            </text>
          </g>
        )}

        {/* Balancing Molar Clearance Wedge */}
        {geo.nonWorkingClearanceWedgePath && (
          <g>
            <path
              d={geo.nonWorkingClearanceWedgePath}
              fill="rgba(56,189,248,0.22)"
              stroke="var(--stress-tension)"
              strokeWidth="1"
            />
            <text
              x={geo.nonWorkingClearanceLabelPos.x}
              y={geo.nonWorkingClearanceLabelPos.y + 3}
              textAnchor="middle"
              fill="var(--stress-tension)"
              fontSize="10"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              className="tabular"
            >
              {balancingClearanceText}
            </text>
          </g>
        )}

        {/* Coral Balancing Interference Alert Marker & Pill Badge */}
        {geo.hasBalancingCollision && (
          <g data-testid="balancing-interference-badge">
            <circle
              cx={geo.balancingCollisionPoint.x}
              cy={geo.balancingCollisionPoint.y}
              r="14"
              fill="rgba(232,93,74,0.22)"
              stroke="var(--stress-compression)"
              strokeWidth="1.5"
              className="animate-pulse"
            />
            <circle
              cx={geo.balancingCollisionPoint.x}
              cy={geo.balancingCollisionPoint.y}
              r="4.5"
              fill="var(--stress-compression)"
            />
            <g
              transform={`translate(${geo.balancingCollisionPoint.x}, ${geo.balancingCollisionPoint.y - 36})`}
            >
              <rect
                x="-88"
                y="-11"
                width="176"
                height="22"
                rx="11"
                fill="rgba(232,93,74,0.94)"
                stroke="#FCA5A5"
                strokeWidth="0.75"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
                letterSpacing="0.015em"
              >
                {`${term(t.occlusion.stageLabels.balancingInterferenceBadge)} · -${output.balancingCollisionDepthMm.toFixed(2)} mm`}
              </text>
            </g>
          </g>
        )}

        {/* Working Interference Alert Marker */}
        {geo.hasWorkingCollision && (
          <g data-testid="working-interference-badge">
            <circle
              cx={geo.workingCollisionPoint.x}
              cy={geo.workingCollisionPoint.y}
              r="13"
              fill="rgba(232,93,74,0.20)"
              stroke="var(--stress-compression)"
              strokeWidth="1.5"
              className="animate-pulse"
            />
            <circle
              cx={geo.workingCollisionPoint.x}
              cy={geo.workingCollisionPoint.y}
              r="4.5"
              fill="var(--stress-compression)"
            />
            <g
              transform={`translate(${geo.workingCollisionPoint.x}, ${geo.workingCollisionPoint.y - 34})`}
            >
              <rect
                x="-78"
                y="-11"
                width="156"
                height="20"
                rx="10"
                fill="rgba(232,93,74,0.92)"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
                letterSpacing="0.015em"
              >
                {term(t.occlusion.stageLabels.workingInterferenceBadge)}
              </text>
            </g>
          </g>
        )}
      </g>

      {/* === Interactive Vectors Layer: Condylar Pins, Canine Tip & Lateral Chin Drag Handle === */}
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
        {/* Working Condyle Pin */}
        <circle
          cx={geo.workingCondyleLive.x}
          cy={geo.workingCondyleLive.y}
          r="6"
          fill="#07080A"
          stroke="var(--accent-amber-bright)"
          strokeWidth="2"
        />
        <circle
          cx={geo.workingCondyleLive.x}
          cy={geo.workingCondyleLive.y}
          r="2"
          fill="#F5F5F7"
        />

        {/* Balancing Condyle Pin */}
        <circle
          cx={geo.balancingCondyleLive.x}
          cy={geo.balancingCondyleLive.y}
          r="6"
          fill="#07080A"
          stroke="var(--accent-amber-bright)"
          strokeWidth="2"
        />
        <circle
          cx={geo.balancingCondyleLive.x}
          cy={geo.balancingCondyleLive.y}
          r="2"
          fill="#F5F5F7"
        />

        {/* Working Canine Tip Marker */}
        <circle
          cx={geo.workingCanineTipLive.x}
          cy={geo.workingCanineTipLive.y}
          r="3"
          fill={output.workingCanineGapMm > 0.05 ? 'var(--stress-compression)' : 'var(--accent-amber-bright)'}
        />

        {/* Interactive Chin Lateral Drag Handle (0–5 mm) */}
        <g
          data-testid="lateral-drag-handle"
          transform={`translate(${geo.dragHandlePos.x}, ${geo.dragHandlePos.y})`}
        >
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

      {/* === Labels Layer: Side Tags + Non-Overlapping Fixed-Column Hairline Leaders === */}
      <g data-layer="labels" className="pointer-events-none">
        <text
          x={geo.workingCondyleRest.x}
          y="82"
          textAnchor="middle"
          fill="var(--stage-ink-muted)"
          fontSize="10"
          fontWeight="600"
          fontFamily="var(--font-mono)"
          letterSpacing="0.06em"
        >
          {term(t.occlusion.stageLabels.workingSideTag).toUpperCase()}
        </text>
        <text
          x={geo.balancingCondyleRest.x}
          y="82"
          textAnchor="middle"
          fill="var(--stage-ink-muted)"
          fontSize="10"
          fontWeight="600"
          fontFamily="var(--font-mono)"
          letterSpacing="0.06em"
        >
          {term(t.occlusion.stageLabels.balancingSideTag).toUpperCase()}
        </text>

        {/* Left Column Leaders */}
        <LeaderLine
          spec={geo.leaders.workingCondyle}
          label={term(t.occlusion.stageLabels.workingCondyle)}
          valueText={`${output.laterotrusiveCondyleOffsetMm.x.toFixed(2)} mm`}
        />
        <LeaderLine
          spec={geo.leaders.canineGuidance}
          label={term(t.occlusion.stageLabels.canineGuidanceLeader)}
          valueText={`${input.canineGuidanceSlopeDeg.toFixed(0)}°`}
        />
        <LeaderLine
          spec={geo.leaders.workingClearance}
          label={term(t.occlusion.stageLabels.workingClearanceLeader)}
          valueText={workingClearanceText}
          accentColor={workingAccent}
        />
        <LeaderLine
          spec={geo.leaders.mandibularShift}
          label={term(t.occlusion.stageLabels.mandibularShiftLeader)}
          valueText={`${output.lateralExcursionMm.toFixed(1)} mm`}
          accentColor="var(--accent-amber-bright)"
        />

        {/* Right Column Leaders */}
        <LeaderLine
          spec={geo.leaders.balancingCondyle}
          label={term(t.occlusion.stageLabels.balancingCondyle)}
          valueText={`↓ ${output.mediotrusiveCondyleOffsetMm.y.toFixed(1)} mm`}
        />
        <LeaderLine
          spec={geo.leaders.bennettAngle}
          label={term(t.occlusion.stageLabels.bennettAngleLeader)}
          valueText={`${input.bennettAngleDeg.toFixed(0)}°`}
          accentColor="var(--accent-amber-bright)"
        />
        <LeaderLine
          spec={geo.leaders.balancingClearance}
          label={term(t.occlusion.stageLabels.balancingClearanceLeader)}
          valueText={balancingClearanceText}
          accentColor={balancingAccent}
        />
        <LeaderLine
          spec={geo.leaders.cuspInclination}
          label={term(t.occlusion.stageLabels.cuspInclination)}
          valueText={`${input.cuspInclinationDeg.toFixed(0)}°`}
        />
      </g>
    </svg>
  );
}
