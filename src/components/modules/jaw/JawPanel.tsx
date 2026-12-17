import { useMemo, useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { getEminenceYMm } from '../../../engine/jawKinematics';
import { DEFAULT_JAW_INPUT, useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import type { JawInput, JawOutput } from '../../../engine/types';
import { Dock } from '../../shell/Dock';
import { ReadoutTile, type ReadoutStatus } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';
import { LiveFormulaDrawer, type LiveFormulaLine } from '../../pedagogy/LiveFormulaDrawer';
import { CameraControl } from './CameraControl';

interface JawPanelProps {
  input: JawInput;
  output: JawOutput;
  onUpdate: (patch: Partial<JawInput>) => void;
}

export function JawPanel({ input, output, onUpdate }: JawPanelProps) {
  const { t, term, terminology } = useT();
  const resetJaw = useSimStore((s) => s.resetJaw);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const isPatient = terminology === 'patient';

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

  const patientSummaryText = (() => {
    if (output.isLocked || input.discState === 'closed_lock') {
      return t.jaw.patientSummary.closedLock;
    }
    if (output.isClickZone) {
      return t.jaw.patientSummary.clickZone;
    }
    if (output.isDiscRecaptured) {
      return t.jaw.patientSummary.recaptured;
    }
    if (input.discState === 'ddwr') {
      return t.jaw.patientSummary.ddwr;
    }
    return t.jaw.patientSummary.healthy;
  })();

  const formulaLines: LiveFormulaLine[] = useMemo(() => {
    const rMand = Math.hypot(88, 42);
    const alphaRad = (output.effectiveRotationDeg * Math.PI) / 180;
    const mioRot = 2 * rMand * Math.sin(alphaRad / 2);
    const yEm = getEminenceYMm(Math.max(0, output.effectiveTranslationMm));
    const mioTrans = Math.hypot(output.effectiveTranslationMm, yEm);
    const tMax = output.isLocked ? 3.0 : 14.5;

    const translationSub = !input.coupleTranslation
      ? `${t.jaw.formulas.manualNote}: T_x = ${output.effectiveTranslationMm.toFixed(1)} mm (P = ${input.protrusionMm.toFixed(1)} mm)`
      : output.effectiveRotationDeg <= 12
        ? `α = ${output.effectiveRotationDeg.toFixed(1)}° ≤ 12° ⇒ T_x = 0.0 mm (${t.jaw.formulas.phase1Note})`
        : `${tMax.toFixed(1)}·((${output.effectiveRotationDeg.toFixed(1)} − 12)/22)^1.15 = ${output.effectiveTranslationMm.toFixed(1)} mm`;

    return [
      {
        id: 'jaw-opening',
        label: t.jaw.formulas.openingLabel,
        symbolic: 'O ≈ 2·R·sin(α/2) + k_t·T_x',
        substituted: `2·${rMand.toFixed(1)}·sin(${output.effectiveRotationDeg.toFixed(1)}°/2) + ${mioTrans.toFixed(1)} = ${mioRot.toFixed(1)} + ${mioTrans.toFixed(1)} ⇒ ${output.interincisalOpeningMm.toFixed(1)} mm`,
      },
      {
        id: 'jaw-translation',
        label: t.jaw.formulas.translationLabel,
        symbolic: 'T_x(α) = T_max·((α − 12)/22)^1.15  (α > 12°)',
        substituted: translationSub,
      },
      {
        id: 'jaw-hinge-share',
        label: t.jaw.formulas.hingeShareLabel,
        symbolic: '%_hinge / %_slide = O_rot / (O_rot + O_trans)',
        substituted: `${mioRot.toFixed(1)} / (${mioRot.toFixed(1)} + ${mioTrans.toFixed(1)}) ⇒ ${Math.round(output.hingePct)}% / ${Math.round(output.slidePct)}%`,
      },
    ];
  }, [
    input.coupleTranslation,
    input.protrusionMm,
    output.effectiveRotationDeg,
    output.effectiveTranslationMm,
    output.hingePct,
    output.interincisalOpeningMm,
    output.isLocked,
    output.slidePct,
    t,
  ]);

  const advancedControls = (
    <div className="flex flex-col gap-2.5">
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
    </div>
  );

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

      {/* F1 Patient Summary Card (Patient Mode only) */}
      {isPatient && (
        <section
          data-testid="jaw-patient-summary"
          className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/75 p-3.5 flex flex-col gap-1.5"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--accent-primary)]">
            {t.shell.pedagogy.patientSummaryLabel}
          </span>
          <p className="text-[13px] leading-[1.55] text-[var(--ink-primary)] m-0">
            {patientSummaryText}
          </p>
        </section>
      )}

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

      {/* Primary Opening Angle Slider */}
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

        {!isPatient && advancedControls}
      </div>

      {/* Strictly Lazy-Loaded On-Device MediaPipe Camera */}
      <CameraControl onRotationUpdate={(rotationDeg) => onUpdate({ rotationDeg })} />

      {/* F1 Collapsed-by-Default Advanced Controls Drawer (Patient Mode) */}
      {isPatient && (
        <section
          data-testid="jaw-advanced-drawer"
          className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3"
        >
          <button
            type="button"
            onClick={() => setIsAdvancedOpen((prev) => !prev)}
            aria-expanded={isAdvancedOpen}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <SlidersHorizontal
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--ink-secondary)] shrink-0"
              />
              <span className="text-[12.5px] font-medium text-[var(--ink-primary)]">
                {t.shell.pedagogy.advancedSettings}
              </span>
            </span>
            <ChevronDown
              size={16}
              strokeWidth={1.5}
              className={`text-[var(--ink-secondary)] shrink-0 transition-transform duration-150 ${
                isAdvancedOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isAdvancedOpen && (
            <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)]">
              {advancedControls}
            </div>
          )}
        </section>
      )}

      {/* F3 Live Equation Inspector Drawer (auto-hidden in Patient Mode) */}
      <LiveFormulaDrawer lines={formulaLines} />

      {/* Dynamic Professor's Clinical Pearl */}
      <ClinicalPearlDrawer>{dynamicPearl}</ClinicalPearlDrawer>
    </Dock>
  );
}
