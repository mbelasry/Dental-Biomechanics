import type {
  BalanceStatus,
  OcclusionInput,
  OcclusionOutput,
  OcclusionScheme,
} from './types';

const DEG_TO_RAD = Math.PI / 180;
const MAX_PROTRUSION_MM = 6.0;
const FULCRUM_INTERFERENCE_THRESHOLD_MM = -0.10;

export const OCCLUSION_DEFAULTS: OcclusionInput = {
  protrusionPct: 50,
  condylarGuidanceDeg: 30,
  incisalGuidanceDeg: 20,
  curveOfSpeeMm: 1.5,
  cuspInclinationDeg: 20,
  occlusalPlaneDeg: 8,
  scheme: 'canine_guided',
};

function finiteOr(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function sanitizeScheme(val: unknown, fallback: OcclusionScheme): OcclusionScheme {
  return val === 'canine_guided' ||
    val === 'group_function' ||
    val === 'bilateral_balanced'
    ? val
    : fallback;
}

export function clampOcclusionInput(input: Partial<OcclusionInput>): OcclusionInput {
  const src: Partial<OcclusionInput> = input ?? {};
  return {
    protrusionPct: clamp(
      finiteOr(src.protrusionPct, OCCLUSION_DEFAULTS.protrusionPct),
      0,
      100,
    ),
    condylarGuidanceDeg: clamp(
      finiteOr(src.condylarGuidanceDeg, OCCLUSION_DEFAULTS.condylarGuidanceDeg),
      20,
      50,
    ),
    incisalGuidanceDeg: clamp(
      finiteOr(src.incisalGuidanceDeg, OCCLUSION_DEFAULTS.incisalGuidanceDeg),
      0,
      45,
    ),
    curveOfSpeeMm: clamp(
      finiteOr(src.curveOfSpeeMm, OCCLUSION_DEFAULTS.curveOfSpeeMm),
      0,
      4,
    ),
    cuspInclinationDeg: clamp(
      finiteOr(src.cuspInclinationDeg, OCCLUSION_DEFAULTS.cuspInclinationDeg),
      0,
      33,
    ),
    occlusalPlaneDeg: clamp(
      finiteOr(src.occlusalPlaneDeg, OCCLUSION_DEFAULTS.occlusalPlaneDeg),
      -5,
      15,
    ),
    scheme: sanitizeScheme(src.scheme, OCCLUSION_DEFAULTS.scheme),
  };
}

function evaluateScheme(
  scheme: OcclusionScheme,
  p: number,
  clearance: number,
): { balanceStatus: BalanceStatus; hasInterference: boolean } {
  if (p <= 0.1) {
    if (clearance < FULCRUM_INTERFERENCE_THRESHOLD_MM) {
      return { balanceStatus: 'interference', hasInterference: true };
    }
    return { balanceStatus: 'optimal', hasInterference: false };
  }

  switch (scheme) {
    case 'canine_guided': {
      if (clearance <= 0.05) {
        return { balanceStatus: 'interference', hasInterference: true };
      }
      if (clearance >= 0.8) {
        return { balanceStatus: 'optimal', hasInterference: false };
      }
      return { balanceStatus: 'disclusion_gap', hasInterference: false };
    }
    case 'group_function': {
      if (clearance < 0) {
        return { balanceStatus: 'interference', hasInterference: true };
      }
      if (clearance >= 0.2 && clearance <= 1.2) {
        return { balanceStatus: 'optimal', hasInterference: false };
      }
      return { balanceStatus: 'disclusion_gap', hasInterference: false };
    }
    case 'bilateral_balanced': {
      if (clearance < -0.15) {
        return { balanceStatus: 'interference', hasInterference: true };
      }
      if (Math.abs(clearance) <= 0.35) {
        return { balanceStatus: 'optimal', hasInterference: false };
      }
      return { balanceStatus: 'disclusion_gap', hasInterference: false };
    }
  }
}

export function solveOcclusion(input: OcclusionInput): OcclusionOutput {
  const s = clampOcclusionInput(input);

  const p = s.protrusionPct / 100;
  const protrusionMm = MAX_PROTRUSION_MM * p;

  const cg = s.condylarGuidanceDeg;
  const ig = s.incisalGuidanceDeg;
  const ch = s.cuspInclinationDeg;
  const op = s.occlusalPlaneDeg;
  const cs = s.curveOfSpeeMm;

  const cgRad = cg * DEG_TO_RAD;
  const igRad = ig * DEG_TO_RAD;

  const hanauDeltaDeg = (0.55 * cg + 0.45 * ig) - (ch + 0.7 * op + 4.5 * cs);

  const yDrop = protrusionMm * (0.55 * Math.tan(cgRad) + 0.45 * Math.tan(igRad));
  const thetaComp = Math.max(0, ch + 0.7 * op + 4.5 * cs);
  const yRise = protrusionMm * Math.tan(thetaComp * DEG_TO_RAD);

  const posteriorClearanceMm = yDrop - yRise;

  const negProtrusion = protrusionMm === 0 ? 0 : -protrusionMm;
  const condyleOffsetMm = {
    x: negProtrusion,
    y: protrusionMm * Math.tan(cgRad),
  };
  const incisalOffsetMm = {
    x: negProtrusion,
    y: protrusionMm * Math.tan(igRad),
  };

  const anteriorLiftFulcrumMm =
    posteriorClearanceMm < FULCRUM_INTERFERENCE_THRESHOLD_MM
      ? Math.abs(posteriorClearanceMm)
      : 0;

  const { balanceStatus, hasInterference } = evaluateScheme(
    s.scheme,
    p,
    posteriorClearanceMm,
  );

  return {
    protrusionMm,
    posteriorClearanceMm,
    hanauDeltaDeg,
    balanceStatus,
    hasInterference,
    condyleOffsetMm,
    incisalOffsetMm,
    anteriorLiftFulcrumMm,
  };
}
