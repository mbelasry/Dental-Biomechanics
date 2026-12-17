import { useMemo } from 'react';
import { BRACKET_APPLIANCE_DEFAULTS, getBracketToothSpec } from '../../../engine/bracketSolver';
import type { BracketInput, BracketOutput } from '../../../engine/types';
import {
  buildAlignerAppliancePaths,
  buildAlveolarBonePaths,
  buildPdlRibbonSegments,
  buildTadMiniscrewGeometry,
  buildToothPaths,
  getBracketToothGeometrySpec,
  mmPointToSvg,
  mmToPx,
} from '../../../anatomy/toothGeometry';
import { useSimStore } from '../../../store/useSimStore';

interface ToothSVGProps {
  input: BracketInput;
  output: BracketOutput;
  pinnedOutput?: BracketOutput | null;
  toothFdi?: string;
}

export function transformToothPointMm(
  xMm: number,
  yMm: number,
  output: BracketOutput,
): { xMm: number; yMm: number } {
  const rad = (output.previewDisplacementDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const dx = xMm;
  const dy = yMm - output.cResYMm;

  return {
    xMm: dx * cosA - dy * sinA + output.previewTranslationMm,
    yMm: output.cResYMm + dx * sinA + dy * cosA,
  };
}

export function ToothSVG({ input, output, pinnedOutput, toothFdi }: ToothSVGProps) {
  const storeToothFdi = useSimStore((s) => s.selectedToothFdi);
  const solverSpec = getBracketToothSpec(toothFdi ?? storeToothFdi);
  const repFdi = solverSpec.fdi;
  const geomSpec = getBracketToothGeometrySpec(repFdi);

  const applianceMode = output.applianceMode;
  const attachmentEnabled =
    typeof input.attachmentEnabled === 'boolean'
      ? input.attachmentEnabled
      : BRACKET_APPLIANCE_DEFAULTS.attachmentEnabled;
  const tadXMm = input.tadXMm ?? BRACKET_APPLIANCE_DEFAULTS.tadXMm;
  const tadYMm = input.tadYMm ?? BRACKET_APPLIANCE_DEFAULTS.tadYMm;

  const toothPaths = useMemo(() => buildToothPaths(repFdi), [repFdi]);
  const alignerPaths = useMemo(() => buildAlignerAppliancePaths(repFdi), [repFdi]);
  const tadGeom = useMemo(
    () => (applianceMode === 'tad' ? buildTadMiniscrewGeometry(tadXMm, tadYMm, repFdi) : null),
    [applianceMode, tadXMm, tadYMm, repFdi],
  );
  const bonePaths = useMemo(
    () => buildAlveolarBonePaths(output.alveolarCrestYMm, repFdi),
    [output.alveolarCrestYMm, repFdi],
  );
  const pdlSegments = useMemo(
    () => buildPdlRibbonSegments(output.pdlProfile, repFdi),
    [output.pdlProfile, repFdi],
  );

  const cResSvg = mmPointToSvg(0, output.cResYMm, repFdi);
  const healthyCResSvg = mmPointToSvg(0, solverSpec.healthyCResYMm, repFdi);
  const healthyCrestSvg = mmPointToSvg(0, solverSpec.healthyCrestYMm, repFdi);
  const currentCrestSvg = mmPointToSvg(0, output.alveolarCrestYMm, repFdi);
  const txPx = mmToPx(output.previewTranslationMm, repFdi);

  const cRotMaxY = solverSpec.rootLengthMm + 2.5;
  const cRotInRange =
    output.cRotYMm !== null && output.cRotYMm >= -12.0 && output.cRotYMm <= cRotMaxY;
  const cRotSvg =
    output.cRotYMm !== null
      ? mmPointToSvg(0, Math.min(cRotMaxY, Math.max(-12.0, output.cRotYMm)), repFdi)
      : null;

  const showHealthyGhostCrest = input.boneHeightPct < 98;
  const showCResShift = output.cResShiftFromHealthyMm > 0.15;

  const bracketSvg = mmPointToSvg(geomSpec.bracketXMm, geomSpec.bracketYMm, repFdi);
  const displacementTransform = `translate(${txPx.toFixed(2)}, 0) rotate(${output.previewDisplacementDeg.toFixed(2)}, ${cResSvg.x.toFixed(2)}, ${cResSvg.y.toFixed(2)})`;

  const pinnedCResSvg = pinnedOutput ? mmPointToSvg(0, pinnedOutput.cResYMm, repFdi) : null;
  const pinnedTxPx = pinnedOutput ? mmToPx(pinnedOutput.previewTranslationMm, repFdi) : 0;
  const pinnedDisplacementTransform =
    pinnedOutput && pinnedCResSvg
      ? `translate(${pinnedTxPx.toFixed(2)}, 0) rotate(${pinnedOutput.previewDisplacementDeg.toFixed(2)}, ${pinnedCResSvg.x.toFixed(2)}, ${pinnedCResSvg.y.toFixed(2)})`
      : null;

  const crestLineX1 = mmPointToSvg(geomSpec.labialOuterBoneXMm, 0, repFdi).x;
  const crestLineX2 = mmPointToSvg(geomSpec.lingualOuterBoneXMm, 0, repFdi).x;
  const crestDropX = mmPointToSvg(geomSpec.labialOuterBoneXMm + 0.6, 0, repFdi).x;

  return (
    <>
      <defs>
        {/* Subtle trabecular bone pattern */}
        <pattern id="trabecular-mesh" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="3" r="1.1" fill="rgba(7, 8, 10, 0.36)" />
          <circle cx="8.5" cy="4.5" r="0.9" fill="rgba(7, 8, 10, 0.28)" />
          <circle cx="5.5" cy="9.5" r="1.25" fill="rgba(7, 8, 10, 0.34)" />
          <circle cx="10.5" cy="10.5" r="0.75" fill="rgba(245, 245, 247, 0.06)" />
        </pattern>
      </defs>

      {/* Layer 1: Dynamic Alveolar Bone & Healthy Crest Ghost */}
      <g data-layer="bone">
        {showHealthyGhostCrest && (
          <g opacity={0.55}>
            <line
              x1={crestLineX1}
              y1={healthyCrestSvg.y}
              x2={crestLineX2}
              y2={healthyCrestSvg.y}
              stroke="var(--anat-bone-cortical)"
              strokeWidth="0.85"
              strokeDasharray="3 3"
            />
            <line
              x1={crestDropX}
              y1={healthyCrestSvg.y}
              x2={crestDropX}
              y2={currentCrestSvg.y}
              stroke="var(--status-caution)"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          </g>
        )}

        <path
          d={bonePaths.labialTrabecularPath}
          fill="var(--anat-bone-trabecular)"
          fillOpacity="0.48"
        />
        <path d={bonePaths.labialTrabecularPath} fill="url(#trabecular-mesh)" />
        <path
          d={bonePaths.lingualTrabecularPath}
          fill="var(--anat-bone-trabecular)"
          fillOpacity="0.48"
        />
        <path d={bonePaths.lingualTrabecularPath} fill="url(#trabecular-mesh)" />
        <path
          d={bonePaths.periapicalTrabecularPath}
          fill="var(--anat-bone-trabecular)"
          fillOpacity="0.44"
        />
        <path d={bonePaths.periapicalTrabecularPath} fill="url(#trabecular-mesh)" />

        <path
          d={bonePaths.labialCorticalPath}
          fill="var(--anat-bone-cortical)"
          fillOpacity="0.62"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="0.6"
          strokeOpacity="0.7"
        />
        <path
          d={bonePaths.lingualCorticalPath}
          fill="var(--anat-bone-cortical)"
          fillOpacity="0.62"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="0.6"
          strokeOpacity="0.7"
        />
      </g>

      {/* Layer 2 (Vectors): PDL Stress Heatmap Ribbon */}
      <g data-layer="vectors">
        {pdlSegments.map((seg) => {
          const fill = seg.isCompression
            ? 'var(--stress-compression)'
            : 'var(--stress-tension)';
          return (
            <g key={seg.id}>
              <path d={seg.path} fill={fill} fillOpacity={seg.opacity} />
              {seg.tickPoint && (
                <text
                  x={seg.tickPoint.x}
                  y={seg.tickPoint.y + 3}
                  textAnchor="middle"
                  fill={fill}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  {seg.isCompression ? '−' : '+'}
                </text>
              )}
            </g>
          );
        })}
      </g>

      {/* Layer 3: Hard-Tissue Tooth Anatomy (Ghost Rest + Reference A Ghost + Dentin + Enamel + Appliance) */}
      <g data-layer="anatomy">
        <path
          d={toothPaths.fullOutlinePath}
          fill="none"
          stroke="rgba(245, 245, 247, 0.28)"
          strokeWidth="0.9"
          strokeDasharray="3.5 3.5"
        />

        {/* F2 Reference A Displaced Ghost Outline */}
        {pinnedOutput && pinnedDisplacementTransform && (
          <g data-testid="bracket-reference-ghost" transform={pinnedDisplacementTransform}>
            <path
              d={toothPaths.fullOutlinePath}
              fill="rgba(245, 158, 11, 0.06)"
              stroke="var(--accent-amber-bright)"
              strokeOpacity="0.72"
              strokeWidth="1.35"
              strokeDasharray="5 3"
            />
          </g>
        )}

        <g transform={displacementTransform}>
          <path
            d={toothPaths.dentinPath}
            fill="var(--anat-dentin)"
            fillOpacity="0.9"
            stroke="rgba(243, 239, 230, 0.55)"
            strokeWidth="0.85"
          />

          <path
            d={toothPaths.enamelPath}
            fill="var(--anat-enamel)"
            fillOpacity="0.94"
            stroke="rgba(255, 255, 255, 0.72)"
            strokeWidth="0.95"
          />

          {/* Appliance Visuals: Bracket / TAD Hook / Clear Aligner + Attachment */}
          {applianceMode === 'aligner' ? (
            <g data-testid="aligner-appliance">
              {attachmentEnabled && (
                <path
                  data-testid="aligner-attachment"
                  d={alignerPaths.attachmentPath}
                  fill="#E8DFCD"
                  fillOpacity="0.96"
                  stroke="#F5F5F7"
                  strokeWidth="0.85"
                />
              )}
              <path
                data-testid="aligner-shell"
                d={alignerPaths.shellPath}
                fill="rgba(125, 211, 252, 0.22)"
                stroke="rgba(125, 211, 252, 0.88)"
                strokeWidth="1.15"
              />
            </g>
          ) : (
            <g
              data-testid="bracket-appliance"
              transform={`translate(${bracketSvg.x.toFixed(2)}, ${bracketSvg.y.toFixed(2)})`}
            >
              <rect
                x="-7"
                y="-7.5"
                width="10"
                height="15"
                rx="1.5"
                fill="#8D94A2"
                stroke="#E5E7EB"
                strokeWidth="0.9"
              />
              <rect x="-7" y="-2" width="6.5" height="4" fill="#1F242D" />
              <line
                x1="-4"
                y1="-7.5"
                x2="-4"
                y2="7.5"
                stroke="#D1D5DB"
                strokeWidth="0.75"
                strokeOpacity="0.7"
              />
            </g>
          )}
        </g>

        {/* Stationary Cortical TAD Miniscrew (in bone, outside tooth displacement group) */}
        {tadGeom && (
          <g data-testid="tad-miniscrew-svg">
            <path
              d={tadGeom.bodyPath}
              fill="#9CA3AF"
              stroke="#E5E7EB"
              strokeWidth="0.95"
              strokeLinejoin="round"
            />
            {tadGeom.threadPaths.map((tp, idx) => (
              <path
                key={idx}
                d={tp}
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            ))}
            <circle
              cx={tadGeom.headCenterSvg.x}
              cy={tadGeom.headCenterSvg.y}
              r="5.2"
              fill="#6B7280"
              stroke="#F3F4F6"
              strokeWidth="1.1"
            />
            <circle
              cx={tadGeom.headCenterSvg.x}
              cy={tadGeom.headCenterSvg.y}
              r="2.1"
              fill="var(--stage-bg)"
              stroke="#D1D5DB"
              strokeWidth="0.8"
            />
          </g>
        )}
      </g>

      {/* Layer 4: Soft Tissue (Pulp Chamber & Root Canal(s), Sibling Group) */}
      <g data-layer="softTissue">
        <g transform={displacementTransform}>
          <path
            d={toothPaths.pulpPath}
            fill="var(--anat-pulp)"
            fillOpacity="0.72"
            stroke="rgba(201, 106, 99, 0.88)"
            strokeWidth="0.65"
          />
        </g>
      </g>

      {/* Layer 5 (Vectors): Counter-Moment Arc, C_res & C_rot Crosshairs */}
      <g data-layer="vectors">
        {input.counterMomentCNmm > 0 && (
          <g transform={displacementTransform}>
            <g
              transform={`translate(${bracketSvg.x.toFixed(2)}, ${bracketSvg.y.toFixed(2)})`}
              opacity={0.35 + Math.min(0.65, input.counterMomentCNmm / 1500)}
            >
              <path
                d="M -11 -13 A 13 13 0 0 0 -11 13"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.75"
              />
              <polygon points="-11,-13 -6,-15 -8,-9" fill="#38BDF8" />
            </g>
          </g>
        )}

        {showCResShift && (
          <g opacity={0.75}>
            <circle
              cx={healthyCResSvg.x}
              cy={healthyCResSvg.y}
              r="3.2"
              fill="none"
              stroke="var(--stage-ink-muted)"
              strokeWidth="1"
              strokeDasharray="2 1.5"
            />
            <line
              x1={healthyCResSvg.x}
              y1={healthyCResSvg.y + 4}
              x2={cResSvg.x}
              y2={cResSvg.y - 8}
              stroke="var(--accent-amber-bright)"
              strokeWidth="1.1"
              strokeDasharray="2.5 2"
            />
          </g>
        )}

        {/* F2 Reference A C_res Marker */}
        {pinnedCResSvg && (
          <g
            data-testid="bracket-reference-cres"
            transform={`translate(${pinnedCResSvg.x.toFixed(2)}, ${pinnedCResSvg.y.toFixed(2)})`}
            opacity={0.85}
          >
            <circle
              cx="0"
              cy="0"
              r="5"
              fill="rgba(7, 8, 10, 0.5)"
              stroke="var(--accent-amber-bright)"
              strokeWidth="1.2"
              strokeDasharray="2.5 1.5"
            />
            <text
              x="9"
              y="-6"
              fill="var(--accent-amber-bright)"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              A
            </text>
          </g>
        )}

        {/* Center of Resistance (C_res) Crosshair */}
        <g transform={`translate(${cResSvg.x.toFixed(2)}, ${cResSvg.y.toFixed(2)})`}>
          <circle
            cx="0"
            cy="0"
            r="6.5"
            fill="rgba(7, 8, 10, 0.72)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.4"
          />
          <line x1="-9.5" y1="0" x2="9.5" y2="0" stroke="var(--accent-amber-bright)" strokeWidth="1.1" />
          <line x1="0" y1="-9.5" x2="0" y2="9.5" stroke="var(--accent-amber-bright)" strokeWidth="1.1" />
          <circle cx="0" cy="0" r="2" fill="var(--accent-amber-bright)" />
        </g>

        {/* Center of Rotation (C_rot) Crosshair or Clamped Direction Indicator */}
        {output.cRotYMm !== null && cRotSvg && (
          <g transform={`translate(${cRotSvg.x.toFixed(2)}, ${cRotSvg.y.toFixed(2)})`}>
            {cRotInRange ? (
              <>
                <circle
                  cx="0"
                  cy="0"
                  r="5.5"
                  fill="rgba(7, 8, 10, 0.8)"
                  stroke="#38BDF8"
                  strokeWidth="1.35"
                  strokeDasharray="2.5 1.5"
                />
                <line x1="-8" y1="-8" x2="8" y2="8" stroke="#38BDF8" strokeWidth="1" opacity="0.85" />
                <line x1="8" y1="-8" x2="-8" y2="8" stroke="#38BDF8" strokeWidth="1" opacity="0.85" />
                <circle cx="0" cy="0" r="2" fill="#F5F5F7" />
              </>
            ) : (
              <g>
                <rect
                  x="-34"
                  y="-10"
                  width="68"
                  height="20"
                  rx="10"
                  fill="rgba(17, 19, 24, 0.9)"
                  stroke="#38BDF8"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  {output.cRotYMm > 0 ? '↓ C_rot' : '↑ C_rot'}
                </text>
              </g>
            )}
          </g>
        )}
      </g>
    </>
  );
}
