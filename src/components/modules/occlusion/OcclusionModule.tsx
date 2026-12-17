import type { ReactNode, RefObject } from 'react';
import { useSimStore, DEFAULT_OCCLUSION_INPUT } from '../../../store/useSimStore';
import { OCCLUSION_PRESETS } from '../../../store/presets.occlusion';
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

export function OcclusionModule({ stageRef, banner }: ModuleProps) {
  const occlusion = useSimStore((s) => s.occlusion);
  const activePresetId = useSimStore((s) => s.activeOcclusionPresetId);
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const applyPreset = useSimStore((s) => s.applyOcclusionPreset);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const locale = useSimStore((s) => s.locale);
  const { t, term } = useT();

  const presetItems = OCCLUSION_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const hanauDelta = (
    0.55 * occlusion.condylarGuidanceDeg +
    0.45 * occlusion.incisalGuidanceDeg -
    (occlusion.cuspInclinationDeg + 0.7 * occlusion.occlusalPlaneDeg + 4.5 * occlusion.curveOfSpeeMm)
  ).toFixed(1);

  return (
    <Workspace
      banner={banner}
      stage={
        <Stage
          stageRef={stageRef}
          title={term(t.occlusion.title)}
          badge={term(t.occlusion.badge)}
          presets={
            <ScenarioBar
              presets={presetItems}
              activeId={activePresetId}
              onSelect={(id) => {
                const found = OCCLUSION_PRESETS.find((p) => p.id === id);
                if (found) applyPreset(found.id, found.input);
              }}
              onReset={resetOcclusion}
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
            aria-label={term(t.occlusion.title)}
          >
            {/* Upper occlusal plane reference */}
            <line x1="200" y1="220" x2="580" y2="220" stroke="var(--anat-enamel)" strokeWidth="1.25" />
            {/* Condylar guidance track reacting to condylarGuidanceDeg */}
            <line
              x1="540"
              y1="145"
              x2="600"
              y2={145 + Math.tan((occlusion.condylarGuidanceDeg * Math.PI) / 180) * 60}
              stroke="var(--accent-amber-bright)"
              strokeWidth="1.5"
            />
            {/* Lower arch placeholder sliding with protrusionPct */}
            <g transform={`translate(${-(occlusion.protrusionPct / 100) * 36}, 0)`}>
              <line x1="210" y1="255" x2="570" y2="255" stroke="var(--anat-bone-cortical)" strokeWidth="1.25" />
            </g>

            <text
              x="400"
              y="452"
              textAnchor="middle"
              fill="var(--stage-ink-muted)"
              fontSize="12"
              fontFamily="var(--font-sans)"
            >
              {term(t.occlusion.demoNotice)}
            </text>
          </svg>
        </Stage>
      }
      dock={
        <Dock>
          <div className="grid grid-cols-2 gap-2.5">
            <ReadoutTile
              label={term(t.occlusion.readouts.clearance)}
              value={(occlusion.protrusionPct * 0.012).toFixed(2)}
              unit="mm"
              status="optimal"
            />
            <ReadoutTile
              label={term(t.occlusion.readouts.hanauDelta)}
              value={hanauDelta}
              unit="°"
              status="neutral"
            />
          </div>

          <StateSwitch
            label={term(t.occlusion.controls.scheme)}
            value={occlusion.scheme}
            onChange={(scheme) => updateOcclusion({ scheme })}
            options={[
              { value: 'canine_guided', label: term(t.occlusion.controls.canineGuided) },
              { value: 'group_function', label: term(t.occlusion.controls.groupFunction) },
              { value: 'bilateral_balanced', label: term(t.occlusion.controls.bilateralBalanced) },
            ]}
          />

          <div className="flex flex-col gap-3">
            <PrecisionSlider
              label={term(t.occlusion.controls.protrusionPct)}
              symbol="p"
              value={occlusion.protrusionPct}
              min={0}
              max={100}
              step={1}
              unit="%"
              defaultValue={DEFAULT_OCCLUSION_INPUT.protrusionPct}
              onChange={(protrusionPct) => updateOcclusion({ protrusionPct })}
            />
            <PrecisionSlider
              label={term(t.occlusion.controls.condylarGuidance)}
              symbol="CG"
              value={occlusion.condylarGuidanceDeg}
              min={20}
              max={50}
              step={1}
              unit="°"
              defaultValue={DEFAULT_OCCLUSION_INPUT.condylarGuidanceDeg}
              onChange={(condylarGuidanceDeg) => updateOcclusion({ condylarGuidanceDeg })}
            />
          </div>

          <ClinicalPearlDrawer>{term(t.occlusion.pearl)}</ClinicalPearlDrawer>
        </Dock>
      }
    />
  );
}
