import {
  BRACKET_REPRESENTATIVE_FDIS,
  formatToothCode,
  getBracketRepresentativeFdi,
  getToothByFdi,
} from '../../../anatomy/dentalNomenclature';
import type { BracketInput, BracketOutput } from '../../../engine/types';
import { DEFAULT_BRACKET_INPUT, useSimStore } from '../../../store/useSimStore';
import { useT } from '../../../i18n';
import { Dock } from '../../shell/Dock';
import { ReadoutTile, type ReadoutStatus } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';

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

  const selectedTooth = getToothByFdi(selectedToothFdi);
  const repFdi = getBracketRepresentativeFdi(selectedToothFdi);
  const selectedToothLabel = selectedTooth.name[locale][terminology];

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

      {/* Representative Tooth Selector (11–14) */}
      <StateSwitch
        label={`${term(t.bracket.toothSelectorLabel)} · ${selectedToothLabel}`}
        value={repFdi}
        onChange={(fdi) => setSelectedToothFdi(fdi)}
        options={toothOptions}
      />

      {/* Periodontal Status Switch */}
      <StateSwitch
        label={term(t.bracket.controls.perioState)}
        value={input.perioState}
        onChange={(perioState) => onUpdate({ perioState })}
        options={[
          { value: 'healthy', label: term(t.bracket.controls.healthy) },
          { value: 'perio', label: term(t.bracket.controls.perio) },
        ]}
      />

      {/* 5 Precision Control Sliders */}
      <div className="flex flex-col gap-2.5">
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
        <PrecisionSlider
          label={term(t.bracket.controls.angle)}
          symbol="θ"
          value={input.angleDeg}
          min={-45}
          max={45}
          step={1}
          unit="°"
          defaultValue={DEFAULT_BRACKET_INPUT.angleDeg}
          onChange={(angleDeg) => onUpdate({ angleDeg })}
        />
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
      </div>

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
