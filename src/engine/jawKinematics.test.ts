import { describe, expect, it } from 'vitest';
import {
  JAW_DEFAULTS,
  clampJawInput,
  getEminenceYMm,
  solveJaw,
} from './jawKinematics';
import type { DiscState, JawInput } from './types';

function expectAllFinite(output: ReturnType<typeof solveJaw>): void {
  expect(Number.isFinite(output.effectiveRotationDeg)).toBe(true);
  expect(Number.isFinite(output.effectiveTranslationMm)).toBe(true);
  expect(Number.isFinite(output.condylePosMm.x)).toBe(true);
  expect(Number.isFinite(output.condylePosMm.y)).toBe(true);
  expect(Number.isFinite(output.incisorPosMm.x)).toBe(true);
  expect(Number.isFinite(output.incisorPosMm.y)).toBe(true);
  expect(Number.isFinite(output.interincisalOpeningMm)).toBe(true);
  expect(Number.isFinite(output.hingePct)).toBe(true);
  expect(Number.isFinite(output.slidePct)).toBe(true);
  expect(Number.isFinite(output.discAngleDeg)).toBe(true);
  expect(Number.isFinite(output.posseltPointMm.x)).toBe(true);
  expect(Number.isFinite(output.posseltPointMm.y)).toBe(true);
}

