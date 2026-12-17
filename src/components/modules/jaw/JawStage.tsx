import type { RefObject } from 'react';
import { TMJ_VIEWBOX } from '../../../anatomy/tmjGeometry';
import { JAW_PRESETS } from '../../../store/presets.jaw';
import { useT } from '../../../i18n';
import type { JawInput, JawOutput } from '../../../engine/types';
import { Stage, type StageBookmark } from '../../shell/Stage';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { TmjSVG } from './TmjSVG';
import { PosseltInset } from './PosseltInset';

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

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.jaw.title)}
      badge={term(t.jaw.badge)}
      viewBoxWidth={TMJ_VIEWBOX.width}
      viewBoxHeight={TMJ_VIEWBOX.height}
      pxPerMm={TMJ_VIEWBOX.pxPerMm}
      bookmarks={bookmarks}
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
        <div className="hidden sm:flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] font-mono text-[var(--stage-ink-muted)]">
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
      }
      bottomRight={
        <div onPointerDown={(e) => e.stopPropagation()}>
          <PosseltInset output={output} discState={input.discState} />
        </div>
      }
    >
      <TmjSVG input={input} output={output} onUpdate={onUpdate} />
    </Stage>
  );
}
