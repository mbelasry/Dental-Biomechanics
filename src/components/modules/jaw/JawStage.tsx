import type { RefObject } from 'react';
import { JAW_PRESETS } from '../../../store/presets.jaw';
import { useT } from '../../../i18n';
import type { JawInput, JawOutput } from '../../../engine/types';
import { Stage } from '../../shell/Stage';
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

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.jaw.title)}
      badge={term(t.jaw.badge)}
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
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)]">
            <span className="inline-block w-[24.5px] h-[1.5px] bg-[var(--stage-ink)]" />
            <span>{t.shell.stage.scaleLabel}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] font-sans">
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
      bottomRight={<PosseltInset output={output} discState={input.discState} />}
    >
      <TmjSVG input={input} output={output} onUpdate={onUpdate} />
    </Stage>
  );
}
