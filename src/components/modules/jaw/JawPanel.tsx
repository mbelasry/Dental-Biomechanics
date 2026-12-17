import { DEFAULT_JAW_INPUT, useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import type { JawInput, JawOutput } from '../../../engine/types';
import { Dock } from '../../shell/Dock';
import { ReadoutTile, type ReadoutStatus } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';
import { CameraControl } from './CameraControl';

interface JawPanelProps {
  input: JawInput;
  output: JawOutput;
  onUpdate: (patch: Partial<JawInput>) => void;
}

export function JawPanel({ input, output, onUpdate }: JawPanelProps) {
  const { t, term } = useT();
  const resetJaw = useSimStore((s) => s.resetJaw);

  const openingStatus: ReadoutStatus = output.isLocked
    ? 'danger'
    : output.isClickZone
      ? 'caution'
      : output.interincisalOpeningMm > 0.5
        ? 'optimal'
        : 'neutral';

  const discStatusInfo: { label: string; status: ReadoutStatus } = (() => {
    if (input.discState === 'closed_lock' || output.isLocked) {
      return { label: term(t.jaw.discStatusBadges.locked), status: 'danger' };
    }
    if (input.discState === 'ddwr') {
      if (output.isClickZone) {
        return { label: term(t.jaw.discStatusBadges.click), status: 'caution' };
      }
      if (output.isDiscRecaptured) {
        return { label: term(t.jaw.discStatusBadges.recaptured), status: 'optimal' };
      }
      return { label: term(t.jaw.discStatusBadges.displaced), status: 'caution' };
    }
    return { label: term(t.jaw.discStatusBadges.healthy), status: 'optimal' };
  })();

  const phaseLabelText = (() => {
    switch (output.phaseLabel) {
      case 'rest':
        return term(t.jaw.phaseLabels.rest);
      case 'hinge':
        return term(t.jaw.phaseLabels.hinge);
      case 'translation':
        return term(t.jaw.phaseLabels.translation);
      case 'protrusion':
        return term(t.jaw.phaseLabels.protrusion);
      case 'locked':
        return term(t.jaw.phaseLabels.locked);
    }
  })();

  const phaseStatus: ReadoutStatus =
    output.phaseLabel === 'locked'
      ? 'danger'
      : output.phaseLabel === 'hinge' || output.phaseLabel === 'translation'
        ? 'optimal'
        : 'neutral';

  const dynamicPearl = (() => {
    if (output.isLocked) return term(t.jaw.pearls.locked);
    if (output.isClickZone) return term(t.jaw.pearls.clickZone);
    if (output.isDiscRecaptured) return term(t.jaw.pearls.recaptured);
    if (input.discState === 'ddwr') return term(t.jaw.pearls.ddwrPreClick);
    if (!input.coupleTranslation) return term(t.jaw.pearls.uncoupled);
    if (output.phaseLabel === 'protrusion') return term(t.jaw.pearls.protrusion);
    if (output.phaseLabel === 'translation') return term(t.jaw.pearls.translation);
    if (output.phaseLabel === 'hinge') return term(t.jaw.pearls.pureHinge);
    return term(t.jaw.pearl);
  })();

  const displayedTranslation = input.coupleTranslation
    ? Number(output.effectiveTranslationMm.toFixed(1))
    : input.translationMm;

  const handleToggleCouple = () => {
    if (input.coupleTranslation) {
      // Preserve current effective translation when switching to manual mode
      onUpdate({
        coupleTranslation: false,
        translationMm: Number(output.effectiveTranslationMm.toFixed(1)),
      });
    } else {
      onUpdate({ coupleTranslation: true });
    }
  };

  return (
    <Dock onReset={resetJaw}>
      {/* 2x2 Telemetry Readout Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <ReadoutTile
          label={term(t.jaw.readouts.opening)}
          value={output.interincisalOpeningMm.toFixed(1)}
          unit="mm"
          status={openingStatus}
        />
        <ReadoutTile
          label={term(t.jaw.readouts.hingeShare)}
          value={`${Math.round(output.hingePct)} / ${Math.round(output.slidePct)}`}
          unit="%"
          status="neutral"
        />
        <ReadoutTile
          label={term(t.jaw.readouts.discStatus)}
          value={discStatusInfo.label}
          status={discStatusInfo.status}
        />
        <ReadoutTile
          label={term(t.jaw.readouts.posseltPhase)}
          value={phaseLabelText}
          status={phaseStatus}
        />
      </div>

      {/* 3-Way Disc State Switch */}
      <StateSwitch
        label={term(t.jaw.controls.discState)}
        value={input.discState}
        onChange={(discState) => onUpdate({ discState })}
        options={[
          { value: 'healthy', label: term(t.jaw.controls.healthy) },
          { value: 'ddwr', label: term(t.jaw.controls.ddwr) },
          { value: 'closed_lock', label: term(t.jaw.controls.closedLock) },
        ]}
      />

      {/* Primary Mandibular Kinematics Sliders */}
      <div className="flex flex-col gap-2.5">
        <PrecisionSlider
          label={term(t.jaw.controls.rotation)}
          symbol="α"
          value={input.rotationDeg}
          min={0}
          max={34}
          step={0.5}
          decimals={1}
          unit="°"
          defaultValue={DEFAULT_JAW_INPUT.rotationDeg}
          onChange={(rotationDeg) => onUpdate({ rotationDeg })}
        />

        {/* Couple Translation Toggle + Translation Slider */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--ink-secondary)]">
              {term(t.jaw.controls.coupleTranslation)}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={input.coupleTranslation}
              onClick={handleToggleCouple}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[10.5px] font-medium transition-colors cursor-pointer ${
                input.coupleTranslation
                  ? 'border-[var(--accent-primary)] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  input.coupleTranslation ? 'bg-[var(--accent-primary)]' : 'bg-[var(--ink-muted)]'
                }`}
              />
              {input.coupleTranslation
                ? term(t.jaw.controls.coupleOn)
                : term(t.jaw.controls.coupleOff)}
            </button>
          </div>

          <PrecisionSlider
            label={term(t.jaw.controls.translation)}
            symbol="Tx"
            value={displayedTranslation}
            min={0}
            max={15}
            step={0.5}
            decimals={1}
            unit="mm"
            defaultValue={DEFAULT_JAW_INPUT.translationMm}
            disabled={input.coupleTranslation}
            onChange={(translationMm) => onUpdate({ translationMm })}
          />
        </div>

        <PrecisionSlider
          label={term(t.jaw.controls.protrusion)}
          symbol="P"
          value={input.protrusionMm}
          min={-1}
          max={8}
          step={0.5}
          decimals={1}
          unit="mm"
          defaultValue={DEFAULT_JAW_INPUT.protrusionMm}
          onChange={(protrusionMm) => onUpdate({ protrusionMm })}
        />
      </div>

      {/* Masticatory Muscle Activation Sliders */}
      <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-col gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--ink-secondary)]">
          {term(t.jaw.controls.musclesSection)}
        </span>

        <PrecisionSlider
          label={term(t.jaw.controls.masseter)}
          symbol="Em"
          value={input.masseterPct}
          min={0}
          max={100}
          step={5}
          decimals={0}
          unit="%"
          defaultValue={DEFAULT_JAW_INPUT.masseterPct}
          onChange={(masseterPct) => onUpdate({ masseterPct })}
        />
        <PrecisionSlider
          label={term(t.jaw.controls.temporalis)}
          symbol="Et"
          value={input.temporalisPct}
          min={0}
          max={100}
          step={5}
          decimals={0}
          unit="%"
          defaultValue={DEFAULT_JAW_INPUT.temporalisPct}
          onChange={(temporalisPct) => onUpdate({ temporalisPct })}
        />
        <PrecisionSlider
          label={term(t.jaw.controls.lateralPterygoid)}
          symbol="Elp"
          value={input.lateralPterygoidPct}
          min={0}
          max={100}
          step={5}
          decimals={0}
          unit="%"
          defaultValue={DEFAULT_JAW_INPUT.lateralPterygoidPct}
          onChange={(lateralPterygoidPct) => onUpdate({ lateralPterygoidPct })}
        />
      </div>

      {/* Strictly Lazy-Loaded On-Device MediaPipe Camera */}
      <CameraControl onRotationUpdate={(rotationDeg) => onUpdate({ rotationDeg })} />

      {/* Dynamic Professor's Clinical Pearl */}
      <ClinicalPearlDrawer>{dynamicPearl}</ClinicalPearlDrawer>
    </Dock>
  );
}