describe('jawKinematics', () => {
  it('returns valid rest state at JAW_DEFAULTS', () => {
    const out = solveJaw(JAW_DEFAULTS);
    expectAllFinite(out);
    expect(out.condylePosMm).toEqual({ x: 0, y: 0 });
    expect(out.incisorPosMm.x).toBeCloseTo(-88, 6);
    expect(out.incisorPosMm.y).toBeCloseTo(42, 6);
    expect(out.posseltPointMm.x).toBeCloseTo(0, 6);
    expect(out.posseltPointMm.y).toBeCloseTo(0, 6);
    expect(out.interincisalOpeningMm).toBeCloseTo(0, 6);
    expect(out.hingePct).toBe(100);
    expect(out.slidePct).toBe(0);
    expect(out.phaseLabel).toBe('rest');
  });

  it('computes articular eminence sigmoidal path cleanly', () => {
    expect(getEminenceYMm(-2)).toBe(0);
    expect(getEminenceYMm(0)).toBe(0);
    expect(getEminenceYMm(6.5)).toBeCloseTo(3.75, 5);
    expect(getEminenceYMm(13)).toBeCloseTo(7.5, 5);
    expect(getEminenceYMm(15)).toBeCloseTo(7.5, 5);
    expect(getEminenceYMm(Number.NaN)).toBe(0);
  });

  it('J1: Phase 1 pure hinge opening (alpha=10 deg, healthy)', () => {
    const out = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 10,
      discState: 'healthy',
    });
    expectAllFinite(out);
    expect(out.effectiveTranslationMm).toBe(0);
    expect(out.hingePct).toBe(100);
    expect(out.slidePct).toBe(0);
    expect(out.interincisalOpeningMm).toBeGreaterThanOrEqual(15);
    expect(out.interincisalOpeningMm).toBeLessThanOrEqual(20);
    expect(out.posseltPointMm.x).toBeGreaterThan(0);
    expect(out.posseltPointMm.y).toBeGreaterThan(0);
    expect(out.phaseLabel).toBe('hinge');
  });

  it('J2: Phase 2 coupled rotation + translation opening (alpha=32 deg, healthy)', () => {
    const out = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 32,
      discState: 'healthy',
    });
    expectAllFinite(out);
    expect(out.effectiveTranslationMm).toBeGreaterThan(10);
    expect(out.incisorPosMm.y - 42).toBeGreaterThanOrEqual(42);
    expect(out.incisorPosMm.y - 42).toBeLessThanOrEqual(50);
    expect(out.interincisalOpeningMm).toBeGreaterThanOrEqual(42);
    expect(out.interincisalOpeningMm).toBeLessThanOrEqual(55);
    expect(out.hingePct + out.slidePct).toBeCloseTo(100, 6);
    expect(out.phaseLabel).toBe('translation');
  });

  it('J3: Closed lock caps rotation and translation and forces hinge dominance (alpha=32 deg)', () => {
    const out = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 32,
      discState: 'closed_lock',
    });
    expectAllFinite(out);
    expect(out.isLocked).toBe(true);
    expect(out.effectiveRotationDeg).toBe(16);
    expect(out.effectiveTranslationMm).toBeLessThanOrEqual(3.0);
    expect(out.interincisalOpeningMm).toBeLessThan(29);
    expect(out.hingePct).toBeGreaterThan(85);
    expect(out.discAngleDeg).toBeCloseTo(-55, 5);
    expect(out.phaseLabel).toBe('locked');
  });

  it('enforces closed-lock cap even when protrusionMm=8 is applied', () => {
    const out = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 32,
      protrusionMm: 8,
      discState: 'closed_lock',
    });
    expectAllFinite(out);
    expect(out.isLocked).toBe(true);
    expect(out.condylePosMm.x).toBeGreaterThanOrEqual(-3.0);
    expect(out.condylePosMm.x).toBeCloseTo(-3.0, 6);
    expect(out.condylePosMm.y).toBeCloseTo(getEminenceYMm(3.0), 6);
  });

  it('J4: DDwR sweep from 0 to 30 deg triggers click zone [20, 23] and recaptured > 23', () => {
    let sawPreClick = false;
    let sawClickZone = false;
    let sawRecaptured = false;

    for (let deg = 0; deg <= 30; deg += 0.25) {
      const out = solveJaw({
        ...JAW_DEFAULTS,
        rotationDeg: deg,
        discState: 'ddwr',
      });
      expectAllFinite(out);

      if (out.interincisalOpeningMm < 20) {
        sawPreClick = true;
        expect(out.discAngleDeg).toBe(-38);
        expect(out.isClickZone).toBe(false);
        expect(out.isDiscRecaptured).toBe(false);
      } else if (out.interincisalOpeningMm <= 23) {
        sawClickZone = true;
        expect(out.isClickZone).toBe(true);
        expect(out.isDiscRecaptured).toBe(false);
        expect(out.discAngleDeg).toBeGreaterThanOrEqual(-38);
        expect(out.discAngleDeg).toBeLessThanOrEqual(0);
      } else {
        sawRecaptured = true;
        expect(out.isClickZone).toBe(false);
        expect(out.isDiscRecaptured).toBe(true);
        expect(out.discAngleDeg).toBe(0);
      }
    }

    expect(sawPreClick).toBe(true);
    expect(sawClickZone).toBe(true);
    expect(sawRecaptured).toBe(true);
  });

  it('supports uncoupled translation and pure protrusion phases', () => {
    const uncoupled = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 10,
      translationMm: 12,
      coupleTranslation: false,
      discState: 'healthy',
    });
    expectAllFinite(uncoupled);
    expect(uncoupled.effectiveTranslationMm).toBe(12);
    expect(uncoupled.condylePosMm.x).toBe(-12);
    expect(uncoupled.condylePosMm.y).toBeCloseTo(getEminenceYMm(12), 6);
    expect(uncoupled.slidePct).toBeGreaterThan(20);
    expect(uncoupled.phaseLabel).toBe('translation');

    const uncoupledLocked = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 10,
      translationMm: 12,
      coupleTranslation: false,
      discState: 'closed_lock',
    });
    expect(uncoupledLocked.effectiveTranslationMm).toBe(3.0);

    const protrusion = solveJaw({
      ...JAW_DEFAULTS,
      rotationDeg: 2,
      protrusionMm: 5,
      discState: 'healthy',
    });
    expectAllFinite(protrusion);
    expect(protrusion.condylePosMm.x).toBe(-5);
    expect(protrusion.phaseLabel).toBe('protrusion');
  });

  it('clamps NaN, undefined, Infinity, out-of-range numbers, and invalid enum/boolean values', () => {
    const partial = clampJawInput({
      rotationDeg: Number.NaN,
      translationMm: Number.POSITIVE_INFINITY,
      protrusionMm: -50,
      masseterPct: 999,
      temporalisPct: -10,
      lateralPterygoidPct: Number.NEGATIVE_INFINITY,
      coupleTranslation: 'yes' as unknown as boolean,
      discState: 'invalid_state' as unknown as DiscState,
    });

    expect(partial.rotationDeg).toBe(JAW_DEFAULTS.rotationDeg);
    expect(partial.translationMm).toBe(JAW_DEFAULTS.translationMm);
    expect(partial.protrusionMm).toBe(-1);
    expect(partial.masseterPct).toBe(100);
    expect(partial.temporalisPct).toBe(0);
    expect(partial.lateralPterygoidPct).toBe(JAW_DEFAULTS.lateralPterygoidPct);
    expect(partial.coupleTranslation).toBe(true);
    expect(partial.discState).toBe('healthy');

    const outOfRange = clampJawInput({
      rotationDeg: 120,
      translationMm: 40,
      protrusionMm: 20,
      coupleTranslation: false,
      discState: 'ddwr',
    });
    expect(outOfRange.rotationDeg).toBe(34);
    expect(outOfRange.translationMm).toBe(15);
    expect(outOfRange.protrusionMm).toBe(8);
    expect(outOfRange.coupleTranslation).toBe(false);
    expect(outOfRange.discState).toBe('ddwr');

    const solved = solveJaw({
      rotationDeg: Number.NaN,
      translationMm: Number.POSITIVE_INFINITY,
      coupleTranslation: undefined as unknown as boolean,
      protrusionMm: Number.NEGATIVE_INFINITY,
      masseterPct: Number.NaN,
      temporalisPct: 250,
      lateralPterygoidPct: -20,
      discState: 'bogus' as unknown as DiscState,
    } as JawInput);
    expectAllFinite(solved);
    expect(solved.phaseLabel).toBe('rest');
  });
});
