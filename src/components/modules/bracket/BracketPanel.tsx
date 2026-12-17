import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  BRACKET_REPRESENTATIVE_FDIS,
  formatToothCode,
  getBracketRepresentativeFdi,
  getToothByFdi,
} from '../../../anatomy/dentalNomenclature';
import {
  BRACKET_APPLIANCE_DEFAULTS,
  getBracketToothSpec,
} from '../../../engine/bracketSolver';
import type { ApplianceMode, BracketInput, BracketOutput } from '../../../engine/types';
import { DEFAULT_BRACKET_INPUT, useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import { Dock } from '../../shell/Dock';
import { ReadoutTile, type ReadoutStatus } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';
import { LiveFormulaDrawer, type LiveFormulaLine } from '../../pedagogy/LiveFormulaDrawer';

interface BracketPanelProps {
  input: BracketInput;
  output: BracketOutput;
  onUpdate: (patch: Partial<BracketInput>) => void;
}

const STRESS_STATUS: Record<BracketOutput['stressZone'], ReadoutStatus> = {
  light: 'neutral',
  optimal: 'optimal',
  caution: 'caution',
  hyalinization: 'danger',
};

const MOVEMENT_STATUS: Record<BracketOutput['movementType'], ReadoutStatus> = {
  uncontrolled_tipping: 'caution',
  controlled_tipping: 'optimal',
  bodily_translation: 'optimal',
  root_torque: 'neutral',
};

export function BracketPanel({ input, output, onUpdate }: BracketPanelProps) {
  const { t, term, locale, terminology } = useT();
  const selectedToothFdi = useSimStore((s) => s.selectedToothFdi);
  const setSelectedToothFdi = useSimStore((s) => s.setSelectedToothFdi);
  const nomenclature = useSimStore((s) => s.nomenclature);
  const resetBracket = useSimStore((s) => s.resetBracket);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const selectedTooth = getToothByFdi(selectedToothFdi);
  const repFdi = getBracketRepresentativeFdi(selectedToothFdi);
  const solverSpec = getBracketToothSpec(repFdi);
  const selectedToothLabel = selectedTooth.name[locale][terminology];

  const applianceMode: ApplianceMode = output.applianceMode;
  const tadXMm = input.tadXMm ?? BRACKET_APPLIANCE_DEFAULTS.tadXMm;
  const tadYMm = input.tadYMm ?? BRACKET_APPLIANCE_DEFAULTS.tadYMm;
  const attachmentEnabled =
    typeof input.attachmentEnabled === 'boolean'
      ? input.attachmentEnabled
      : BRACKET_APPLIANCE_DEFAULTS.attachmentEnabled;

  const toothOptions = BRACKET_REPRESENTATIVE_FDIS.map((fdi) => ({
    value: fdi,
    label: formatToothCode(getToothByFdi(fdi), nomenclature),
  }));

  const shiftStatus: ReadoutStatus =
    input.boneHeightPct < 65
      ? 'danger'
      : input.boneHeightPct < 85
        ? 'caution'
        : 'optimal';

  const shiftFormatted = `${output.cResShiftFromHealthyMm >= 0.005 ? '+' : ''}${output.cResShiftFromHealthyMm.toFixed(2)}`;
  const mfStatus: ReadoutStatus =
    output.movementType === 'bodily_translation' ? 'optimal' : 'neutral';

  const bonePearl =
    input.boneHeightPct < 90
      ? term(t.bracket.pearls.boneLoss.compromised)
      : term(t.bracket.pearls.boneLoss.healthy);

  const formulaLines: LiveFormulaLine[] = useMemo(() => {
    const eps = 1e-4;
    const boneRatio = input.boneHeightPct / 100;
    const safeFx = Math.max(output.fxCN, eps);
    const d0 = output.translationThresholdMm;

    const cResLine: LiveFormulaLine = {
      id: 'cres',
      label: t.bracket.equations.cRes,
      symbolic: 'y_Cres = y_crest + 0.38 · L_emb',
      substituted: `${output.alveolarCrestYMm.toFixed(2)} + 0.38 × ${output.embeddedRootMm.toFixed(2)} = ${output.cResYMm.toFixed(2)} mm`,
    };

    let mfSymbolic = 'M/F = (M_c + F_x · d_arm) / F_x';
    let mfSubstituted = `(${input.counterMomentCNmm.toFixed(0)} + ${output.fxCN.toFixed(1)}×${input.powerArmMm.toFixed(1)}) / ${safeFx.toFixed(1)} = ${output.effectiveMFRatioMm.toFixed(2)} mm`;
    let mNetSymbolic = 'M_net = F_x · d₀ − (M_c + F_x · d_arm)';
    let mNetSubstituted = `${output.fxCN.toFixed(1)}×${d0.toFixed(2)} − (${input.counterMomentCNmm.toFixed(0)} + ${output.fxCN.toFixed(1)}×${input.powerArmMm.toFixed(1)}) = ${output.netMomentCNmm.toFixed(1)} cN·mm`;

    if (applianceMode === 'tad') {
      const hookXMm = solverSpec.bracketXMm;
      const hookYMm = solverSpec.bracketYMm + input.powerArmMm;
      const appliedMoment = output.fxCN * d0 - output.netMomentCNmm;
      mfSymbolic = 'M/F = (F_x·d₀ − M_net) / F_x';
      mfSubstituted = `${appliedMoment.toFixed(0)} / ${safeFx.toFixed(1)} = ${output.effectiveMFRatioMm.toFixed(2)} mm (d₀ = ${d0.toFixed(2)} mm)`;
      mNetSymbolic = 'M_net = F_x(y_Cres − y_hook) + F_y·x_hook − M_c';
      mNetSubstituted = `${output.fxCN.toFixed(1)}×(${(output.cResYMm - hookYMm).toFixed(2)}) + ${output.fyApicalCN.toFixed(1)}×(${hookXMm.toFixed(2)}) − ${input.counterMomentCNmm.toFixed(0)} = ${output.netMomentCNmm.toFixed(1)} cN·mm`;
    } else if (applianceMode === 'aligner') {
      const eta = output.coupleEfficiency;
      mfSymbolic = 'M/F = (η_c·M_c + F_x·d_arm) / F_x';
      mfSubstituted = `(${eta.toFixed(2)}×${input.counterMomentCNmm.toFixed(0)} + ${output.fxCN.toFixed(1)}×${input.powerArmMm.toFixed(1)}) / ${safeFx.toFixed(1)} = ${output.effectiveMFRatioMm.toFixed(2)} mm`;
      mNetSymbolic = 'M_net = F_x · d₀ − (η_c·M_c + F_x · d_arm)';
      mNetSubstituted = `${output.fxCN.toFixed(1)}×${d0.toFixed(2)} − (${eta.toFixed(2)}×${input.counterMomentCNmm.toFixed(0)} + ${output.fxCN.toFixed(1)}×${input.powerArmMm.toFixed(1)}) = ${output.netMomentCNmm.toFixed(1)} cN·mm`;
    }

    const pdlAreaCm2 = solverSpec.healthyPdlAreaCm2 * Math.pow(boneRatio, 1.2);
    const radiusOfGyrationMm = 0.29 * output.embeddedRootMm;
    const pdlI = Math.max(pdlAreaCm2 * radiusOfGyrationMm * radiusOfGyrationMm, eps);

    let peakSample = output.pdlProfile[0]!;
    let peakVal = -Infinity;
    let isLingualPeak = true;
    for (const s of output.pdlProfile) {
      if (s.lingualStress > peakVal) {
        peakVal = s.lingualStress;
        peakSample = s;
        isLingualPeak = true;
      }
      if (s.labialStress > peakVal) {
        peakVal = s.labialStress;
        peakSample = s;
        isLingualPeak = false;
      }
    }

    const sign = isLingualPeak ? 1 : -1;
    const axialTerm = (sign * output.fxCN) / pdlAreaCm2;
    const bendTerm = (sign * output.netMomentCNmm * (output.cResYMm - peakSample.yMm)) / pdlI;
    const pdlLine: LiveFormulaLine = {
      id: 'pdl',
      label: t.bracket.equations.peakPdl,
      symbolic: isLingualPeak
        ? 'σ_max = F_x/A_PDL + M_net·(y_Cres − y*)/I_PDL'
        : 'σ_max = −F_x/A_PDL − M_net·(y_Cres − y*)/I_PDL',
      substituted: `${axialTerm.toFixed(1)} ${bendTerm >= 0 ? '+' : '−'} ${Math.abs(bendTerm).toFixed(1)} = ${output.peakCompressiveStress.toFixed(1)} cN/cm²`,
    };

    return [
      cResLine,
      { id: 'mf', label: t.bracket.equations.mfRatio, symbolic: mfSymbolic, substituted: mfSubstituted },
      { id: 'mnet', label: t.bracket.equations.netMoment, symbolic: mNetSymbolic, substituted: mNetSubstituted },
      pdlLine,
    ];
  }, [applianceMode, input, output, solverSpec, t.bracket.equations]);

  const handleApplianceChange = (nextMode: ApplianceMode) => {
    if (nextMode === 'tad') {
      onUpdate({
        applianceMode: 'tad',
        tadXMm,
        tadYMm,
      });
    } else if (nextMode === 'aligner') {
      onUpdate({
        applianceMode: 'aligner',
        attachmentEnabled,
      });
    } else {
      onUpdate({ applianceMode: 'bracket' });
    }
  };

  const applianceSwitchBlock = (
    <div className="flex flex-col gap-2">
      <StateSwitch
        label={term(t.bracket.controls.applianceMode)}
        value={applianceMode}
        onChange={handleApplianceChange}
        options={[
          { value: 'bracket', label: term(t.bracket.controls.appliances.bracket) },
          { value: 'tad', label: term(t.bracket.controls.appliances.tad) },
          { value: 'aligner', label: term(t.bracket.controls.appliances.aligner) },
        ]}
      />

      {applianceMode === 'aligner' && (
        <div className="flex flex-col gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--ink-secondary)]">
              {term(t.bracket.controls.attachmentLabel)}
            </span>
            <span
              data-testid="aligner-efficiency-badge"
              className={`font-mono tabular text-[11px] font-semibold px-1.5 py-0.5 rounded-[var(--radius-sm)] border ${
                attachmentEnabled
                  ? 'border-[var(--status-optimal)] text-[var(--status-optimal)] bg-[rgba(16,185,129,0.08)]'
                  : 'border-[var(--status-caution)] text-[var(--status-caution)] bg-[rgba(245,158,11,0.08)]'
              }`}
            >
              {`${term(t.bracket.controls.coupleEfficiencyLabel)}: ${output.coupleEfficiency.toFixed(2)}`}
            </span>
          </div>
          <StateSwitch
            value={attachmentEnabled ? 'on' : 'off'}
            onChange={(val) => onUpdate({ attachmentEnabled: val === 'on' })}
            options={[
              { value: 'on', label: term(t.bracket.controls.attachmentOn) },
              { value: 'off', label: term(t.bracket.controls.attachmentOff) },
            ]}
          />
        </div>
      )}
    </div>
  );

  const tadSlidersBlock = applianceMode === 'tad' && (
    <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-2.5">
      <PrecisionSlider
        label={term(t.bracket.controls.tadX)}
        symbol="X_TAD"
        value={tadXMm}
        min={3.5}
        max={9.5}
        step={0.1}
        decimals={1}
        unit="mm"
        defaultValue={BRACKET_APPLIANCE_DEFAULTS.tadXMm}
        onChange={(nextX) => onUpdate({ tadXMm: nextX })}
      />
      <PrecisionSlider
        label={term(t.bracket.controls.tadY)}
        symbol="Y_TAD"
        value={tadYMm}
        min={1.5}
        max={13.0}
        step={0.1}
        decimals={1}
        unit="mm"
        defaultValue={BRACKET_APPLIANCE_DEFAULTS.tadYMm}
        onChange={(nextY) => onUpdate({ tadYMm: nextY })}
      />
      {terminology === 'academic' && (
        <div
          data-testid="tad-telemetry-strip"
          className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--border-hairline)] font-mono tabular text-[11px] text-[var(--ink-secondary)]"
        >
          <span>{`${term(t.bracket.controls.tadDistance)}: ${output.tadDistanceMm?.toFixed(1) ?? '—'} mm`}</span>
          <span>{`${term(t.bracket.controls.effectiveAngle)}: ${output.effectiveAngleDeg > 0 ? '+' : ''}${output.effectiveAngleDeg.toFixed(1)}°`}</span>
        </div>
      )}
    </div>
  );

  const toothSelectorBlock = (
    <StateSwitch
      label={`${term(t.bracket.toothSelectorLabel)} · ${selectedToothLabel}`}
      value={repFdi}
      onChange={(fdi) => setSelectedToothFdi(fdi)}
      options={toothOptions}
    />
  );

  const perioSwitchBlock = (
    <StateSwitch
      label={term(t.bracket.controls.perioState)}
      value={input.perioState}
      onChange={(perioState) => onUpdate({ perioState })}
      options={[
        { value: 'healthy', label: term(t.bracket.controls.healthy) },
        { value: 'perio', label: term(t.bracket.controls.perio) },
      ]}
    />
  );

  const forceSlider = (
    <PrecisionSlider
      label={term(t.bracket.controls.force)}
      symbol="F"
      value={input.forceCN}
      min={25}
      max={200}
      step={5}
      unit="cN"
      defaultValue={DEFAULT_BRACKET_INPUT.forceCN}
      onChange={(forceCN) => onUpdate({ forceCN })}
    />
  );

  const boneSlider = (
    <PrecisionSlider
      label={term(t.bracket.controls.boneHeight)}
      symbol="B"
      value={input.boneHeightPct}
      min={40}
      max={100}
      step={1}
      unit="%"
      defaultValue={DEFAULT_BRACKET_INPUT.boneHeightPct}
      onChange={(boneHeightPct) => onUpdate({ boneHeightPct })}
    />
  );

  const technicalSlidersBlock = (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1">
        <PrecisionSlider
          label={term(t.bracket.controls.angle)}
          symbol="θ"
          value={applianceMode === 'tad' ? Number(output.effectiveAngleDeg.toFixed(1)) : input.angleDeg}
          min={-45}
          max={45}
          step={1}
          unit="°"
          defaultValue={DEFAULT_BRACKET_INPUT.angleDeg}
          disabled={applianceMode === 'tad'}
          onChange={(angleDeg) => onUpdate({ angleDeg })}
        />
        {applianceMode === 'tad' && (
          <p className="m-0 text-[11px] text-[var(--ink-muted)]">
            {term(t.bracket.controls.angleDerivedByTad)}
          </p>
        )}
      </div>
      <PrecisionSlider
        label={term(t.bracket.controls.powerArm)}
        symbol="d_arm"
        value={input.powerArmMm}
        min={0}
        max={10}
        step={0.5}
        decimals={1}
        unit="mm"
        defaultValue={DEFAULT_BRACKET_INPUT.powerArmMm}
        onChange={(powerArmMm) => onUpdate({ powerArmMm })}
      />
      <PrecisionSlider
        label={term(t.bracket.controls.counterMoment)}
        symbol="M_c"
        value={input.counterMomentCNmm}
        min={0}
        max={1500}
        step={10}
        unit="cN·mm"
        defaultValue={DEFAULT_BRACKET_INPUT.counterMomentCNmm}
        onChange={(counterMomentCNmm) => onUpdate({ counterMomentCNmm })}
      />
    </div>
  );

  const isPatient = terminology === 'patient';

  return (
    <Dock onReset={resetBracket}>
      {/* 2x2 Live Biomechanical Telemetry Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <ReadoutTile
          label={term(t.bracket.readouts.mfRatio)}
          value={output.effectiveMFRatioMm.toFixed(1)}
          unit="mm"
          status={mfStatus}
        />
        <ReadoutTile
          label={term(t.bracket.readouts.movementType)}
          value={term(t.bracket.shortMovements[output.movementType])}
          status={MOVEMENT_STATUS[output.movementType]}
        />
        <ReadoutTile
          label={term(t.bracket.readouts.cResShift)}
          value={shiftFormatted}
          unit="mm"
          status={shiftStatus}
        />
        <ReadoutTile
          label={term(t.bracket.readouts.peakStress)}
          value={Math.round(output.peakCompressiveStress)}
          unit="cN/cm²"
          status={STRESS_STATUS[output.stressZone]}
        />
      </div>

      {isPatient ? (
        <>
          {/* F1 Patient Mode: Spotlighted Core Controls */}
          {applianceSwitchBlock}
          {perioSwitchBlock}

          <div className="flex flex-col gap-2.5">
            {forceSlider}
            {boneSlider}
          </div>

          {/* F1 Reassuring 2-Sentence Patient Clinical Summary Card */}
          <section
            data-testid="patient-summary-card"
            className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 flex flex-col gap-1.5"
          >
            <h2 className="font-display text-[15px] font-semibold text-[var(--ink-primary)] tracking-[-0.01em] m-0">
              {t.shell.pedagogy.patientSummaryLabel}
            </h2>
            <p className="m-0 text-[12.5px] leading-[1.55] text-[var(--ink-secondary)]">
              {t.bracket.patientSummary.appliances[applianceMode]}{' '}
              {t.bracket.patientSummary.stress[output.stressZone]}
              {input.boneHeightPct < 85 ? ` ${t.bracket.patientSummary.boneLossNote}` : ''}
            </p>
          </section>

          {/* F1 Collapsed-by-Default Advanced Controls Drawer */}
          <section
            data-testid="advanced-settings-drawer"
            className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5"
          >
            <button
              type="button"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              aria-expanded={advancedOpen}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--ink-secondary)]">
                {t.shell.pedagogy.advancedSettings}
              </span>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                className={`text-[var(--ink-secondary)] transition-transform duration-150 ${
                  advancedOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {advancedOpen && (
              <div className="mt-3 flex flex-col gap-3">
                {toothSelectorBlock}
                {tadSlidersBlock}
                {technicalSlidersBlock}
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          {/* Academic Mode: 100% of Controls Immediately Visible */}
          {applianceSwitchBlock}
          {tadSlidersBlock}
          {toothSelectorBlock}
          {perioSwitchBlock}

          <div className="flex flex-col gap-2.5">
            {forceSlider}
            {technicalSlidersBlock}
            {boneSlider}
          </div>

          {/* F3 Live Equation Inspector Drawer (hidden automatically in Patient Mode) */}
          <LiveFormulaDrawer lines={formulaLines} />
        </>
      )}

      {/* Dynamic Professor's Clinical Pearl */}
      <ClinicalPearlDrawer>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-primary)]">
              {term(t.bracket.movements[output.movementType])}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono tabular text-[11px] font-medium text-[var(--ink-secondary)]">
              {`${term(t.bracket.stressZones[output.stressZone])} · ${output.translationThresholdMm.toFixed(1)} mm d₀`}
            </span>
          </div>
          <p className="m-0">{term(t.bracket.pearls.movements[output.movementType])}</p>
          <p className="m-0">{term(t.bracket.pearls.stress[output.stressZone])}</p>
          <p className="m-0">{bonePearl}</p>
        </div>
      </ClinicalPearlDrawer>
    </Dock>
  );
}
