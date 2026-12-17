import { useMemo } from 'react';
import { buildPosseltEnvelope } from '../../../anatomy/tmjGeometry';
import { useT } from '../../../i18n';
import type { DiscState, JawOutput } from '../../../engine/types';

interface PosseltInsetProps {
  output: JawOutput;
  discState: DiscState;
  pinnedOutput?: JawOutput | null;
}

export function PosseltInset({ output, discState, pinnedOutput }: PosseltInsetProps) {
  const { t, term } = useT();
  const envelope = useMemo(() => buildPosseltEnvelope(), []);
  const pt = output.posseltPointMm;

  const beaconColor = output.isLocked
    ? 'var(--status-danger)'
    : output.isClickZone
      ? 'var(--accent-amber-bright)'
      : 'var(--accent-amber-bright)';

  return (
    <div className="w-[136px] sm:w-[176px] rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] px-2.5 py-2 backdrop-blur-[2px]">
      <div className="flex items-center justify-between gap-1 mb-1">
        <span className="text-[10px] font-medium tracking-[0.02em] text-[var(--stage-ink)] truncate">
          {term(t.jaw.stage.posseltTitle)}
        </span>
        <span className="font-mono tabular text-[9.5px] text-[var(--stage-ink-muted)] shrink-0">
          {output.interincisalOpeningMm.toFixed(1)}mm
        </span>
      </div>

      {/* NOTE: Intentionally NO data-stage-svg="true" on this inset SVG */}
      <svg
        viewBox="-15 -6 46 63"
        className="w-full h-[92px] sm:h-[118px] overflow-visible"
        aria-label={term(t.jaw.stage.posseltTitle)}
      >
        {/* Subtle coordinate axes through ICP (0, 0) */}
        <line
          x1="-13"
          y1="0"
          x2="28"
          y2="0"
          stroke="rgba(245,245,247,0.12)"
          strokeWidth="0.45"
        />
        <line
          x1="0"
          y1="-4"
          x2="0"
          y2="54"
          stroke="rgba(245,245,247,0.12)"
          strokeWidth="0.45"
        />

        {/* Physiological Posselt Border Envelope */}
        <path
          d={envelope.envelopePath}
          fill="rgba(245,245,247,0.05)"
          stroke="rgba(245,245,247,0.45)"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />

        {/* Pure Hinge Phase (0–12 deg) highlight */}
        <path
          d={envelope.hingePath}
          fill="none"
          stroke="var(--anat-disc-healthy)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* DDwR Click deflection blip */}
        {discState === 'ddwr' && (
          <path
            d={envelope.ddwrClickBlipPath}
            fill="none"
            stroke="var(--status-caution)"
            strokeWidth="1.15"
            strokeDasharray="1.2 1"
          />
        )}

        {/* Key Posselt Landmarks */}
        <circle cx={envelope.landmarks.icp.x} cy={envelope.landmarks.icp.y} r="1.1" fill="var(--stage-ink)" />
        <circle cx={envelope.landmarks.hingeEnd.x} cy={envelope.landmarks.hingeEnd.y} r="0.9" fill="var(--anat-disc-healthy)" />
        <circle cx={envelope.landmarks.maxOpen.x} cy={envelope.landmarks.maxOpen.y} r="0.9" fill="var(--stage-ink-muted)" />
        <circle cx={envelope.landmarks.maxProtrusion.x} cy={envelope.landmarks.maxProtrusion.y} r="0.9" fill="var(--stage-ink-muted)" />

        <text
          x={envelope.landmarks.icp.x - 1.5}
          y={envelope.landmarks.icp.y - 2}
          textAnchor="end"
          fill="var(--stage-ink-muted)"
          fontSize="3.3"
          fontFamily="var(--font-mono)"
        >
          {t.jaw.stage.posseltLegend.icp}
        </text>
        <text
          x={envelope.landmarks.cr.x + 2}
          y={envelope.landmarks.cr.y + 1.2}
          textAnchor="start"
          fill="var(--stage-ink-muted)"
          fontSize="3.1"
          fontFamily="var(--font-mono)"
        >
          {t.jaw.stage.posseltLegend.cr}
        </text>
        <text
          x={envelope.landmarks.hingeEnd.x + 2.2}
          y={envelope.landmarks.hingeEnd.y + 0.8}
          textAnchor="start"
          fill="var(--anat-disc-healthy)"
          fontSize="3.2"
          fontFamily="var(--font-mono)"
        >
          {t.jaw.stage.posseltLegend.hingeEnd}
        </text>
        <text
          x={envelope.landmarks.maxOpen.x + 1.5}
          y={envelope.landmarks.maxOpen.y + 4.2}
          textAnchor="middle"
          fill="var(--stage-ink-muted)"
          fontSize="3.2"
          fontFamily="var(--font-mono)"
        >
          {t.jaw.stage.posseltLegend.maxOpen}
        </text>
        <text
          x={envelope.landmarks.maxProtrusion.x - 1.5}
          y={envelope.landmarks.maxProtrusion.y - 1.5}
          textAnchor="end"
          fill="var(--stage-ink-muted)"
          fontSize="3.2"
          fontFamily="var(--font-mono)"
        >
          {t.jaw.stage.posseltLegend.maxProtrusion}
        </text>

        {/* Reference A Ghost Marker */}
        {pinnedOutput && (
          <g data-testid="posselt-pinned-ghost" className="pointer-events-none">
            <line
              x1={pinnedOutput.posseltPointMm.x}
              y1={pinnedOutput.posseltPointMm.y}
              x2={pt.x}
              y2={pt.y}
              stroke="var(--stress-tension)"
              strokeWidth="0.65"
              strokeDasharray="1.1 0.9"
              strokeOpacity="0.7"
            />
            <circle
              cx={pinnedOutput.posseltPointMm.x}
              cy={pinnedOutput.posseltPointMm.y}
              r="2.0"
              fill="rgba(56,189,248,0.16)"
              stroke="var(--stress-tension)"
              strokeWidth="0.65"
              strokeDasharray="1.1 0.7"
            />
          </g>
        )}

        {/* Live Illuminated Amber Beacon */}
        <circle
          cx={pt.x}
          cy={pt.y}
          r="3.2"
          fill={beaconColor}
          fillOpacity="0.24"
        />
        <circle
          cx={pt.x}
          cy={pt.y}
          r="1.65"
          fill={beaconColor}
          stroke="#07080A"
          strokeWidth="0.45"
        />
      </svg>
    </div>
  );
}
