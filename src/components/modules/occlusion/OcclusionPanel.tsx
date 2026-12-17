import type { OcclusionInput, OcclusionOutput } from '../../../engine/types';
import { useT } from '../../../i18n';
import { DEFAULT_OCCLUSION_INPUT, useSimStore } from '../../../store/useSimStore';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ReadoutTile, type ReadoutStatus } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';
import { Dock } from '../../shell/Dock';

interface OcclusionPanelProps {
  input: OcclusionInput;
  output: OcclusionOutput;
}

export function OcclusionPanel({ input, output }: OcclusionPanelProps) {
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const { t, term } = useT();

  const clearanceStatus: ReadoutStatus =
    output.balanceStatus === 'optimal'
      ? 'optimal'
      : output.balanceStatus === 'interference'
        ? 'danger'
        : 'caution';

  const hanauStatus: ReadoutStatus =
    output.hasInterference
      ? 'danger'
      : Math.abs(output.hanauDeltaDeg) <= 3.0
        ? 'optimal'
        : 'neutral';

  const getBalanceStatusLabel = (): string => {
    if (input.protrusionPct <= 10 && output.balanceStatus === 'optimal') {
      return term(t.occlusion.statusLabels.optimalRest);
    }
    if (output.balanceStatus === 'interference') {
      return term(t.occlusion.statusLabels.interference);
    }
    if (output.balanceStatus === 'optimal') {
      if (input.scheme === 'canine_guided') return term(t.occlusion.statusLabels.optimalCanine);
      if (input.scheme === 'group_function') return term(t.occlusion.statusLabels.optimalGroup);
      return term(t.occlusion.statusLabels.optimalBalanced);
    }

    // disclusion_gap mapped to scheme-appropriate clinical copy
    if (input.scheme === 'canine_guided') {
      return term(t.occlusion.statusLabels.canineSuboptimal);
    }
    if (input.scheme === 'group_function') {
      return output.posteriorClearanceMm < 0.2
        ? term(t.occlusion.statusLabels.groupLow)
        : term(t.occlusion.statusLabels.groupHigh);
    }
    return term(t.occlusion.statusLabels.balancedGap);
  };

  const getSchemePearl = (): string => {
    if (input.scheme === 'canine_guided') return term(t.occlusion.pearls.schemeCanine);
    if (input.scheme === 'group_function') return term(t.occlusion.pearls.schemeGroup);
    return term(t.occlusion.pearls.schemeBalanced);
  };

  const liftStatus: ReadoutStatus =
    output.hasInterference || output.anteriorLiftFulcrumMm > 0 ? 'danger' : 'optimal';

  return (
    <Dock onReset={resetOcclusion}>
      {/* 2x2 Live Telemetry Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <ReadoutTile
          label={term(t.occlusion.readouts.clearance)}
          value={`${output.posteriorClearanceMm >= 0 ? '+' : ''}${output.posteriorClearanceMm.toFixed(2)}`}
          unit="mm"
          status={clearanceStatus}
        />
        <ReadoutTile
          label={term(t.occlusion.readouts.hanauDelta)}
          value={`${output.hanauDeltaDeg >= 0 ? '+' : ''}${output.hanauDeltaDeg.toFixed(1)}`}
          unit="°"
          status={hanauStatus}
        />
        <ReadoutTile
          label={term(t.occlusion.readouts.balanceStatus)}
          value={getBalanceStatusLabel()}
          status={clearanceStatus}
        />
        <ReadoutTile
          label={term(t.occlusion.readouts.interferenceLift)}
          value={
            output.anteriorLiftFulcrumMm > 0
              ? `+${output.anteriorLiftFulcrumMm.toFixed(2)}`
              : '0.00'
          }
          unit="mm"
          status={liftStatus}
        />
      </div>

      {/* 3-Way Occlusal Scheme Switch */}
      <StateSwitch
        label={term(t.occlusion.controls.scheme)}
        value={input.scheme}
        onChange={(scheme) => updateOcclusion({ scheme })}
        options={[
          { value: 'canine_guided', label: term(t.occlusion.controls.canineGuided) },
          { value: 'group_function', label: term(t.occlusion.controls.groupFunction) },
          { value: 'bilateral_balanced', label: term(t.occlusion.controls.bilateralBalanced) },
        ]}
      />

      {/* 6 Precision Sliders */}
      <div className="flex flex-col gap-2.5">
        <PrecisionSlider
          label={term(t.occlusion.controls.protrusionPct)}
          symbol="p"
          value={input.protrusionPct}
          min={0}
          max={100}
          step={1}
          unit="%"
          decimals={0}
          defaultValue={DEFAULT_OCCLUSION_INPUT.protrusionPct}
          onChange={(protrusionPct) => updateOcclusion({ protrusionPct })}
        />
        <PrecisionSlider
          label={term(t.occlusion.controls.condylarGuidance)}
          symbol="CG"
          value={input.condylarGuidanceDeg}
          min={20}
          max={50}
          step={1}
          unit="°"
          decimals={0}
          defaultValue={DEFAULT_OCCLUSION_INPUT.condylarGuidanceDeg}
          onChange={(condylarGuidanceDeg) => updateOcclusion({ condylarGuidanceDeg })}
        />
        <PrecisionSlider
          label={term(t.occlusion.controls.incisalGuidance)}
          symbol="IG"
          value={input.incisalGuidanceDeg}
          min={0}
          max={45}
          step={1}
          unit="°"
          decimals={0}
          defaultValue={DEFAULT_OCCLUSION_INPUT.incisalGuidanceDeg}
          onChange={(incisalGuidanceDeg) => updateOcclusion({ incisalGuidanceDeg })}
        />
        <PrecisionSlider
          label={term(t.occlusion.controls.occlusalPlane)}
          symbol="OP"
          value={input.occlusalPlaneDeg}
          min={-5}
          max={15}
          step={1}
          unit="°"
          decimals={0}
          defaultValue={DEFAULT_OCCLUSION_INPUT.occlusalPlaneDeg}
          onChange={(occlusalPlaneDeg) => updateOcclusion({ occlusalPlaneDeg })}
        />
        <PrecisionSlider
          label={term(t.occlusion.controls.cuspInclination)}
          symbol="CH"
          value={input.cuspInclinationDeg}
          min={0}
          max={33}
          step={1}
          unit="°"
          decimals={0}
          defaultValue={DEFAULT_OCCLUSION_INPUT.cuspInclinationDeg}
          onChange={(cuspInclinationDeg) => updateOcclusion({ cuspInclinationDeg })}
        />
        <PrecisionSlider
          label={term(t.occlusion.controls.curveOfSpee)}
          symbol="CS"
          value={input.curveOfSpeeMm}
          min={0}
          max={4}
          step={0.1}
          unit="mm"
          decimals={1}
          defaultValue={DEFAULT_OCCLUSION_INPUT.curveOfSpeeMm}
          onChange={(curveOfSpeeMm) => updateOcclusion({ curveOfSpeeMm })}
        />
      </div>

      {/* Dynamic Clinical Pearl */}
      <ClinicalPearlDrawer>
        <div className="flex flex-col gap-1.5">
          <p>{term(t.occlusion.pearls.quintSummary)}</p>
          <p>
            {output.hasInterference || output.posteriorClearanceMm < -0.10
              ? term(t.occlusion.pearls.interferenceActive)
              : term(t.occlusion.pearls.christensenActive)}
          </p>
          <p className="font-medium text-[var(--ink-primary)]">{getSchemePearl()}</p>
        </div>
      </ClinicalPearlDrawer>
    </Dock>
  );
}
