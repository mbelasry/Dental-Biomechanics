import type {
  BracketInput,
  BracketOutput,
  PdlStressSample,
  PdlStressZone,
  PeriodontalState,
  ToothMovementType,
} from './types';

const EPS = 1e-4;

const ROOT_LENGTH_MM = 13.0;
const BRACKET_Y_MM = -4.5;
const HEALTHY_EMBEDDED_ROOT_MM = 11.5;
const HEALTHY_PDL_AREA_CM2 = 1.2;
const HEALTHY_CRES_Y_MM = 5.87;
const PDL_SAMPLE_COUNT = 16;

export const BRACKET_DEFAULTS: BracketInput = {
  forceCN: 100,
  angleDeg: 0,
  powerArmMm: 0,
  counterMomentCNmm: 0,
  boneHeightPct: 100,
  perioState: 'healthy',
};

function finiteOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function sanitizePerioState(value: unknown, fallback: PeriodontalState): PeriodontalState {
  return value === 'healthy' || value === 'perio' ? value : fallback;
}

export function clampBracketInput(input: Partial<BracketInput>): BracketInput {
  const safeInput = input ?? {};
  return {
    forceCN: clamp(finiteOr(safeInput.forceCN, BRACKET_DEFAULTS.forceCN), 25, 200),
    angleDeg: clamp(finiteOr(safeInput.angleDeg, BRACKET_DEFAULTS.angleDeg), -45, 45),
    powerArmMm: clamp(finiteOr(safeInput.powerArmMm, BRACKET_DEFAULTS.powerArmMm), 0, 10),
    counterMomentCNmm: clamp(
      finiteOr(safeInput.counterMomentCNmm, BRACKET_DEFAULTS.counterMomentCNmm),
      0,
      1500,
    ),
    boneHeightPct: clamp(
      finiteOr(safeInput.boneHeightPct, BRACKET_DEFAULTS.boneHeightPct),
      40,
      100,
    ),
    perioState: sanitizePerioState(safeInput.perioState, BRACKET_DEFAULTS.perioState),
  };
}

function classifyMovementType(rho: number): ToothMovementType {
  if (rho < 0.35) return 'uncontrolled_tipping';
  if (rho < 0.85) return 'controlled_tipping';
  if (rho <= 1.15) return 'bodily_translation';
  return 'root_torque';
}

function classifyStressZone(peakCompressiveStress: number): PdlStressZone {
  if (peakCompressiveStress < 15) return 'light';
  if (peakCompressiveStress <= 80) return 'optimal';
  if (peakCompressiveStress <= 140) return 'caution';
  return 'hyalinization';
}

export function solveBracket(rawInput: BracketInput): BracketOutput {
  const input = clampBracketInput(rawInput);

  const boneRatio = input.boneHeightPct / 100;
  const embeddedRootMm = HEALTHY_EMBEDDED_ROOT_MM * boneRatio;
  const alveolarCrestYMm = ROOT_LENGTH_MM - embeddedRootMm;
  const cResYMm = alveolarCrestYMm + 0.38 * embeddedRootMm;
  const cResShiftFromHealthyMm = cResYMm - HEALTHY_CRES_Y_MM;

  const thetaRad = (input.angleDeg * Math.PI) / 180;
  const fxCN = input.forceCN * Math.cos(thetaRad);
  const fyApicalCN = -input.forceCN * Math.sin(thetaRad);

  const translationThresholdMm = cResYMm - BRACKET_Y_MM;
  const appliedMomentCNmm = input.counterMomentCNmm + fxCN * input.powerArmMm;
  const safeFxCN = Math.max(fxCN, EPS);
  const effectiveMFRatioMm = appliedMomentCNmm / safeFxCN;
  const netMomentCNmm = fxCN * translationThresholdMm - appliedMomentCNmm;

  const rho = appliedMomentCNmm / Math.max(fxCN * translationThresholdMm, EPS);
  const movementType = classifyMovementType(rho);

  const radiusOfGyrationMm = 0.29 * embeddedRootMm;
  const netMomentPerForceMm = netMomentCNmm / safeFxCN;

  const cRotYMm =
    movementType === 'bodily_translation' || Math.abs(netMomentPerForceMm) <= 0.25
      ? null
      : cResYMm + (radiusOfGyrationMm * radiusOfGyrationMm) / netMomentPerForceMm;

  const pdlAreaCm2 = HEALTHY_PDL_AREA_CM2 * Math.pow(boneRatio, 1.2);
  const pdlMomentOfInertia = Math.max(
    pdlAreaCm2 * radiusOfGyrationMm * radiusOfGyrationMm,
    EPS,
  );

  const pdlProfile: PdlStressSample[] = [];
  for (let i = 0; i < PDL_SAMPLE_COUNT; i++) {
    const yMm =
      alveolarCrestYMm + (i / (PDL_SAMPLE_COUNT - 1)) * (ROOT_LENGTH_MM - alveolarCrestYMm);
    const lingualStress =
      fxCN / pdlAreaCm2 + (netMomentCNmm * (cResYMm - yMm)) / pdlMomentOfInertia;
    const labialStress = -lingualStress;
    pdlProfile.push({ yMm, lingualStress, labialStress });
  }

  const peakCompressiveStress = pdlProfile.reduce(
    (maxStress, sample) =>
      Math.max(maxStress, sample.lingualStress, sample.labialStress),
    0,
  );
  const stressZone = classifyStressZone(peakCompressiveStress);

  const previewDisplacementDeg = clamp(netMomentCNmm / 120, -14, 14);
  const previewTranslationMm = clamp(
    (fxCN / 100) * (100 / input.boneHeightPct) * 1.2,
    0,
    3.5,
  );

  return {
    embeddedRootMm,
    alveolarCrestYMm,
    cResYMm,
    cResShiftFromHealthyMm,
    cRotYMm,
    fxCN,
    fyApicalCN,
    effectiveMFRatioMm,
    translationThresholdMm,
    netMomentCNmm,
    movementType,
    peakCompressiveStress,
    stressZone,
    pdlProfile,
    previewDisplacementDeg,
    previewTranslationMm,
  };
}
