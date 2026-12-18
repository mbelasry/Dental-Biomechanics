import { Suspense, lazy, useMemo, type RefObject } from 'react';
import { TMJ_VIEWBOX } from '../../../anatomy/tmjGeometry';
import { solveJaw } from '../../../engine/jawKinematics';
import { JAW_PRESETS } from '../../../store/presets.jaw';
import { useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import type { JawInput, JawOutput } from '../../../engine/types';
import { Stage, type StageBookmark } from '../../shell/Stage';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { PinReferenceButton, type PinReferenceDelta } from '../../stage/PinReferenceButton';
import { TmjSVG } from './TmjSVG';
import { PosseltInset } from './PosseltInset';

const Jaw3DStage = lazy(() =>
  import('../../three/Jaw3DStage').then((m) => ({ default: m.Jaw3DStage })),
);

interface JawStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  input: JawInput;
  output: JawOutput;
  activePresetId: string | null;
  onUpdate: (patch: Partial<JawInput>) => void;
  onApplyPreset: (id: string, input: JawInput) => void;
  onReset: () => void;
}

export function JawStage({
  stageRef,
  input,
  output,
  activePresetId,
  onUpdate,
  onApplyPreset,
  onReset,
}: JawStageProps) {
  const { t, term, locale } = useT();
  const pinnedJaw = useSimStore((s) => s.pinnedJaw);
  const pinModuleRef = useSimStore((s) => s.pinModuleRef);
  const clearModuleRef = useSimStore((s) => s.clearModuleRef);
  const setWebglFallback = useSimStore((s) => s.setWebglFallback);

  const pinnedOutput = useMemo(
    () => (pinnedJaw ? solveJaw(pinnedJaw) : null),
    [pinnedJaw],
  );

  const pinDeltas: PinReferenceDelta[] | undefined = useMemo(() => {
    if (!pinnedOutput) return undefined;
    const dOpen = output.interincisalOpeningMm - pinnedOutput.interincisalOpeningMm;
    const dTrans = output.effectiveTranslationMm - pinnedOutput.effectiveTranslationMm;
    const fmt = (val: number) => {
      const normalized = Math.abs(val) < 0.05 ? 0 : val;
      return `${normalized >= 0 ? '+' : ''}${normalized.toFixed(1)} mm`;
    };
    return [
      {
        label: term(t.jaw.stage.pinDeltas.opening),
        value: fmt(dOpen),
        status: output.isLocked
          ? 'danger'
          : Math.abs(dOpen) < 0.05
            ? 'neutral'
            : dOpen > 0
              ? 'optimal'
              : 'caution',
      },
      {
        label: term(t.jaw.stage.pinDeltas.translation),
        value: fmt(dTrans),
        status:
          Math.abs(dTrans) < 0.05
            ? 'neutral'
            : dTrans > 0
              ? 'optimal'
              : 'caution',
      },
    ];
  }, [output, pinnedOutput, t, term]);

  const presetItems = JAW_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const discLegendColor =
    input.discState === 'closed_lock'
      ? 'var(--anat-disc-locked)'
      : input.discState === 'ddwr' && !output.isDiscRecaptured
        ? 'var(--anat-disc-displaced)'
        : 'var(--anat-disc-healthy)';

  const discLegendText =
    input.discState === 'closed_lock'
      ? term(t.jaw.stage.legend.discLocked)
      : input.discState === 'ddwr' && !output.isDiscRecaptured
        ? term(t.jaw.stage.legend.discDisplaced)
        : term(t.jaw.stage.legend.discHealthy);

  const bookmarks: StageBookmark[] = [
    {
      id: 'full',
      label: t.shell.viewport.bookmarks.jaw.full,
      targetX: 400,
      targetY: 250,
      zoom: 1.0,
    },
    {
      id: 'tmj',
      label: t.shell.viewport.bookmarks.jaw.tmj,
      targetX: 515,
      targetY: 155,
      zoom: 2.3,
    },
    {
      id: 'incisors',
      label: t.shell.viewport.bookmarks.jaw.incisors,
      targetX: 305,
      targetY: 270,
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
      <Jaw3DStage
        input={input}
        output={output}
        onWebGLError={() => setWebglFallback(true)}
      />
    </Suspense>
  );

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.jaw.title)}
      badge={term(t.jaw.badge)}
      viewBoxWidth={TMJ_VIEWBOX.width}
      viewBoxHeight={TMJ_VIEWBOX.height}
      pxPerMm={TMJ_VIEWBOX.pxPerMm}
      bookmarks={bookmarks}
      stage3d={stage3dNode}
      presets={
        <ScenarioBar
          presets={presetItems}
          activeId={activePresetId}
          onSelect={(id) => {
            const found = JAW_PRESETS.find((p) => p.id === id);
            if (found) onApplyPreset(found.id, found.input);
          }}
          onReset={onReset}
        />
      }
      bottomLeft={
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] font-mono text-[var(--stage-ink-muted)]">
          <PinReferenceButton
            isPinned={Boolean(pinnedJaw)}
            onTogglePin={() => {
              if (pinnedJaw) {
                clearModuleRef('jaw');
              } else {
                pinModuleRef('jaw');
              }
            }}
            deltas={pinDeltas}
          />

          <div className="hidden sm:flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] font-sans">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: discLegendColor }}
              />
              <span>{discLegendText}</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] font-sans">
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-amber-bright)]" />
              <span>
                {input.coupleTranslation
                  ? term(t.jaw.stage.dragChinHint)
                  : term(t.jaw.stage.dragCondyleHint)}
              </span>
            </div>
          </div>
        </div>
      }
      bottomRight={
        <div onPointerDown={(e) => e.stopPropagation()}>
          <PosseltInset output={output} discState={input.discState} pinnedOutput={pinnedOutput} />
        </div>
      }
    >
      <TmjSVG
        input={input}
        output={output}
        onUpdate={onUpdate}
        pinnedInput={pinnedJaw}
        pinnedOutput={pinnedOutput}
      />
    </Stage>
  );
}
