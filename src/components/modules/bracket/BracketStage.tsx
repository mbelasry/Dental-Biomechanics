import { Suspense, lazy, useMemo, type RefObject } from 'react';
import { getBracketToothSpec, solveBracket } from '../../../engine/bracketSolver';
import type { BracketInput, BracketOutput } from '../../../engine/types';
import { formatToothBadge, getToothByFdi } from '../../../anatomy/dentalNomenclature';
import {
  BRACKET_STAGE_VIEWBOX,
  buildElbowLeaderPoints,
  getBracketToothGeometrySpec,
  getBracketViewTransform,
  getRootLabialXMm,
  getRootLingualXMm,
  mmPointToSvg,
} from '../../../anatomy/toothGeometry';
import { BRACKET_PRESETS } from '../../../store/presets.bracket';
import { useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import { Stage, type StageBookmark } from '../../shell/Stage';
import { PinReferenceButton, type PinReferenceDelta } from '../../stage/PinReferenceButton';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { ToothSVG, transformToothPointMm } from './ToothSVG';
import { ForceVectorHandle } from './ForceVectorHandle';

const Bracket3DStage = lazy(() => import('../../three/Bracket3DStage'));

interface BracketStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  input: BracketInput;
  output: BracketOutput;
  toothFdi?: string;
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
  toothFdi,
  activePresetId,
  onUpdate,
  onSelectPreset,
  onReset,
}: BracketStageProps) {
  const { t, term, locale, terminology } = useT();
  const storeToothFdi = useSimStore((s) => s.selectedToothFdi);
  const nomenclature = useSimStore((s) => s.nomenclature);
  const pinnedBracket = useSimStore((s) => s.pinnedBracket);
  const pinModuleRef = useSimStore((s) => s.pinModuleRef);
  const clearModuleRef = useSimStore((s) => s.clearModuleRef);
  const setWebglFallback = useSimStore((s) => s.setWebglFallback);

  const solverSpec = getBracketToothSpec(toothFdi ?? storeToothFdi);
  const repFdi = solverSpec.fdi;
  const geomSpec = getBracketToothGeometrySpec(repFdi);
  const viewTransform = getBracketViewTransform(repFdi);

  const pinnedOutput = useMemo(
    () => (pinnedBracket ? solveBracket(pinnedBracket, repFdi) : null),
    [pinnedBracket, repFdi],
  );

  const pinDeltas: PinReferenceDelta[] | undefined = pinnedOutput
    ? (() => {
        const dCRes = output.cResYMm - pinnedOutput.cResYMm;
        const dMF = output.effectiveMFRatioMm - pinnedOutput.effectiveMFRatioMm;
        const dStress = Math.round(
          output.peakCompressiveStress - pinnedOutput.peakCompressiveStress,
        );
        return [
          {
            label: term(t.bracket.stage.deltaCRes),
            value: `${dCRes >= 0 ? '+' : ''}${dCRes.toFixed(2)} mm`,
            status: Math.abs(dCRes) < 0.05 ? 'neutral' : dCRes > 0.5 ? 'danger' : 'optimal',
          },
          {
            label: term(t.bracket.stage.deltaMF),
            value: `${dMF >= 0 ? '+' : ''}${dMF.toFixed(1)} mm`,
            status: output.movementType === 'bodily_translation' ? 'optimal' : 'neutral',
          },
          {
            label: term(t.bracket.stage.deltaPdl),
            value: `${dStress >= 0 ? '+' : ''}${dStress} cN/cm²`,
            status: dStress > 10 ? 'danger' : dStress < -10 ? 'optimal' : 'neutral',
          },
        ];
      })()
    : undefined;

  const presetItems = BRACKET_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const leftShelfX = 164;
  const rightShelfX = 626;

  const bracketDisplaced = transformToothPointMm(
    geomSpec.bracketXMm,
    geomSpec.bracketYMm,
    output,
  );
  const hookDisplaced = transformToothPointMm(
    geomSpec.bracketXMm,
    geomSpec.bracketYMm + input.powerArmMm,
    output,
  );
  const enamelDisplaced = transformToothPointMm(
    geomSpec.enamelLandmarkMm.xMm,
    geomSpec.enamelLandmarkMm.yMm,
    output,
  );
  const dentinDisplaced = transformToothPointMm(
    geomSpec.dentinLandmarkMm.xMm,
    geomSpec.dentinLandmarkMm.yMm,
    output,
  );
  const pulpDisplaced = transformToothPointMm(
    geomSpec.pulpLandmarkMm.xMm,
    geomSpec.pulpLandmarkMm.yMm,
    output,
  );

  const pdlMidY = (output.alveolarCrestYMm + geomSpec.rootLengthMm) * 0.5;
  const boneSampleY = Math.min(geomSpec.rootLengthMm + 1.2, output.alveolarCrestYMm + 2.3);

  const cRotMaxY = geomSpec.rootLengthMm + 2.5;
  const cRotClampedY =
    output.cRotYMm !== null
      ? Math.min(cRotMaxY, Math.max(-12.0, output.cRotYMm))
      : output.cResYMm;

  const isCanine = repFdi === '13';
  const shelf = isCanine
    ? {
        enamel: 102,
        bracket: 142,
        powerArm: 188,
        bone: 268,
        pdl: 332,
        dentin: 108,
        pulp: 160,
        crest: 232,
        cRes: 300,
        cRot: 368,
      }
    : {
        enamel: 114,
        bracket: 154,
        powerArm: 198,
        bone: 276,
        pdl: 336,
        dentin: 124,
        pulp: 178,
        crest: 248,
        cRes: 314,
        cRot: 374,
      };

  const leaders: LeaderSpec[] = [
    // Left column (>= 40px vertical spacing)
    {
      id: 'enamel',
      side: 'left',
      landmark: mmPointToSvg(enamelDisplaced.xMm, enamelDisplaced.yMm, repFdi),
      shelfY: shelf.enamel,
      label: term(t.bracket.leaders.enamel),
    },
    {
      id: 'bracket',
      side: 'left',
      landmark: mmPointToSvg(
        output.applianceMode === 'aligner' && input.attachmentEnabled === false
          ? bracketDisplaced.xMm - 0.55
          : bracketDisplaced.xMm,
        bracketDisplaced.yMm,
        repFdi,
      ),
      shelfY: shelf.bracket,
      label:
        output.applianceMode === 'aligner'
          ? input.attachmentEnabled === false
            ? term(t.bracket.leaders.alignerShell)
            : term(t.bracket.leaders.alignerAttachment)
          : term(t.bracket.leaders.bracketSlot),
    },
    {
      id: 'powerArm',
      side: 'left',
      landmark: mmPointToSvg(hookDisplaced.xMm, hookDisplaced.yMm, repFdi),
      shelfY: shelf.powerArm,
      label: term(t.bracket.leaders.powerArm),
    },
    {
      id: 'bone',
      side: 'left',
      landmark: mmPointToSvg(geomSpec.labialOuterBoneXMm + 2.0, boneSampleY, repFdi),
      shelfY: shelf.bone,
      label: term(t.bracket.leaders.alveolarBone),
    },
    {
      id: 'pdl',
      side: 'left',
      landmark: mmPointToSvg(getRootLabialXMm(pdlMidY, repFdi) - 0.35, pdlMidY, repFdi),
      shelfY: shelf.pdl,
      label: term(t.bracket.leaders.pdl),
    },
    // Right column (>= 52px vertical spacing)
    {
      id: 'dentin',
      side: 'right',
      landmark: mmPointToSvg(dentinDisplaced.xMm, dentinDisplaced.yMm, repFdi),
      shelfY: shelf.dentin,
      label: term(t.bracket.leaders.dentin),
    },
    {
      id: 'pulp',
      side: 'right',
      landmark: mmPointToSvg(pulpDisplaced.xMm, pulpDisplaced.yMm, repFdi),
      shelfY: shelf.pulp,
      label: term(t.bracket.leaders.pulp),
    },
    {
      id: 'crest',
      side: 'right',
      landmark: mmPointToSvg(
        getRootLingualXMm(output.alveolarCrestYMm, repFdi) + 1.0,
        output.alveolarCrestYMm,
        repFdi,
      ),
      shelfY: shelf.crest,
      label: term(t.bracket.leaders.alveolarCrest),
    },
    {
      id: 'cRes',
      side: 'right',
      landmark: mmPointToSvg(0, output.cResYMm, repFdi),
      shelfY: shelf.cRes,
      label: term(t.bracket.leaders.cRes),
      accent: 'var(--accent-amber-bright)',
    },
  ];

  if (output.cRotYMm !== null) {
    leaders.push({
      id: 'cRot',
      side: 'right',
      landmark: mmPointToSvg(0, cRotClampedY, repFdi),
      shelfY: shelf.cRot,
      label: term(t.bracket.leaders.cRot),
      accent: '#38BDF8',
    });
  }

  const cRotBadgeText = (() => {
    if (output.cRotYMm === null) {
      return `${term(t.bracket.stage.cRotLabel)}: ${term(t.bracket.stage.cRotInfinity)}`;
    }
    const valStr = `${output.cRotYMm >= 0 ? '+' : ''}${output.cRotYMm.toFixed(1)} mm`;
    if (output.cRotYMm > cRotMaxY) {
      return `${term(t.bracket.stage.cRotLabel)}: ${valStr} (${term(t.bracket.stage.cRotBeyondApex)})`;
    }
    if (output.cRotYMm < -12.0) {
      return `${term(t.bracket.stage.cRotLabel)}: ${valStr} (${term(t.bracket.stage.cRotAboveCrown)})`;
    }
    return `${term(t.bracket.stage.cRotLabel)}: ${valStr}`;
  })();

  const cejLeft = mmPointToSvg(-4.8, 0, repFdi);
  const cejRight = mmPointToSvg(4.8, 0, repFdi);
  const axisTop = mmPointToSvg(0, -(geomSpec.crownHeightMm + 1.7), repFdi);
  const axisBottom = mmPointToSvg(0, geomSpec.rootLengthMm + 2.6, repFdi);

  const bracketFocusPt = mmPointToSvg(geomSpec.bracketXMm, geomSpec.bracketYMm, repFdi);
  const apexFocusPt = mmPointToSvg(0, geomSpec.rootLengthMm * 0.72, repFdi);

  const bookmarks: StageBookmark[] = [
    {
      id: 'full',
      label: t.shell.viewport.bookmarks.bracket.full,
      targetX: 400,
      targetY: 250,
      zoom: 1.0,
    },
    {
      id: 'bracket',
      label: t.shell.viewport.bookmarks.bracket.bracket,
      targetX: Math.round(bracketFocusPt.x),
      targetY: Math.round(bracketFocusPt.y),
      zoom: 2.0,
    },
    {
      id: 'apex',
      label: t.shell.viewport.bookmarks.bracket.apex,
      targetX: 400,
      targetY: Math.round(apexFocusPt.y),
      zoom: 2.0,
    },
  ];

  const stage3dNode = (
    <Suspense
      fallback={
        <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 bg-[#07080A] text-[var(--stage-ink-muted)] px-4">
          <div className="w-5 h-5 rounded-full border-2 border-[var(--stage-border)] border-t-[var(--accent-amber-bright)] animate-spin" />
          <span className="text-[11.5px] font-medium text-center">
            {t.shell.viewer3d.loading}
          </span>
        </div>
      }
    >
      <Bracket3DStage
        input={input}
        output={output}
        toothFdi={repFdi}
        onWebGLError={() => setWebglFallback(true)}
      />
    </Suspense>
  );

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.bracket.title)}
      badge={term(t.bracket.badge)}
      secondaryBadge={formatToothBadge(getToothByFdi(repFdi), nomenclature)}
      viewBoxWidth={BRACKET_STAGE_VIEWBOX.width}
      viewBoxHeight={BRACKET_STAGE_VIEWBOX.height}
      pxPerMm={viewTransform.pxPerMm}
      bookmarks={bookmarks}
      stage3d={stage3dNode}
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
        <div className="flex flex-wrap items-center gap-1.5">
          <PinReferenceButton
            isPinned={Boolean(pinnedBracket)}
            onTogglePin={() =>
              pinnedBracket ? clearModuleRef('bracket') : pinModuleRef('bracket')
            }
            deltas={pinDeltas}
          />
          <div className="hidden sm:flex items-center gap-2.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] text-[11px] font-mono text-[var(--stage-ink-muted)]">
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
        {/* Core Tooth, Bone, PDL Heatmap, C_res, C_rot (non-nested data-layer siblings) */}
        <ToothSVG
          input={input}
          output={output}
          pinnedOutput={pinnedOutput}
          toothFdi={repFdi}
        />

        {/* Interactive Force Vector & Power-Arm Hook (data-layer="vectors") */}
        <ForceVectorHandle
          input={input}
          output={output}
          toothFdi={repFdi}
          dragForceAria={term(t.bracket.stage.dragForceAria)}
          dragHookAria={term(t.bracket.stage.dragHookAria)}
          dragTadAria={term(t.bracket.stage.dragTadAria)}
          tadBadge={term(t.bracket.stage.tadBadge)}
          onUpdate={onUpdate}
        />

        {/* Non-overlapping 45° elbow leader lines + sagittal datum (data-layer="labels") */}
        <g data-layer="labels" pointerEvents="none">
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
                y1={shelf.cRot}
                x2={rightShelfX}
                y2={shelf.cRot}
                stroke="#38BDF8"
                strokeWidth="0.75"
                strokeDasharray="2 2"
              />
              <circle cx={rightShelfX - 24} cy={shelf.cRot} r="2.5" fill="#38BDF8" />
              <text
                x={rightShelfX + 6}
                y={shelf.cRot + 3.5}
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
