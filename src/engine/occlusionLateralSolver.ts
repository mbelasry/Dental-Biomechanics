import type {
  BalanceStatus,
  OcclusionLateralInput,
  OcclusionLateralOutput,
  OcclusionScheme,
  WorkingContactPattern,
} from './types';

const DEG_TO_RAD = Math.PI / 180;

export const OCCLUSION_LATERAL_DEFAULTS: OcclusionLateralInput = {
  lateralExcursionMm: 2.5,
  canineGuidanceSlopeDeg: 48,
  bennettAngleDeg: 15,
  cuspInclinationDeg: 20,
  condylarGuidanceDeg: 30,
  scheme: 'canine_guided',
};

function finiteOr(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function sanitizeZero(val: number): number {
  return val === 0 ? 0 : val;
}

function sanitizeScheme(val: unknown, fallback: OcclusionScheme): OcclusionScheme {
  return val === 'canine_guided' ||
    val === 'group_function' ||
    val === 'bilateral_balanced'
    ? val
    : fallback;
}

export function clampOcclusionLateralInput(
  input: Partial<OcclusionLateralInput>,
): OcclusionLateralInput {
  const src: Partial<OcclusionLateralInput> = input ?? {};
  return {
    lateralExcursionMm: clamp(
      finiteOr(src.lateralExcursionMm, OCCLUSION_LATERAL_DEFAULTS.lateralExcursionMm),
      0,
      5,
    ),
    canineGuidanceSlopeDeg: clamp(
      finiteOr(
        src.canineGuidanceSlopeDeg,
        OCCLUSION_LATERAL_DEFAULTS.canineGuidanceSlopeDeg,
      ),
      25,
      65,
    ),
    bennettAngleDeg: clamp(
      finiteOr(src.bennettAngleDeg, OCCLUSION_LATERAL_DEFAULTS.bennettAngleDeg),
      5,
      25,
    ),
    cuspInclinationDeg: clamp(
      finiteOr(src.cuspInclinationDeg, OCCLUSION_LATERAL_DEFAULTS.cuspInclinationDeg),
      0,
      33,
    ),
    condylarGuidanceDeg: clamp(
      finiteOr(
        src.condylarGuidanceDeg,
        OCCLUSION_LATERAL_DEFAULTS.condylarGuidanceDeg,
      ),
      20,
      50,
    ),
    scheme: sanitizeScheme(src.scheme, OCCLUSION_LATERAL_DEFAULTS.scheme),
  };
}

export function solveLateralOcclusion(
  input: OcclusionLateralInput,
): OcclusionLateralOutput {
  const s = clampOcclusionLateralInput(input);
  const L = s.lateralExcursionMm;

  const cgsRad = s.canineGuidanceSlopeDeg * DEG_TO_RAD;
  const cgRad = s.condylarGuidanceDeg * DEG_TO_RAD;
  const cuspRad = s.cuspInclinationDeg * DEG_TO_RAD;
  const bennettRad = s.bennettAngleDeg * DEG_TO_RAD;

  // Effective balancing cusp slope increases with Bennett angle
  const thetaBalDeg = s.cuspInclinationDeg + 0.45 * s.bennettAngleDeg;

  // Working-side canine vertical drop
  const canineDropMm = L * Math.tan(cgsRad);

  // Non-working (mediotrusive) & working (laterotrusive) condyle kinematics
  const mediotrusiveDropMm = L * Math.tan(cgRad);
  const mediotrusiveMedialMm = L * Math.sin(bennettRad);
  const mediotrusiveAnteriorMm = L * Math.cos(bennettRad);
  const laterotrusiveShiftMm = 0.25 * mediotrusiveMedialMm;

  // Working = Patient Right = -x, Inferior = +y
  const mandibleShiftMm = sanitizeZero(-L);
  const laterotrusiveCondyleOffsetMm = {
    x: sanitizeZero(-laterotrusiveShiftMm),
    y: 0,
  };
  const mediotrusiveCondyleOffsetMm = {
    x: sanitizeZero(-mediotrusiveMedialMm),
    y: sanitizeZero(mediotrusiveDropMm),
    zAnterior: sanitizeZero(mediotrusiveAnteriorMm),
  };

  // Signed clearances (> 0 disclusion gap, < 0 cusp interference)
  let rawWorkingMolarClearanceMm: number;
  if (s.scheme === 'canine_guided') {
    rawWorkingMolarClearanceMm = L * (Math.tan(cgsRad) - Math.tan(cuspRad)) * 0.65;
  } else if (s.scheme === 'group_function') {
    rawWorkingMolarClearanceMm = Math.min(
      0.15,
      Math.max(-0.5, L * (Math.tan(cgsRad) - Math.tan(cuspRad)) * 0.15),
    );
  } else {
    rawWorkingMolarClearanceMm = 0.0;
  }

  const balancingGuideDropMm =
    L * (0.45 * Math.tan(cgsRad) + 0.55 * Math.tan(cgRad));
  const balancingCuspRiseMm = L * Math.tan(thetaBalDeg * DEG_TO_RAD);
  const baseNonWorkingClearanceMm = balancingGuideDropMm - balancingCuspRiseMm;
  const rawNonWorkingClearanceMm =
    s.scheme === 'bilateral_balanced'
      ? baseNonWorkingClearanceMm * 0.45
      : baseNonWorkingClearanceMm;

  // Interference detection (when L > 0.1)
  const balThreshold = s.scheme === 'bilateral_balanced' ? -0.25 : -0.05;
  const hasBalancingInterference =
    L > 0.1 && rawNonWorkingClearanceMm < balThreshold;
  const hasWorkingInterference =
    L > 0.1 && rawWorkingMolarClearanceMm < -0.05;
  const balancingCollisionDepthMm = hasBalancingInterference
    ? Math.abs(rawNonWorkingClearanceMm)
    : 0;

  // Mandibular drop & working canine fulcrum lift
  let workingCanineGapMm = 0;
  let mandibleDropMm: number;
  if (balancingCollisionDepthMm > 0) {
    workingCanineGapMm = balancingCollisionDepthMm;
    mandibleDropMm = canineDropMm + balancingCollisionDepthMm;
  } else {
    workingCanineGapMm = 0;
    mandibleDropMm =
      s.scheme === 'bilateral_balanced'
        ? Math.max(0, L * Math.tan(cuspRad))
        : canineDropMm;
  }

  // Clinical pattern & balance status classification
  let workingContactPattern: WorkingContactPattern;
  let balanceStatus: BalanceStatus;

  if (L <= 0.1) {
    workingContactPattern = 'rest';
    balanceStatus = 'optimal';
  } else if (hasBalancingInterference) {
    workingContactPattern = 'balancing_interference';
    balanceStatus = 'interference';
  } else if (s.scheme === 'canine_guided') {
    workingContactPattern = hasWorkingInterference
      ? 'group_function'
      : 'canine_guidance';
    balanceStatus = hasWorkingInterference
      ? 'interference'
      : rawNonWorkingClearanceMm >= 0.4 && rawWorkingMolarClearanceMm >= 0.3
        ? 'optimal'
        : 'disclusion_gap';
  } else if (s.scheme === 'group_function') {
    workingContactPattern = 'group_function';
    balanceStatus = hasWorkingInterference
      ? 'interference'
      : rawNonWorkingClearanceMm >= 0.35
        ? 'optimal'
        : 'disclusion_gap';
  } else {
    workingContactPattern = 'group_function';
    balanceStatus =
      Math.abs(rawNonWorkingClearanceMm) <= 0.25 ? 'optimal' : 'disclusion_gap';
  }

  return {
    lateralExcursionMm: L,
    workingCanineGapMm: sanitizeZero(workingCanineGapMm),
    workingMolarClearanceMm: sanitizeZero(rawWorkingMolarClearanceMm),
    nonWorkingClearanceMm: sanitizeZero(rawNonWorkingClearanceMm),
    hasWorkingInterference,
    hasBalancingInterference,
    workingContactPattern,
    balanceStatus,
    mandibleShiftMm,
    mandibleDropMm: sanitizeZero(mandibleDropMm),
    laterotrusiveCondyleOffsetMm,
    mediotrusiveCondyleOffsetMm,
    balancingCollisionDepthMm: sanitizeZero(balancingCollisionDepthMm),
  };
}
