import type { ReactNode, RefObject } from 'react';
import { useSimStore, DEFAULT_BRACKET_INPUT } from '../../../store/useSimStore';
import { BRACKET_PRESETS } from '../../../store/presets.bracket';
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

export function BracketModule({ stageRef, banner }: ModuleProps) {
  const bracket = useSimStore((s) => s.bracket);
  const activePresetId = useSimStore((s) => s.activeBracketPresetId);
  const updateBracket = useSimStore((s) => s.updateBracket);
  const applyPreset = useSimStore((s) => s.applyBracketPreset);
  const resetBracket = useSimStore((s) => s.resetBracket);
  const { t, term, locale } = useT();

  const presetItems = BRACKET_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const estimatedCresMm = (13 - 11.5 * (bracket.boneHeightPct / 100) * 0.62).toFixed(2);
  const estimatedShiftMm = (Number(estimatedCresMm) - 5.87).toFixed(2);

  return (
    <Workspace
      banner={banner}
      stage={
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
                if (found) applyPreset(found.id, found.input);
              }}
              onReset={resetBracket}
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
            aria-label={term(t.bracket.title)}
          >
            {/* Subtle sagittal axis reference */}
            <line x1="400" y1="70" x2="400" y2="430" stroke="rgba(245,245,247,0.16)" strokeWidth="0.75" strokeDasharray="4 4" />
            <line x1="220" y1="250" x2="580" y2="250" stroke="rgba(245,245,247,0.16)" strokeWidth="0.75" strokeDasharray="4 4" />

            {/* Stylized sagittal incisor silhouette placeholder */}
            <path
              d="M372 135 C372 110, 428 110, 428 135 L420 230 L405 375 C403 386, 397 386, 395 375 L380 230 Z"
              fill="rgba(223,213,195,0.14)"
              stroke="var(--anat-enamel)"
              strokeWidth="1.25"
            />

            {/* Dynamic alveolar crest reference line reacting to boneHeightPct */}
            <line
              x1="280"
              y1={380 - (bracket.boneHeightPct / 100) * 135}
              x2="520"
              y2={380 - (bracket.boneHeightPct / 100) * 135}
              stroke="var(--anat-bone-cortical)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Live force vector preview reacting to forceCN and angleDeg */}
            <g transform={`translate(375, 175) rotate(${-bracket.angleDeg})`}>
              <line
                x1={-40 - bracket.forceCN * 0.45}
                y1="0"
                x2="0"
                y2="0"
                stroke="var(--accent-amber-bright)"
                strokeWidth="2"
              />
              <polygon points="0,0 -9,-4.5 -9,4.5" fill="var(--accent-amber-bright)" />
            </g>

            <text
              x="400"
              y="452"
              textAnchor="middle"
              fill="var(--stage-ink-muted)"
              fontSize="12"
              fontFamily="var(--font-sans)"
            >
              {term(t.bracket.demoNotice)}
            </text>
          </svg>
        </Stage>
      }
      dock={
        <Dock>
          <div className="grid grid-cols-2 gap-2.5">
            <ReadoutTile
              label={term(t.bracket.readouts.mfRatio)}
              value={(bracket.counterMomentCNmm / Math.max(bracket.forceCN, 1)).toFixed(1)}
              unit="mm"
              status="neutral"
            />
            <ReadoutTile
              label={term(t.bracket.readouts.cResShift)}
              value={`+${estimatedShiftMm}`}
              unit="mm"
              status={bracket.boneHeightPct < 75 ? 'caution' : 'optimal'}
            />
          </div>

          <StateSwitch
            label={term(t.bracket.controls.perioState)}
            value={bracket.perioState}
            onChange={(perioState) => updateBracket({ perioState })}
            options={[
              { value: 'healthy', label: term(t.bracket.controls.healthy) },
              { value: 'perio', label: term(t.bracket.controls.perio) },
            ]}
          />

          <div className="flex flex-col gap-3">
            <PrecisionSlider
              label={term(t.bracket.controls.force)}
              symbol="F"
              value={bracket.forceCN}
              min={25}
              max={200}
              step={5}
              unit="cN"
              defaultValue={DEFAULT_BRACKET_INPUT.forceCN}
              onChange={(forceCN) => updateBracket({ forceCN })}
            />
            <PrecisionSlider
              label={term(t.bracket.controls.angle)}
              symbol="θ"
              value={bracket.angleDeg}
              min={-45}
              max={45}
              step={1}
              unit="°"
              defaultValue={DEFAULT_BRACKET_INPUT.angleDeg}
              onChange={(angleDeg) => updateBracket({ angleDeg })}
            />
            <PrecisionSlider
              label={term(t.bracket.controls.boneHeight)}
              symbol="B"
              value={bracket.boneHeightPct}
              min={40}
              max={100}
              step={1}
              unit="%"
              defaultValue={DEFAULT_BRACKET_INPUT.boneHeightPct}
              onChange={(boneHeightPct) => updateBracket({ boneHeightPct })}
            />
          </div>

          <ClinicalPearlDrawer>{term(t.bracket.pearl)}</ClinicalPearlDrawer>
        </Dock>
      }
    />
  );
}
