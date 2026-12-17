import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type {
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionLateralOutput,
  OcclusionOutput,
  OcclusionPlaneView,
} from '../../../engine/types';
import { useT } from '../../../i18n';
import {
  DEFAULT_OCCLUSION_INPUT,
  DEFAULT_OCCLUSION_LATERAL_INPUT,
  useSimStore,
} from '../../../store/useSimStore';
import { PrecisionSlider } from '../../controls/PrecisionSlider';
import { ReadoutTile, type ReadoutStatus } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';
import { LiveFormulaDrawer, type LiveFormulaLine } from '../../pedagogy/LiveFormulaDrawer';
import { Dock } from '../../shell/Dock';

interface OcclusionPanelProps {
  plane: OcclusionPlaneView;
  input: OcclusionInput;
  output: OcclusionOutput;
  lateralInput: OcclusionLateralInput;
  lateralOutput: OcclusionLateralOutput;
}

export function OcclusionPanel({
  plane,
  input,
  output,
  lateralInput,
  lateralOutput,
}: OcclusionPanelProps) {
  const setOcclusionPlane = useSimStore((s) => s.setOcclusionPlane);
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const updateOcclusionLateral = useSimStore((s) => s.updateOcclusionLateral);
  const resetOcclusionLateral = useSimStore((s) => s.resetOcclusionLateral);
  const { t, term, terminology } = useT();

  const [advancedOpen, setAdvancedOpen] = useState(false);

  const isFrontal = plane === 'frontal';
  const isPatient = terminology === 'patient';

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

  const liftStatus: ReadoutStatus =
    output.hasInterference || output.anteriorLiftFulcrumMm > 0 ? 'danger' : 'optimal';

  const workingStatus: ReadoutStatus = lateralOutput.hasWorkingInterference
    ? 'danger'
    : lateralOutput.lateralExcursionMm <= 0.1 ||
        lateralOutput.workingMolarClearanceMm >= 0.3 ||
        (lateralInput.scheme === 'group_function' && lateralOutput.workingMolarClearanceMm >= 0) ||
        (lateralInput.scheme === 'bilateral_balanced' &&
          Math.abs(lateralOutput.workingMolarClearanceMm) <= 0.15)
      ? 'optimal'
      : 'caution';

  const balancingStatus: ReadoutStatus = lateralOutput.hasBalancingInterference
    ? 'danger'
    : lateralOutput.balanceStatus === 'optimal'
      ? 'optimal'
      : 'caution';

  const patternStatus: ReadoutStatus = lateralOutput.hasBalancingInterference
    ? 'danger'
    : lateralOutput.hasWorkingInterference
      ? 'danger'
      : lateralOutput.balanceStatus === 'optimal'
        ? 'optimal'
        : 'caution';

  const balDepthStatus: ReadoutStatus =
    lateralOutput.hasBalancingInterference || lateralOutput.balancingCollisionDepthMm > 0
      ? 'danger'
      : 'optimal';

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

  const activeScheme = isFrontal ? lateralInput.scheme : input.scheme;

  const getSchemePearl = (): string => {
    if (activeScheme === 'canine_guided') return term(t.occlusion.pearls.schemeCanine);
    if (activeScheme === 'group_function') return term(t.occlusion.pearls.schemeGroup);
    return term(t.occlusion.pearls.schemeBalanced);
  };

  const patientSummaryText = (() => {
    if (isFrontal) {
      if (lateralOutput.hasBalancingInterference || lateralOutput.hasWorkingInterference) {
        return t.occlusion.patientSummary.frontalInterference;
      }
      if (lateralInput.scheme === 'bilateral_balanced') {
        return t.occlusion.patientSummary.frontalBalanced;
      }
      return t.occlusion.patientSummary.frontalOptimal;
    }
    if (output.hasInterference || output.posteriorClearanceMm < -0.1) {
      return t.occlusion.patientSummary.sagittalInterference;
    }
    if (input.scheme === 'bilateral_balanced') {
      return t.occlusion.patientSummary.sagittalBalanced;
    }
    return t.occlusion.patientSummary.sagittalOptimal;
  })();

  const formulaLines: LiveFormulaLine[] = (() => {
    if (isFrontal) {
      const ch = lateralInput.cuspInclinationDeg;
      const beta = lateralInput.bennettAngleDeg;
      const thetaBal = ch + 0.45 * beta;
      const L = lateralOutput.lateralExcursionMm;
      const cgs = lateralInput.canineGuidanceSlopeDeg;
      const cg = lateralInput.condylarGuidanceDeg;
      const balScale = lateralInput.scheme === 'bilateral_balanced' ? ' · 0.45' : '';
      return [
        {
          id: 'theta-bal',
          label: t.occlusion.formulas.effectiveBalSlope,
          symbolic: 'θ_bal = CH + 0.45·β',
          substituted: `θ_bal = ${ch.toFixed(0)}° + 0.45·${beta.toFixed(0)}° = ${thetaBal.toFixed(1)}°`,
        },
        {
          id: 'bal-clearance',
          label: t.occlusion.formulas.balancingClearance,
          symbolic: `C_bal = L·[0.45·tan(CGS) + 0.55·tan(CG) − tan(θ_bal)]${balScale}`,
          substituted: `C_bal = ${L.toFixed(1)}·[0.45·tan(${cgs}°) + 0.55·tan(${cg}°) − tan(${thetaBal.toFixed(1)}°)]${balScale} = ${lateralOutput.nonWorkingClearanceMm >= 0 ? '+' : ''}${lateralOutput.nonWorkingClearanceMm.toFixed(2)} mm`,
        },
        {
          id: 'work-clearance',
          label: t.occlusion.formulas.workingClearance,
          symbolic: 'C_work = L·[tan(CGS) − tan(CH)]·k_scheme',
          substituted: `C_work (${L.toFixed(1)} mm, ${cgs}° vs ${ch}°) = ${lateralOutput.workingMolarClearanceMm >= 0 ? '+' : ''}${lateralOutput.workingMolarClearanceMm.toFixed(2)} mm`,
        },
      ];
    }

    const cg = input.condylarGuidanceDeg;
    const ig = input.incisalGuidanceDeg;
    const ch = input.cuspInclinationDeg;
    const op = input.occlusalPlaneDeg;
    const cs = input.curveOfSpeeMm;
    const thetaComp = Math.max(0, ch + 0.7 * op + 4.5 * cs);
    return [
      {
        id: 'hanau-delta',
        label: t.occlusion.formulas.hanauDelta,
        symbolic: 'Δ = (0.55·CG + 0.45·IG) − (CH + 0.7·OP + 4.5·CS)',
        substituted: `Δ = (0.55·${cg} + 0.45·${ig}) − (${ch} + 0.7·${op} + 4.5·${cs.toFixed(1)}) = ${output.hanauDeltaDeg >= 0 ? '+' : ''}${output.hanauDeltaDeg.toFixed(1)}°`,
      },
      {
        id: 'post-clearance',
        label: t.occlusion.formulas.posteriorClearance,
        symbolic: 'C = x·[0.55·tan(CG) + 0.45·tan(IG) − tan(θ_comp)]',
        substituted: `C = ${output.protrusionMm.toFixed(1)}·[0.55·tan(${cg}°) + 0.45·tan(${ig}°) − tan(${thetaComp.toFixed(1)}°)] = ${output.posteriorClearanceMm >= 0 ? '+' : ''}${output.posteriorClearanceMm.toFixed(2)} mm`,
      },
    ];
  })();

  const technicalSliders = isFrontal ? (
    <div className="flex flex-col gap-2.5">
      <PrecisionSlider
        label={term(t.occlusion.controls.canineGuidanceSlope)}
        symbol="CGS"
        value={lateralInput.canineGuidanceSlopeDeg}
        min={25}
        max={65}
        step={1}
        unit="°"
        decimals={0}
        defaultValue={DEFAULT_OCCLUSION_LATERAL_INPUT.canineGuidanceSlopeDeg}
        onChange={(canineGuidanceSlopeDeg) =>
          updateOcclusionLateral({ canineGuidanceSlopeDeg })
        }
      />
      <PrecisionSlider
        label={term(t.occlusion.controls.bennettAngle)}
        symbol="β"
        value={lateralInput.bennettAngleDeg}
        min={5}
        max={25}
        step={1}
        unit="°"
        decimals={0}
        defaultValue={DEFAULT_OCCLUSION_LATERAL_INPUT.bennettAngleDeg}
        onChange={(bennettAngleDeg) => updateOcclusionLateral({ bennettAngleDeg })}
      />
      <PrecisionSlider
        label={term(t.occlusion.controls.cuspInclination)}
        symbol="CH"
        value={lateralInput.cuspInclinationDeg}
        min={0}
        max={33}
        step={1}
        unit="°"
        decimals={0}
        defaultValue={DEFAULT_OCCLUSION_LATERAL_INPUT.cuspInclinationDeg}
        onChange={(cuspInclinationDeg) => updateOcclusionLateral({ cuspInclinationDeg })}
      />
      <PrecisionSlider
        label={term(t.occlusion.controls.condylarGuidance)}
        symbol="CG"
        value={lateralInput.condylarGuidanceDeg}
        min={20}
        max={50}
        step={1}
        unit="°"
        decimals={0}
        defaultValue={DEFAULT_OCCLUSION_LATERAL_INPUT.condylarGuidanceDeg}
        onChange={(condylarGuidanceDeg) => updateOcclusionLateral({ condylarGuidanceDeg })}
      />
    </div>
  ) : (
    <div className="flex flex-col gap-2.5">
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
  );

  return (
    <Dock onReset={isFrontal ? resetOcclusionLateral : resetOcclusion}>
      {/* Plane Switch: Sagittal (Protrusive) | Frontal (Lateral) */}
      <StateSwitch
        label={term(t.occlusion.planeSwitch.label)}
        value={plane}
        onChange={setOcclusionPlane}
        options={[
          { value: 'sagittal', label: term(t.occlusion.planeSwitch.sagittal) },
          { value: 'frontal', label: term(t.occlusion.planeSwitch.frontal) },
        ]}
      />

      {/* 2x2 Live Telemetry Grid */}
      {isFrontal ? (
        <div className="grid grid-cols-2 gap-2.5">
          <ReadoutTile
            label={term(t.occlusion.readouts.workingClearance)}
            value={`${lateralOutput.workingMolarClearanceMm >= 0 ? '+' : ''}${lateralOutput.workingMolarClearanceMm.toFixed(2)}`}
            unit="mm"
            status={workingStatus}
          />
          <ReadoutTile
            label={term(t.occlusion.readouts.balancingClearance)}
            value={`${lateralOutput.nonWorkingClearanceMm >= 0 ? '+' : ''}${lateralOutput.nonWorkingClearanceMm.toFixed(2)}`}
            unit="mm"
            status={balancingStatus}
          />
          <ReadoutTile
            label={term(t.occlusion.readouts.workingPattern)}
            value={term(t.occlusion.lateralPatterns[lateralOutput.workingContactPattern])}
            status={patternStatus}
          />
          <ReadoutTile
            label={term(t.occlusion.readouts.balancingDepth)}
            value={
              lateralOutput.balancingCollisionDepthMm > 0
                ? `-${lateralOutput.balancingCollisionDepthMm.toFixed(2)}`
                : '0.00'
            }
            unit="mm"
            status={balDepthStatus}
          />
        </div>
      ) : (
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
      )}

      {/* 3-Way Occlusal Scheme Switch */}
      <StateSwitch
        label={term(t.occlusion.controls.scheme)}
        value={activeScheme}
        onChange={(scheme) =>
          isFrontal ? updateOcclusionLateral({ scheme }) : updateOcclusion({ scheme })
        }
        options={[
          { value: 'canine_guided', label: term(t.occlusion.controls.canineGuided) },
          { value: 'group_function', label: term(t.occlusion.controls.groupFunction) },
          { value: 'bilateral_balanced', label: term(t.occlusion.controls.bilateralBalanced) },
        ]}
      />

      {/* Primary Excursion Slider */}
      <div className="flex flex-col gap-2.5">
        {isFrontal ? (
          <PrecisionSlider
            label={term(t.occlusion.controls.lateralExcursion)}
            symbol="L"
            value={lateralInput.lateralExcursionMm}
            min={0}
            max={5}
            step={0.1}
            unit="mm"
            decimals={1}
            defaultValue={DEFAULT_OCCLUSION_LATERAL_INPUT.lateralExcursionMm}
            onChange={(lateralExcursionMm) => updateOcclusionLateral({ lateralExcursionMm })}
          />
        ) : (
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
        )}

        {/* Academic Mode: all technical determinant sliders visible immediately */}
        {!isPatient && technicalSliders}
      </div>

      {/* Patient Mode (F1): Reassuring Summary Card + Collapsed-by-default Advanced Controls Drawer */}
      {isPatient && (
        <>
          <section
            data-testid="patient-summary-card"
            className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 flex flex-col gap-1.5"
          >
            <h2 className="font-display text-[14.5px] font-semibold text-[var(--ink-primary)] tracking-[-0.01em] m-0">
              {t.shell.pedagogy.patientSummaryLabel}
            </h2>
            <p className="text-[12.5px] leading-[1.55] text-[var(--ink-secondary)] m-0">
              {patientSummaryText}
            </p>
          </section>

          <section
            data-testid="patient-advanced-drawer"
            className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3"
          >
            <button
              type="button"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              aria-expanded={advancedOpen}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="text-[12px] font-medium text-[var(--ink-primary)]">
                {t.shell.pedagogy.advancedSettings}
              </span>
              <ChevronDown
                size={15}
                strokeWidth={1.5}
                className={`text-[var(--ink-secondary)] shrink-0 transition-transform duration-150 ${
                  advancedOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {advancedOpen && <div className="mt-3">{technicalSliders}</div>}
          </section>
        </>
      )}

      {/* F3 Live Equation Inspector Drawer (hidden automatically in patient mode) */}
      <LiveFormulaDrawer lines={formulaLines} />

      {/* Dynamic Clinical Pearl */}
      <ClinicalPearlDrawer>
        {isFrontal ? (
          <div className="flex flex-col gap-1.5">
            <p className="m-0">{term(t.occlusion.pearls.lateralSummary)}</p>
            <p className="m-0">
              {lateralOutput.hasBalancingInterference
                ? term(t.occlusion.pearls.lateralBalancingInterference)
                : lateralOutput.hasWorkingInterference
                  ? term(t.occlusion.pearls.lateralWorkingInterference)
                  : term(t.occlusion.pearls.lateralHealthy)}
            </p>
            <p className="m-0 font-medium text-[var(--ink-primary)]">{getSchemePearl()}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <p className="m-0">{term(t.occlusion.pearls.quintSummary)}</p>
            <p className="m-0">
              {output.hasInterference || output.posteriorClearanceMm < -0.1
                ? term(t.occlusion.pearls.interferenceActive)
                : term(t.occlusion.pearls.christensenActive)}
            </p>
            <p className="m-0 font-medium text-[var(--ink-primary)]">{getSchemePearl()}</p>
          </div>
        )}
      </ClinicalPearlDrawer>
    </Dock>
  );
}
