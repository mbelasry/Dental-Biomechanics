import type {
  ApplianceMode,
  BracketInput,
  BracketOutput,
  PdlStressSample,
  PdlStressZone,
  PeriodontalState,
  ToothMovementType,
} from './types';

const EPS = 1e-4;
const PDL_SAMPLE_COUNT = 16;

export type BracketRepresentativeFdi = '11' | '12' | '13' | '14' | '16';

export interface BracketToothSpec {
  fdi: BracketRepresentativeFdi;
  crownHeightMm: number;
  rootLengthMm: number;
  bracketXMm: number;
  bracketYMm: number;
  healthyCrestYMm: number;
  healthyPdlAreaCm2: number;
  rootCount: 1 | 2;
  healthyEmbeddedRootMm: number;
  healthyCResYMm: number;
}

function makeBracketToothSpec(
  fdi: BracketRepresentativeFdi,
  crownHeightMm: number,
  rootLengthMm: number,
  bracketXMm: number,
  bracketYMm: number,
  healthyCrestYMm: number,
  healthyPdlAreaCm2: number,
  rootCount: 1 | 2,
): BracketToothSpec {
  const healthyEmbeddedRootMm = rootLengthMm - healthyCrestYMm;
  const healthyCResYMm = healthyCrestYMm + 0.38 * healthyEmbeddedRootMm;
  return {
    fdi,
    crownHeightMm,
    rootLengthMm,
    bracketXMm,
    bracketYMm,
    healthyCrestYMm,
    healthyPdlAreaCm2,
    rootCount,
    healthyEmbeddedRootMm,
    healthyCResYMm,
  };
}

export const BRACKET_TOOTH_SPECS: Record<BracketRepresentativeFdi, BracketToothSpec> = {
  '11': makeBracketToothSpec('11', 10.5, 13.0, -3.8, -4.5, 1.5, 1.2, 1),
  '12': makeBracketToothSpec('12', 9.0, 13.0, -3.25, -3.9, 1.5, 0.95, 1),
  '13': makeBracketToothSpec('13', 10.0, 17.0, -4.15, -4.3, 1.5, 1.55, 1),
  '14': makeBracketToothSpec('14', 8.5, 14.0, -4.25, -3.7, 1.5, 1.45, 2),
  '16': makeBracketToothSpec('16', 7.5, 12.5, -5.1, -3.3, 1.5, 2.35, 2),
};

export function getBracketToothSpec(fdi?: string): BracketToothSpec {
  const pos = fdi && fdi.length >= 2 ? fdi[1] : '1';
  switch (pos) {
    case '1':
      return BRACKET_TOOTH_SPECS['11'];
    case '2':
      return BRACKET_TOOTH_SPECS['12'];
    case '3':
      return BRACKET_TOOTH_SPECS['13'];
    case '4':
    case '5':
      return BRACKET_TOOTH_SPECS['14'];
    case '6':
    case '7':
    case '8':
      return BRACKET_TOOTH_SPECS['16'];
    default:
      return BRACKET_TOOTH_SPECS['11'];
  }
}

export const BRACKET_DEFAULTS: BracketInput = {
  forceCN: 100,
  angleDeg: 0,
  powerArmMm: 0,
  counterMomentCNmm: 0,
  boneHeightPct: 100,
  perioState: 'healthy',
};

