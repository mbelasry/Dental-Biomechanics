import type { RefObject } from 'react';
import type { BracketInput, BracketOutput } from '../../../engine/types';
import {
  BRACKET_STAGE_VIEWBOX,
  TOOTH_ANATOMY,
  buildElbowLeaderPoints,
  getRootLabialXMm,
  getRootLingualXMm,
  mmPointToSvg,
} from '../../../anatomy/toothGeometry';
import { BRACKET_PRESETS } from '../../../store/presets.bracket';
import { useT } from '../../../i18n';
import { Stage } from '../../shell/Stage';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { ToothSVG, transformToothPointMm } from './ToothSVG';
import { ForceVectorHandle } from './ForceVectorHandle';

interface BracketStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  input: BracketInput;
  output: BracketOutput;
  activePresetId: string | null;
  onUpdate: (patch: Partial<BracketInput>) => void;
  onSelectPreset: (id: string, presetInput: BracketInput) => void;
  onReset: () => void;
}

interface LeaderSpec {
  id: string;
  side: 'left' | 'right';
  landmark: { x: number; y: number };
  shelfY: number;
  label: string;
  accent?: string;
}

export function BracketStage({
  stageRef,
  input,
  output,
  activePresetId,
  onUpdate,
  onSelectPreset,
  onReset,
}: BracketStageProps) {
  const { t, term, locale, terminology } = useT();

  const presetItems = BRACKET_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const leftShelfX = 164;
  const rightShelfX = 626;

  const bracketDisplaced = transformToothPointMm(
    TOOTH_ANATOMY.bracketXMm,
    TOOTH_ANATOMY.bracketYMm,
    output,
  );
  const hookDisplaced = transformToothPointMm(
    TOOTH_ANATOMY.bracketXMm,
    TOOTH_ANATOMY.bracketYMm + input.powerArmMm,
    output,
  );
  const enamelDisplaced = transformToothPointMm(-2.6, -7.6, output);
  const dentinDisplaced = transformToothPointMm(1.3, -4.4, output);
  const pulpDisplaced = transformToothPointMm(0.1, -2.5, output);

  const pdlMidY = (output.alveolarCrestYMm + TOOTH_ANATOMY.rootLengthMm) * 0.5;
  const boneSampleY = Math.min(14.4, output.alveolarCrestYMm + 2.3);

  const cRotClampedY =
    output.cRotYMm !== null
      ? Math.min(15.8, Math.max(-12.0, output.cRotYMm))
      : output.cResYMm;

  const leaders: LeaderSpec[] = [
    // Left column (>= 40px vertical spacing)
    {
      id: 'enamel',
      side: 'left',
      landmark: mmPointToSvg(enamelDisplaced.xMm, enamelDisplaced.yMm),
      shelfY: 114,
      label: term(t.bracket.leaders.enamel),
    },
    {
      id: 'bracket',
      side: 'left',
      landmark: mmPointToSvg(bracketDisplaced.xMm, bracketDisplaced.yMm),
      shelfY: 154,
      label: term(t.bracket.leaders.bracketSlot),
    },
    {
      id: 'powerArm',
      side: 'left',
      landmark: mmPointToSvg(hookDisplaced.xMm, hookDisplaced.yMm),
      shelfY: 198,
      label: term(t.bracket.leaders.powerArm),
    },
    {
      id: 'bone',
      side: 'left',
      landmark: mmPointToSvg(-5.8, boneSampleY),
      shelfY: 276,
      label: term(t.bracket.leaders.alveolarBone),
    },
    {
      id: 'pdl',
      side: 'left',
      landmark: mmPointToSvg(getRootLabialXMm(pdlMidY) - 0.35, pdlMidY),
      shelfY: 336,
      label: term(t.bracket.leaders.pdl),
    },
    // Right column (>= 54px vertical spacing)
    {
      id: 'dentin',
      side: 'right',
      landmark: mmPointToSvg(dentinDisplaced.xMm, dentinDisplaced.yMm),
      shelfY: 124,
      label: term(t.bracket.leaders.dentin),
    },
    {
      id: 'pulp',
      side: 'right',
      landmark: mmPointToSvg(pulpDisplaced.xMm, pulpDisplaced.yMm),
      shelfY: 178,
      label: term(t.bracket.leaders.pulp),
    },
    {
      id: 'crest',
      side: 'right',
      landmark: mmPointToSvg(
        getRootLingualXMm(output.alveolarCrestYMm) + 1.0,
        output.alveolarCrestYMm,
      ),
      shelfY: 248,
      label: term(t.bracket.leaders.alveolarCrest),
    },
    {
      id: 'cRes',
      side: 'right',
      landmark: mmPointToSvg(0, output.cResYMm),
      shelfY: 314,
      label: term(t.bracket.leaders.cRes),
      accent: 'var(--accent-amber-bright)',
    },
  ];

  if (output.cRotYMm !== null) {
    leaders.push({
      id: 'cRot',
      side: 'right',
      landmark: mmPointToSvg(0, cRotClampedY),
      shelfY: 376,
      label: term(t.bracket.leaders.cRot),
      accent: '#38BDF8',
    });
  }

  const cRotBadgeText = (() => {
    if (output.cRotYMm === null) {
      return `${term(t.bracket.stage.cRotLabel)}: ${term(t.bracket.stage.cRotInfinity)}`;
    }
    const valStr = `${output.cRotYMm >= 0 ? '+' : ''}${output.cRotYMm.toFixed(1)} mm`;
    if (output.cRotYMm > 15.8) {
      return `${term(t.bracket.stage.cRotLabel)}: ${valStr} (${term(t.bracket.stage.cRotBeyondApex)})`;
    }
    if (output.cRotYMm < -12.0) {
      return `${term(t.bracket.stage.cRotLabel)}: ${valStr} (${term(t.bracket.stage.cRotAboveCrown)})`;
    }
    return `${term(t.bracket.stage.cRotLabel)}: ${valStr}`;
  })();

  const cejLeft = mmPointToSvg(-4.8, 0);
  const cejRight = mmPointToSvg(4.8, 0);
  const axisTop = mmPointToSvg(0, -12.2);
  const axisBottom = mmPointToSvg(0, 15.6);

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.bracket.title)}
      badge={term(t.bracket.badge)}
      presets={
        <ScenarioBar
          presets={presetItems}
          activeId={activePresetId}
          onSelect={(id) => {
            const found = BRACKET_PRESETS.find((p) => p.id === id);
            if (found) onSelectPreset(found.id, found.input);
          }}
          onReset={onReset}
        />
      }
      bottomLeft={
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono text-[var(--stage-ink-muted)]">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)]">
            <span className="inline-block w-[36px] h-[1.5px] bg-[var(--stage-ink)]" />
            <span className="text-[var(--stage-ink)]">{t.shell.stage.scaleLabel}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)]">
            <span className="inline-flex items-center gap-1 text-[var(--stress-compression)]">
              {term(t.bracket.stage.compressionLegend)}
            </span>
            <span className="text-[var(--stage-border)]">|</span>
            <span className="inline-flex items-center gap-1 text-[var(--stress-tension)]">
              {term(t.bracket.stage.tensionLegend)}
            </span>
          </div>
        </div>
      }
      bottomRight={
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.86)] font-mono tabular text-[11px] text-[var(--stage-ink)]">
            {cRotBadgeText}
          </div>
        </div>
      }
    >
      <svg
        data-stage-svg="true"
        viewBox={`0 0 ${BRACKET_STAGE_VIEWBOX.width} ${BRACKET_STAGE_VIEWBOX.height}`}
        className="w-full h-full max-w-full max-h-full"
        aria-label={term(t.bracket.title)}
      >
        {/* Subtle sagittal long-axis & CEJ datum */}
        <line
          x1={axisTop.x}
          y1={axisTop.y}
          x2={axisBottom.x}
          y2={axisBottom.y}
          stroke="rgba(245, 245, 247, 0.14)"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />
        <line
          x1={cejLeft.x}
          y1={cejLeft.y}
          x2={cejRight.x}
          y2={cejRight.y}
          stroke="rgba(245, 245, 247, 0.18)"
          strokeWidth="0.75"
          strokeDasharray="3 3"
        />
        <text
          x={cejRight.x + 5}
          y={cejRight.y + 3}
          fill="rgba(155, 161, 174, 0.65)"
          fontSize="9"
          fontFamily="var(--font-mono)"
        >
          CEJ
        </text>

        {/* Core Tooth, Bone, PDL Heatmap, C_res, C_rot */}
        <ToothSVG input={input} output={output} />

        {/* Interactive Force Vector & Power-Arm Hook */}
        <ForceVectorHandle
          input={input}
          output={output}
          dragForceAria={term(t.bracket.stage.dragForceAria)}
          dragHookAria={term(t.bracket.stage.dragHookAria)}
          onUpdate={onUpdate}
        />

        {/* Non-overlapping 45° elbow leader lines aligned to left/right columns */}
        <g pointerEvents="none">
          {leaders.map((leader) => {
            const shelfX = leader.side === 'left' ? leftShelfX : rightShelfX;
            const shelfPt = { x: shelfX, y: leader.shelfY };
            const points = buildElbowLeaderPoints(leader.landmark, shelfPt);
            const textX = leader.side === 'left' ? shelfX - 6 : shelfX + 6;
            const anchor = leader.side === 'left' ? 'end' : 'start';

            return (
              <g key={leader.id}>
                <polyline
                  points={points}
                  fill="none"
                  stroke={leader.accent ?? 'var(--stage-leader)'}
                  strokeWidth="0.75"
                  strokeOpacity={leader.accent ? 0.78 : 1}
                />
                <circle
                  cx={leader.landmark.x}
                  cy={leader.landmark.y}
                  r="2.5"
                  fill={leader.accent ?? '#F5F5F7'}
                />
                <text
                  x={textX}
                  y={leader.shelfY + 3.5}
                  textAnchor={anchor}
                  fill="#F5F5F7"
                  fontSize="11"
                  fontWeight="500"
                  letterSpacing="0.01em"
                  fontFamily="var(--font-sans)"
                  fontStyle={terminology === 'academic' ? 'italic' : 'normal'}
                >
                  {leader.label}
                </text>
              </g>
            );
          })}

          {/* When in bodily translation, show C_rot -> ∞ cleanly in the right column */}
          {output.cRotYMm === null && (
            <g>
              <line
                x1={rightShelfX - 24}
                y1={376}
                x2={rightShelfX}
                y2={376}
                stroke="#38BDF8"
                strokeWidth="0.75"
                strokeDasharray="2 2"
              />
              <circle cx={rightShelfX - 24} cy={376} r="2.5" fill="#38BDF8" />
              <text
                x={rightShelfX + 6}
                y={379.5}
                textAnchor="start"
                fill="#38BDF8"
                fontSize="11"
                fontWeight="500"
                fontFamily="var(--font-sans)"
              >
                {`${term(t.bracket.leaders.cRot)} → ∞`}
              </text>
            </g>
          )}
        </g>
      </svg>
    </Stage>
  );
}
