import { describe, expect, it } from 'vitest';
import {
  OCCLUSION_DEFAULTS,
  clampOcclusionInput,
  solveOcclusion,
} from './occlusionSolver';
import type { OcclusionInput, OcclusionScheme } from './types';

describe('occlusionSolver', () => {
  it('exports expected defaults', () => {
    expect(OCCLUSION_DEFAULTS).toEqual({
      protrusionPct: 50,
      condylarGuidanceDeg: 30,
      incisalGuidanceDeg: 20,
      curveOfSpeeMm: 1.5,
      cuspInclinationDeg: 20,
      occlusalPlaneDeg: 8,
      scheme: 'canine_guided',
    });
  });

  it('O1: canine-guided steep anterior/condylar guidance yields clear posterior disclusion (> 1.0 mm)', () => {
    const out = solveOcclusion({
      ...OCCLUSION_DEFAULTS,
      scheme: 'canine_guided',
      condylarGuidanceDeg: 45,
      incisalGuidanceDeg: 35,
      cuspInclinationDeg: 10,
      protrusionPct: 100,
    });

    expect(out.protrusionMm).toBeCloseTo(6.0, 5);
    expect(out.posteriorClearanceMm).toBeGreaterThan(1.0);
    expect(out.balanceStatus).toBe('optimal');
    expect(out.hasInterference).toBe(false);
    expect(out.anteriorLiftFulcrumMm).toBe(0);
    expect(out.hanauDeltaDeg).toBeGreaterThan(0);
  });

  it('O2: bilateral balanced Hanau Quint configuration yields minimal clearance within ±0.35 mm', () => {
    const out = solveOcclusion({
      protrusionPct: 100,
      condylarGuidanceDeg: 30,
      incisalGuidanceDeg: 20,
      occlusalPlaneDeg: 8,
      curveOfSpeeMm: 1.5,
      cuspInclinationDeg: 13,
      scheme: 'bilateral_balanced',
    });

    expect(Math.abs(out.posteriorClearanceMm)).toBeLessThanOrEqual(0.35);
    expect(out.balanceStatus).toBe('optimal');
    expect(out.hasInterference).toBe(false);
    expect(out.anteriorLiftFulcrumMm).toBe(0);
  });

  it('O3: steep compensating determinants with shallow guidance trigger posterior interference and anterior lift fulcrum', () => {
    const out = solveOcclusion({
      ...OCCLUSION_DEFAULTS,
      cuspInclinationDeg: 33,
      curveOfSpeeMm: 4.0,
      condylarGuidanceDeg: 20,
      incisalGuidanceDeg: 5,
      protrusionPct: 100,
    });

    expect(out.posteriorClearanceMm).toBeLessThan(0);
    expect(out.hasInterference).toBe(true);
    expect(out.balanceStatus).toBe('interference');
    expect(out.anteriorLiftFulcrumMm).toBeGreaterThan(0);
    expect(out.anteriorLiftFulcrumMm).toBeCloseTo(Math.abs(out.posteriorClearanceMm), 6);
  });

  it('evaluates group_function preset as optimal (~0.53 mm)', () => {
    const out = solveOcclusion({
      scheme: 'group_function',
      condylarGuidanceDeg: 30,
      incisalGuidanceDeg: 20,
      cuspInclinationDeg: 8,
      occlusalPlaneDeg: 8,
      curveOfSpeeMm: 1.5,
      protrusionPct: 80,
    });

    expect(out.protrusionMm).toBeCloseTo(4.8, 5);
    expect(out.posteriorClearanceMm).toBeCloseTo(0.53, 2);
    expect(out.balanceStatus).toBe('optimal');
    expect(out.hasInterference).toBe(false);
  });

  describe('scheme status transitions (p > 0.1)', () => {
    it('canine_guided: optimal (>= 0.8), disclusion_gap (0.05 < c < 0.8), interference (<= 0.05)', () => {
      const optimal = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'canine_guided',
        condylarGuidanceDeg: 40,
        incisalGuidanceDeg: 35,
        cuspInclinationDeg: 15,
        protrusionPct: 85,
      });
      expect(optimal.posteriorClearanceMm).toBeGreaterThanOrEqual(0.8);
      expect(optimal.balanceStatus).toBe('optimal');
      expect(optimal.hasInterference).toBe(false);

      const gap = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'canine_guided',
        condylarGuidanceDeg: 30,
        incisalGuidanceDeg: 20,
        cuspInclinationDeg: 10,
        occlusalPlaneDeg: 8,
        curveOfSpeeMm: 1.5,
        protrusionPct: 80,
      });
      expect(gap.posteriorClearanceMm).toBeGreaterThan(0.05);
      expect(gap.posteriorClearanceMm).toBeLessThan(0.8);
      expect(gap.balanceStatus).toBe('disclusion_gap');
      expect(gap.hasInterference).toBe(false);

      const interference = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'canine_guided',
        condylarGuidanceDeg: 30,
        incisalGuidanceDeg: 20,
        cuspInclinationDeg: 13,
        occlusalPlaneDeg: 8,
        curveOfSpeeMm: 1.5,
        protrusionPct: 100,
      });
      expect(interference.posteriorClearanceMm).toBeLessThanOrEqual(0.05);
      expect(interference.balanceStatus).toBe('interference');
      expect(interference.hasInterference).toBe(true);
    });

    it('group_function: optimal ([0.2, 1.2]), disclusion_gap (< 0.2 or > 1.2), interference (< 0)', () => {
      const lowGap = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'group_function',
        condylarGuidanceDeg: 30,
        incisalGuidanceDeg: 20,
        cuspInclinationDeg: 13,
        occlusalPlaneDeg: 8,
        curveOfSpeeMm: 1.5,
        protrusionPct: 100,
      });
      expect(lowGap.posteriorClearanceMm).toBeGreaterThanOrEqual(0);
      expect(lowGap.posteriorClearanceMm).toBeLessThan(0.2);
      expect(lowGap.balanceStatus).toBe('disclusion_gap');
      expect(lowGap.hasInterference).toBe(false);

      const highGap = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'group_function',
        condylarGuidanceDeg: 45,
        incisalGuidanceDeg: 35,
        cuspInclinationDeg: 5,
        occlusalPlaneDeg: 0,
        curveOfSpeeMm: 0,
        protrusionPct: 100,
      });
      expect(highGap.posteriorClearanceMm).toBeGreaterThan(1.2);
      expect(highGap.balanceStatus).toBe('disclusion_gap');
      expect(highGap.hasInterference).toBe(false);

      const interference = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'group_function',
        condylarGuidanceDeg: 20,
        incisalGuidanceDeg: 10,
        cuspInclinationDeg: 25,
        protrusionPct: 100,
      });
      expect(interference.posteriorClearanceMm).toBeLessThan(0);
      expect(interference.balanceStatus).toBe('interference');
      expect(interference.hasInterference).toBe(true);
    });

    it('bilateral_balanced: optimal (|c| <= 0.35), disclusion_gap (> 0.35), interference (< -0.15)', () => {
      const gap = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'bilateral_balanced',
        condylarGuidanceDeg: 40,
        incisalGuidanceDeg: 35,
        cuspInclinationDeg: 5,
        protrusionPct: 100,
      });
      expect(gap.posteriorClearanceMm).toBeGreaterThan(0.35);
      expect(gap.balanceStatus).toBe('disclusion_gap');
      expect(gap.hasInterference).toBe(false);

      const mildInterference = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'bilateral_balanced',
        condylarGuidanceDeg: 30,
        incisalGuidanceDeg: 20,
        cuspInclinationDeg: 15,
        occlusalPlaneDeg: 8,
        curveOfSpeeMm: 1.5,
        protrusionPct: 100,
      });
      expect(mildInterference.posteriorClearanceMm).toBeLessThan(-0.15);
      expect(Math.abs(mildInterference.posteriorClearanceMm)).toBeLessThanOrEqual(0.35);
      expect(mildInterference.balanceStatus).toBe('interference');
      expect(mildInterference.hasInterference).toBe(true);
    });
  });

  describe('rest guard (p <= 0.1)', () => {
    it('returns optimal at protrusionPct = 0 for all schemes and zeroed offsets', () => {
      const schemes: OcclusionScheme[] = [
        'canine_guided',
        'group_function',
        'bilateral_balanced',
      ];
      for (const scheme of schemes) {
        const out = solveOcclusion({
          ...OCCLUSION_DEFAULTS,
          scheme,
          protrusionPct: 0,
        });
        expect(out.protrusionMm).toBe(0);
        expect(out.posteriorClearanceMm).toBe(0);
        expect(out.balanceStatus).toBe('optimal');
        expect(out.hasInterference).toBe(false);
        expect(out.condyleOffsetMm).toEqual({ x: 0, y: 0 });
        expect(out.incisalOffsetMm).toEqual({ x: 0, y: 0 });
        expect(out.anteriorLiftFulcrumMm).toBe(0);
      }
    });

    it('returns optimal at p = 0.1 (protrusionPct = 10) unless posteriorClearanceMm < -0.10', () => {
      const nearRest = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'canine_guided',
        protrusionPct: 10,
      });
      expect(nearRest.posteriorClearanceMm).toBeGreaterThanOrEqual(-0.10);
      expect(nearRest.balanceStatus).toBe('optimal');
      expect(nearRest.hasInterference).toBe(false);

      const severeAtTenPct = solveOcclusion({
        ...OCCLUSION_DEFAULTS,
        scheme: 'canine_guided',
        condylarGuidanceDeg: 20,
        incisalGuidanceDeg: 0,
        cuspInclinationDeg: 33,
        occlusalPlaneDeg: 15,
        curveOfSpeeMm: 4,
        protrusionPct: 10,
      });
      expect(severeAtTenPct.posteriorClearanceMm).toBeLessThan(-0.10);
      expect(severeAtTenPct.balanceStatus).toBe('interference');
      expect(severeAtTenPct.hasInterference).toBe(true);
      expect(severeAtTenPct.anteriorLiftFulcrumMm).toBeCloseTo(
        Math.abs(severeAtTenPct.posteriorClearanceMm),
        6,
      );
    });
  });

  it('computes condyleOffsetMm, incisalOffsetMm, and theta_comp >= 0 clamp accurately', () => {
    const out = solveOcclusion({
      protrusionPct: 50,
      condylarGuidanceDeg: 45,
      incisalGuidanceDeg: 0,
      cuspInclinationDeg: 0,
      occlusalPlaneDeg: -5,
      curveOfSpeeMm: 0,
      scheme: 'canine_guided',
    });

    expect(out.protrusionMm).toBeCloseTo(3.0, 6);
    expect(out.condyleOffsetMm.x).toBeCloseTo(-3.0, 6);
    expect(out.condyleOffsetMm.y).toBeCloseTo(3.0, 6);
    expect(out.incisalOffsetMm.x).toBeCloseTo(-3.0, 6);
    expect(out.incisalOffsetMm.y).toBeCloseTo(0, 6);
    // theta_comp = max(0, 0 + 0.7*(-5) + 0) = 0 => y_rise = 0
    expect(out.posteriorClearanceMm).toBeCloseTo(3.0 * 0.55 * 1.0, 6);
    // hanauDeltaDeg uses unclamped compensating term (-3.5)
    expect(out.hanauDeltaDeg).toBeCloseTo(0.55 * 45 - -3.5, 6);
  });

  it('clamps out-of-range, NaN, Infinity, undefined, and invalid scheme inputs cleanly', () => {
    const clamped = clampOcclusionInput({
      protrusionPct: Number.NaN,
      condylarGuidanceDeg: Number.POSITIVE_INFINITY,
      incisalGuidanceDeg: -25,
      curveOfSpeeMm: 99,
      cuspInclinationDeg: Number.NEGATIVE_INFINITY,
      occlusalPlaneDeg: -40,
      scheme: 'invalid_scheme' as unknown as OcclusionScheme,
    });

    expect(clamped).toEqual({
      protrusionPct: OCCLUSION_DEFAULTS.protrusionPct,
      condylarGuidanceDeg: OCCLUSION_DEFAULTS.condylarGuidanceDeg,
      incisalGuidanceDeg: 0,
      curveOfSpeeMm: 4,
      cuspInclinationDeg: OCCLUSION_DEFAULTS.cuspInclinationDeg,
      occlusalPlaneDeg: -5,
      scheme: 'canine_guided',
    });

    const outOfRange = clampOcclusionInput({
      protrusionPct: 180,
      condylarGuidanceDeg: 5,
      incisalGuidanceDeg: 90,
      curveOfSpeeMm: -3,
      cuspInclinationDeg: 60,
      occlusalPlaneDeg: 30,
      scheme: 'bilateral_balanced',
    });

    expect(outOfRange).toEqual({
      protrusionPct: 100,
      condylarGuidanceDeg: 20,
      incisalGuidanceDeg: 45,
      curveOfSpeeMm: 0,
      cuspInclinationDeg: 33,
      occlusalPlaneDeg: 15,
      scheme: 'bilateral_balanced',
    });

    const solved = solveOcclusion({
      protrusionPct: Number.NaN,
      condylarGuidanceDeg: Number.NEGATIVE_INFINITY,
      incisalGuidanceDeg: undefined as unknown as number,
      curveOfSpeeMm: Number.POSITIVE_INFINITY,
      cuspInclinationDeg: 999,
      occlusalPlaneDeg: -999,
      scheme: 'unknown' as unknown as OcclusionScheme,
    } as OcclusionInput);

    for (const val of [
      solved.protrusionMm,
      solved.posteriorClearanceMm,
      solved.hanauDeltaDeg,
      solved.condyleOffsetMm.x,
      solved.condyleOffsetMm.y,
      solved.incisalOffsetMm.x,
      solved.incisalOffsetMm.y,
      solved.anteriorLiftFulcrumMm,
    ]) {
      expect(Number.isFinite(val)).toBe(true);
    }
  });
});