export const BRACKET_APPLIANCE_DEFAULTS = {
  applianceMode: 'bracket' as ApplianceMode,
  tadXMm: 6.4,
  tadYMm: 6.5,
  attachmentEnabled: true,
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

function sanitizeApplianceMode(
  value: unknown,
  fallback: ApplianceMode = BRACKET_APPLIANCE_DEFAULTS.applianceMode,
): ApplianceMode {
  return value === 'bracket' || value === 'tad' || value === 'aligner' ? value : fallback;
}

export function clampBracketInput(input: Partial<BracketInput>): BracketInput {
  const safeInput = input ?? {};
  const clamped: BracketInput = {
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

  if (safeInput.applianceMode !== undefined) {
    clamped.applianceMode = sanitizeApplianceMode(
      safeInput.applianceMode,
      BRACKET_APPLIANCE_DEFAULTS.applianceMode,
    );
  }
  if (safeInput.tadXMm !== undefined) {
    clamped.tadXMm = clamp(
      finiteOr(safeInput.tadXMm, BRACKET_APPLIANCE_DEFAULTS.tadXMm),
      3.5,
      9.5,
    );
  }
  if (safeInput.tadYMm !== undefined) {
    clamped.tadYMm = clamp(
      finiteOr(safeInput.tadYMm, BRACKET_APPLIANCE_DEFAULTS.tadYMm),
      1.5,
      13.0,
    );
  }
  if (safeInput.attachmentEnabled !== undefined) {
    clamped.attachmentEnabled =
      typeof safeInput.attachmentEnabled === 'boolean'
        ? safeInput.attachmentEnabled
        : BRACKET_APPLIANCE_DEFAULTS.attachmentEnabled;
  }

  return clamped;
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

export function solveBracket(rawInput: BracketInput, toothFdi: string = '11'): BracketOutput {
  const input = clampBracketInput(rawInput);
  const spec = getBracketToothSpec(toothFdi);

  const applianceMode = sanitizeApplianceMode(rawInput?.applianceMode);
  const tadXMm = clamp(
    finiteOr(rawInput?.tadXMm, BRACKET_APPLIANCE_DEFAULTS.tadXMm),
    3.5,
    9.5,
  );
  const tadYMm = clamp(
    finiteOr(rawInput?.tadYMm, BRACKET_APPLIANCE_DEFAULTS.tadYMm),
    1.5,
    13.0,
  );
  const attachmentEnabled =
    typeof rawInput?.attachmentEnabled === 'boolean'
      ? rawInput.attachmentEnabled
      : BRACKET_APPLIANCE_DEFAULTS.attachmentEnabled;

  const boneRatio = input.boneHeightPct / 100;
  const embeddedRootMm = spec.healthyEmbeddedRootMm * boneRatio;
  const alveolarCrestYMm = spec.rootLengthMm - embeddedRootMm;
  const cResYMm = alveolarCrestYMm + 0.38 * embeddedRootMm;
  const cResShiftFromHealthyMm = cResYMm - spec.healthyCResYMm;
  const translationThresholdMm = cResYMm - spec.bracketYMm;

  let fxCN: number;
  let fyApicalCN: number;
  let appliedMomentCNmm: number;
  let netMomentCNmm: number;
  let coupleEfficiency: number;
  let tadDistanceMm: number | null;
  let effectiveAngleDeg: number;
  let effectiveForceCN: number;

  if (applianceMode === 'tad') {
    const hookXMm = spec.bracketXMm;
    const hookYMm = spec.bracketYMm + input.powerArmMm;
    const dx = tadXMm - hookXMm;
    const dy = tadYMm - hookYMm;
    tadDistanceMm = Math.hypot(dx, dy);
    const ux = dx / tadDistanceMm;
    const uy = dy / tadDistanceMm;

    effectiveForceCN = input.forceCN;
    fxCN = input.forceCN * ux;
    fyApicalCN = input.forceCN * uy;
    effectiveAngleDeg = (-Math.atan2(dy, dx) * 180) / Math.PI;
    coupleEfficiency = 1.0;

    const mTadCNmm = fxCN * (cResYMm - hookYMm) + fyApicalCN * hookXMm;
    netMomentCNmm = mTadCNmm - input.counterMomentCNmm;
    appliedMomentCNmm = fxCN * translationThresholdMm - netMomentCNmm;
  } else if (applianceMode === 'aligner') {
    coupleEfficiency = attachmentEnabled ? 0.85 : 0.55;
    tadDistanceMm = null;
    effectiveAngleDeg = input.angleDeg;
    effectiveForceCN = input.forceCN;

    const thetaRad = (input.angleDeg * Math.PI) / 180;
    fxCN = input.forceCN * Math.cos(thetaRad);
    fyApicalCN = -input.forceCN * Math.sin(thetaRad);
    appliedMomentCNmm =
      input.counterMomentCNmm * coupleEfficiency + fxCN * input.powerArmMm;
    netMomentCNmm = fxCN * translationThresholdMm - appliedMomentCNmm;
  } else {
    coupleEfficiency = 1.0;
    tadDistanceMm = null;
    effectiveAngleDeg = input.angleDeg;
    effectiveForceCN = input.forceCN;

    const thetaRad = (input.angleDeg * Math.PI) / 180;
    fxCN = input.forceCN * Math.cos(thetaRad);
    fyApicalCN = -input.forceCN * Math.sin(thetaRad);
    appliedMomentCNmm = input.counterMomentCNmm + fxCN * input.powerArmMm;
    netMomentCNmm = fxCN * translationThresholdMm - appliedMomentCNmm;
  }

  const safeFxCN = Math.max(fxCN, EPS);
  const effectiveMFRatioMm = appliedMomentCNmm / safeFxCN;

  const rho = appliedMomentCNmm / Math.max(fxCN * translationThresholdMm, EPS);
  const movementType = classifyMovementType(rho);

  const radiusOfGyrationMm = 0.29 * embeddedRootMm;
  const netMomentPerForceMm = netMomentCNmm / safeFxCN;

  const cRotYMm =
    movementType === 'bodily_translation' || Math.abs(netMomentPerForceMm) <= 0.25
      ? null
      : cResYMm + (radiusOfGyrationMm * radiusOfGyrationMm) / netMomentPerForceMm;

  const pdlAreaCm2 = spec.healthyPdlAreaCm2 * Math.pow(boneRatio, 1.2);
  const pdlMomentOfInertia = Math.max(
    pdlAreaCm2 * radiusOfGyrationMm * radiusOfGyrationMm,
    EPS,
  );

  const pdlProfile: PdlStressSample[] = [];
  for (let i = 0; i < PDL_SAMPLE_COUNT; i++) {
    const yMm =
      alveolarCrestYMm + (i / (PDL_SAMPLE_COUNT - 1)) * (spec.rootLengthMm - alveolarCrestYMm);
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
    applianceMode,
    effectiveAngleDeg,
    effectiveForceCN,
    coupleEfficiency,
    tadDistanceMm,
  };
}
