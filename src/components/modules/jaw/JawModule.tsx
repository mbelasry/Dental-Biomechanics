import type { ReactNode, RefObject } from 'react';
import { useSimStore, DEFAULT_JAW_INPUT } from '../../../store/useSimStore';
import { JAW_PRESETS } from '../../../store/presets.jaw';
import { useT } from '../../../i18n';
import { Workspace } from '../../shell/Workspace';
import { Stage } from '../../shell/Stage';
import { Dock } from '../../shell/Dock';
import { ReadoutTile } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';

interface ModuleProps {
  stageRef: RefObject<HTMLDivElement | null>;
  banner?: ReactNode;
}

export function JawModule({ stageRef, banner }: ModuleProps) {
  const jaw = useSimStore((s) => s.jaw);
  const activePresetId = useSimStore((s) => s.activeJawPresetId);
  const updateJaw = useSimStore((s) => s.updateJaw);
  const applyPreset = useSimStore((s) => s.applyJawPreset);
  const resetJaw = useSimStore((s) => s.resetJaw);
  const locale = useSimStore((s) => s.locale);
  const { t, term } = useT();

  const presetItems = JAW_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const approxOpening = (jaw.rotationDeg * 1.55).toFixed(1);
  const hingeShare = jaw.rotationDeg <= 12 ? '100' : Math.max(40, Math.round(100 - (jaw.rotationDeg - 12) * 2.2)).toString();

  return (
    <Workspace
      banner={banner}
      stage={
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
                if (found) applyPreset(found.id, found.input);
              }}
              onReset={resetJaw}
            />
          }
          bottomLeft={
            <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--stage-ink-muted)]">
              <div className="flex items-center gap-1.5">
                <span className="inline-block w-8 h-[1.5px] bg-[var(--stage-ink)]" />
                <span>{t.shell.stage.scaleLabel}</span>
              </div>
              <span className="px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)]">
                {t.shell.pedagogy.phaseZeroTag}
              </span>
            </div>
          }
        >
          <svg
            data-stage-svg="true"
            viewBox="0 0 800 500"
            className="w-full h-full max-w-full max-h-full"
            aria-label={term(t.jaw.title)}
          >
            {/* Glenoid fossa & eminence contour placeholder */}
            <path
              d="M420 150 C455 150, 470 120, 515 125 C555 130, 575 185, 610 190"
              fill="none"
              stroke="var(--anat-bone-cortical)"
              strokeWidth="1.5"
            />
            {/* Mandibular condyle & ramus preview rotating with jaw.rotationDeg */}
            <g transform={`translate(495, 165) rotate(${-jaw.rotationDeg})`}>
              <circle cx="0" cy="0" r="18" fill="rgba(223,213,195,0.14)" stroke="var(--anat-enamel)" strokeWidth="1.25" />
              <path
                d="M-12 16 L-30 145 L-170 165 L-170 135 L-55 120 L-16 14"
                fill="rgba(223,213,195,0.08)"
                stroke="var(--anat-enamel)"
                strokeWidth="1.25"
              />
            </g>

            <text
              x="400"
              y="452"
              textAnchor="middle"
              fill="var(--stage-ink-muted)"
              fontSize="12"
              fontFamily="var(--font-sans)"
            >
              {term(t.jaw.demoNotice)}
            </text>
          </svg>
        </Stage>
      }
      dock={
        <Dock>
          <div className="grid grid-cols-2 gap-2.5">
            <ReadoutTile
              label={term(t.jaw.readouts.opening)}
              value={approxOpening}
              unit="mm"
              status={jaw.discState === 'closed_lock' ? 'danger' : 'optimal'}
            />
            <ReadoutTile
              label={term(t.jaw.readouts.hingeShare)}
              value={hingeShare}
              unit="%"
              status="neutral"
            />
          </div>

          <StateSwitch
            label={term(t.jaw.controls.discState)}
            value={jaw.discState}
            onChange={(discState) => updateJaw({ discState })}
            options={[
              { value: 'healthy', label: term(t.jaw.controls.healthy) },
              { value: 'ddwr', label: term(t.jaw.controls.ddwr) },
              { value: 'closed_lock', label: term(t.jaw.controls.closedLock) },
            ]}
          />

          <div className="flex flex-col gap-3">
            <PrecisionSlider
              label={term(t.jaw.controls.rotation)}
              symbol="α"
              value={jaw.rotationDeg}
              min={0}
              max={34}
              step={1}
              unit="°"
              defaultValue={DEFAULT_JAW_INPUT.rotationDeg}
              onChange={(rotationDeg) => updateJaw({ rotationDeg })}
            />
            <PrecisionSlider
              label={term(t.jaw.controls.protrusion)}
              symbol="P"
              value={jaw.protrusionMm}
              min={-1}
              max={8}
              step={0.5}
              unit="mm"
              defaultValue={DEFAULT_JAW_INPUT.protrusionMm}
              onChange={(protrusionMm) => updateJaw({ protrusionMm })}
            />
          </div>

          <ClinicalPearlDrawer>{term(t.jaw.pearl)}</ClinicalPearlDrawer>
        </Dock>
      }
    />
  );
}
