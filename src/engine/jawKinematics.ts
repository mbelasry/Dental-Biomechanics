import type { DiscState, JawInput, JawOutput } from './types';

const EPS = 1e-4;
const R_INC_X = -88;
const R_INC_Y = 42;
const R_MAND = Math.hypot(88, 42);
const H_EM = 7.5;
const EMINENCE_PEAK_T = 13.0;

export const JAW_DEFAULTS: JawInput = {
  rotationDeg: 0,
  translationMm: 0,
  coupleTranslation: true,
  protrusionMm: 0,
  masseterPct: 20,
  temporalisPct: 15,
  lateralPterygoidPct: 10,
  discState: 'healthy',
};

function finiteOr(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function sanitizeDiscState(val: unknown, fallback: DiscState): DiscState {
  return val === 'healthy' || val === 'ddwr' || val === 'closed_lock' ? val : fallback;
}

export function clampJawInput(input: Partial<JawInput>): JawInput {
  const safe = input ?? {};
  return {
    rotationDeg: clamp(finiteOr(safe.rotationDeg, JAW_DEFAULTS.rotationDeg), 0, 34),
    translationMm: clamp(finiteOr(safe.translationMm, JAW_DEFAULTS.translationMm), 0, 15),
    coupleTranslation:
      typeof safe.coupleTranslation === 'boolean'
        ? safe.coupleTranslation
        : JAW_DEFAULTS.coupleTranslation,
    protrusionMm: clamp(finiteOr(safe.protrusionMm, JAW_DEFAULTS.protrusionMm), -1, 8),
    masseterPct: clamp(finiteOr(safe.masseterPct, JAW_DEFAULTS.masseterPct), 0, 100),
    temporalisPct: clamp(finiteOr(safe.temporalisPct, JAW_DEFAULTS.temporalisPct), 0, 100),
    lateralPterygoidPct: clamp(
      finiteOr(safe.lateralPterygoidPct, JAW_DEFAULTS.lateralPterygoidPct),
      0,
      100,
    ),
    discState: sanitizeDiscState(safe.discState, JAW_DEFAULTS.discState),
  };
}

export function getEminenceYMm(translationMm: number): number {
  if (Number.isNaN(translationMm) || translationMm <= 0) {
    return 0;
  }
  const tc = Math.min(translationMm, EMINENCE_PEAK_T);
  return H_EM * (0.5 - 0.5 * Math.cos((Math.PI * tc) / EMINENCE_PEAK_T));
}

export function solveJaw(input: JawInput): JawOutput {
  const clamped = clampJawInput(input);
  const isLocked = clamped.discState === 'closed_lock';

  const effectiveRotationDeg = isLocked
    ? Math.min(clamped.rotationDeg, 16)
    : clamped.rotationDeg;

  const tMax = isLocked ? 3.0 : 14.5;
  const effectiveTranslationMm = clamped.coupleTranslation
    ? effectiveRotationDeg <= 12
      ? 0
      : tMax * Math.pow((effectiveRotationDeg - 12) / 22, 1.15)
    : Math.min(clamped.translationMm, isLocked ? 3.0 : 15.0);

  const tTotal = Math.min(
    Math.max(effectiveTranslationMm + clamped.protrusionMm, -1),
    isLocked ? 3.0 : 15.0,
  );

  const condylePosMm = {
    x: tTotal === 0 ? 0 : -tTotal,
    y: getEminenceYMm(Math.max(0, tTotal)),
  };

  const alphaRad = (effectiveRotationDeg * Math.PI) / 180;
  const cosA = Math.cos(alphaRad);
  const sinA = Math.sin(alphaRad);

  const incisorPosMm = {
    x: condylePosMm.x + R_INC_X * cosA + R_INC_Y * sinA,
    y: condylePosMm.y - R_INC_X * sinA + R_INC_Y * cosA,
  };

  const posseltPointMm = {
    x: incisorPosMm.x - R_INC_X,
    y: incisorPosMm.y - R_INC_Y,
  };

  const interincisalOpeningMm = Math.hypot(posseltPointMm.x, posseltPointMm.y);

  const mioRot = 2 * R_MAND * Math.sin(alphaRad / 2);
  const mioTrans = Math.hypot(
    effectiveTranslationMm,
    getEminenceYMm(Math.max(0, effectiveTranslationMm)),
  );
  const mioTotal = mioRot + mioTrans;

  const hingePct = mioTotal <= EPS ? 100 : (mioRot / mioTotal) * 100;
  const slidePct = 100 - hingePct;

  let discAngleDeg = 0;
  let isClickZone = false;
  let isDiscRecaptured = false;

  if (clamped.discState === 'ddwr') {
    const M = interincisalOpeningMm;
    if (M < 20) {
      discAngleDeg = -38;
    } else if (M <= 23) {
      discAngleDeg = -38 * (1 - (M - 20) / 3);
      isClickZone = true;
    } else {
      discAngleDeg = 0;
      isDiscRecaptured = true;
    }
  } else if (clamped.discState === 'closed_lock') {
    discAngleDeg = -45 - 10 * (effectiveRotationDeg / 16);
  }

  let phaseLabel: JawOutput['phaseLabel'];
  if (isLocked) {
    phaseLabel = 'locked';
  } else if (
    effectiveRotationDeg <= 0.5 &&
    effectiveTranslationMm <= 0.5 &&
    clamped.protrusionMm <= 0.5
  ) {
    phaseLabel = 'rest';
  } else if (clamped.protrusionMm > 0.5 && effectiveRotationDeg <= 5) {
    phaseLabel = 'protrusion';
  } else if (effectiveTranslationMm <= 0.05) {
    phaseLabel = 'hinge';
  } else {
    phaseLabel = 'translation';
  }

  return {
    effectiveRotationDeg,
    effectiveTranslationMm,
    condylePosMm,
    incisorPosMm,
    interincisalOpeningMm,
    hingePct,
    slidePct,
    discAngleDeg,
    isClickZone,
    isDiscRecaptured,
    isLocked,
    posseltPointMm,
    phaseLabel,
  };
}
