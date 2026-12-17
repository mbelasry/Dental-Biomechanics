import { describe, expect, it } from 'vitest';
import {
  OCCLUSION_LATERAL_DEFAULTS,
  clampOcclusionLateralInput,
  solveLateralOcclusion,
} from './occlusionLateralSolver';
import type { OcclusionLateralInput, OcclusionScheme } from './types';

describe('occlusionLateralSolver', () => {
  it('exports expected defaults', () => {
    expect(OCCLUSION_LATERAL_DEFAULTS).toEqual({
      lateralExcursionMm: 2.5,
      canineGuidanceSlopeDeg: 48,
      bennettAngleDeg: 15,
      cuspInclinationDeg: 20,
      condylarGuidanceDeg: 30,
      scheme: 'canine_guided',
    });
  });

  it('clamps out-of-range, NaN, Infinity, undefined, and invalid scheme inputs cleanly', () => {
    const fallbackClamped = clampOcclusionLateralInput({
      lateralExcursionMm: Number.NaN,
      canineGuidanceSlopeDeg: Number.POSITIVE_INFINITY,
      bennettAngleDeg: undefined,
      cuspInclinationDeg: Number.NEGATIVE_INFINITY,
      condylarGuidanceDeg: Number.NaN,
      scheme: 'invalid_scheme' as unknown as OcclusionScheme,
    });

    expect(fallbackClamped).toEqual(OCCLUSION_LATERAL_DEFAULTS);

    const lowClamped = clampOcclusionLateralInput({
      lateralExcursionMm: -3,
      canineGuidanceSlopeDeg: 5,
      bennettAngleDeg: 0,
      cuspInclinationDeg: -10,
      condylarGuidanceDeg: 5,
      scheme: 'group_function',
    });

    expect(lowClamped).toEqual({
      lateralExcursionMm: 0,
      canineGuidanceSlopeDeg: 25,
      bennettAngleDeg: 5,
      cuspInclinationDeg: 0,
      condylarGuidanceDeg: 20,
      scheme: 'group_function',
    });

    const highClamped = clampOcclusionLateralInput({
      lateralExcursionMm: 12,
      canineGuidanceSlopeDeg: 90,
      bennettAngleDeg: 50,
      cuspInclinationDeg: 60,
      condylarGuidanceDeg: 80,
      scheme: 'bilateral_balanced',
    });

    expect(highClamped).toEqual({
      lateralExcursionMm: 5,
      canineGuidanceSlopeDeg: 65,
      bennettAngleDeg: 25,
      cuspInclinationDeg: 33,
      condylarGuidanceDeg: 50,
      scheme: 'bilateral_balanced',
    });
  });

  it('classifies rest state (L <= 0.1) as rest and optimal with zeroed offsets at L = 0', () => {
    const schemes: OcclusionScheme[] = [
      'canine_guided',
      'group_function',
      'bilateral_balanced',
    ];

    for (const scheme of schemes) {
      const zeroOut = solveLateralOcclusion({
        ...OCCLUSION_LATERAL_DEFAULTS,
        lateralExcursionMm: 0,
        scheme,
      });

      expect(zeroOut.lateralExcursionMm).toBe(0);
      expect(zeroOut.workingCanineGapMm).toBe(0);
      expect(zeroOut.workingMolarClearanceMm).toBe(0);
      expect(zeroOut.nonWorkingClearanceMm).toBe(0);
      expect(zeroOut.hasWorkingInterference).toBe(false);
      expect(zeroOut.hasBalancingInterference).toBe(false);
      expect(zeroOut.workingContactPattern).toBe('rest');
      expect(zeroOut.balanceStatus).toBe('optimal');
      expect(Object.is(zeroOut.mandibleShiftMm, -0)).toBe(false);
      expect(zeroOut.mandibleShiftMm).toBe(0);
      expect(zeroOut.mandibleDropMm).toBe(0);
      expect(zeroOut.laterotrusiveCondyleOffsetMm).toEqual({ x: 0, y: 0 });
      expect(zeroOut.mediotrusiveCondyleOffsetMm).toEqual({ x: 0, y: 0, zAnterior: 0 });
      expect(zeroOut.balancingCollisionDepthMm).toBe(0);

      const boundaryOut = solveLateralOcclusion({
        ...OCCLUSION_LATERAL_DEFAULTS,
        lateralExcursionMm: 0.1,
        bennettAngleDeg: 25,
        cuspInclinationDeg: 33,
        canineGuidanceSlopeDeg: 25,
        condylarGuidanceDeg: 20,
        scheme,
      });
      expect(boundaryOut.hasBalancingInterference).toBe(false);
      expect(boundaryOut.hasWorkingInterference).toBe(false);
      expect(boundaryOut.workingContactPattern).toBe('rest');
      expect(boundaryOut.balanceStatus).toBe('optimal');
    }
  });

  it('models canine-guided disclusion accurately with sign conventions (-x working, +y inferior)', () => {
    const out = solveLateralOcclusion(OCCLUSION_LATERAL_DEFAULTS);

    expect(out.lateralExcursionMm).toBe(2.5);
    expect(out.mandibleShiftMm).toBe(-2.5);
    expect(out.laterotrusiveCondyleOffsetMm.x).toBeLessThan(0);
    expect(out.laterotrusiveCondyleOffsetMm.y).toBe(0);
    expect(out.mediotrusiveCondyleOffsetMm.x).toBeLessThan(0);
    expect(out.mediotrusiveCondyleOffsetMm.y).toBeGreaterThan(0);
    expect(out.mediotrusiveCondyleOffsetMm.zAnterior).toBeGreaterThan(0);
    expect(Math.abs(out.laterotrusiveCondyleOffsetMm.x)).toBeCloseTo(
      0.25 * Math.abs(out.mediotrusiveCondyleOffsetMm.x),
      6,
    );

    expect(out.workingCanineGapMm).toBe(0);
    expect(out.workingMolarClearanceMm).toBeGreaterThan(0.3);
    expect(out.nonWorkingClearanceMm).toBeGreaterThan(0.4);
    expect(out.hasWorkingInterference).toBe(false);
    expect(out.hasBalancingInterference).toBe(false);
    expect(out.balancingCollisionDepthMm).toBe(0);
    expect(out.workingContactPattern).toBe('canine_guidance');
    expect(out.balanceStatus).toBe('optimal');
    expect(out.mandibleDropMm).toBeCloseTo(2.5 * Math.tan((48 * Math.PI) / 180), 6);
  });

  it('models canine-guided disclusion_gap and working interference transitions', () => {
    // Moderate disclusion but below optimal threshold (< 0.4 non-working or < 0.3 working)
    const gapOut = solveLateralOcclusion({
      ...OCCLUSION_LATERAL_DEFAULTS,
      lateralExcursionMm: 1.0,
      canineGuidanceSlopeDeg: 34,
      cuspInclinationDeg: 18,
      condylarGuidanceDeg: 32,
      bennettAngleDeg: 12,
      scheme: 'canine_guided',
    });
    expect(gapOut.hasWorkingInterference).toBe(false);
    expect(gapOut.hasBalancingInterference).toBe(false);
    expect(gapOut.workingContactPattern).toBe('canine_guidance');
    expect(gapOut.balanceStatus).toBe('disclusion_gap');

    // Working-side molar cusp steeper than canine slope without balancing interference
    const workingInterfOut = solveLateralOcclusion({
      ...OCCLUSION_LATERAL_DEFAULTS,
      lateralExcursionMm: 2.5,
      canineGuidanceSlopeDeg: 26,
      cuspInclinationDeg: 32,
      condylarGuidanceDeg: 48,
      bennettAngleDeg: 5,
      scheme: 'canine_guided',
    });
    expect(workingInterfOut.workingMolarClearanceMm).toBeLessThan(-0.05);
    expect(workingInterfOut.hasWorkingInterference).toBe(true);
    expect(workingInterfOut.hasBalancingInterference).toBe(false);
    expect(workingInterfOut.workingContactPattern).toBe('group_function');
    expect(workingInterfOut.balanceStatus).toBe('interference');
  });

  it('models group function with controlled working contact and non-working disclusion', () => {
    const optimalOut = solveLateralOcclusion({
      ...OCCLUSION_LATERAL_DEFAULTS,
      scheme: 'group_function',
    });
    expect(optimalOut.workingMolarClearanceMm).toBeGreaterThanOrEqual(0);
    expect(optimalOut.workingMolarClearanceMm).toBeLessThanOrEqual(0.15);
    expect(optimalOut.nonWorkingClearanceMm).toBeGreaterThanOrEqual(0.35);
    expect(optimalOut.workingContactPattern).toBe('group_function');
    expect(optimalOut.balanceStatus).toBe('optimal');

    const gapOut = solveLateralOcclusion({
      ...OCCLUSION_LATERAL_DEFAULTS,
      lateralExcursionMm: 1.0,
      canineGuidanceSlopeDeg: 36,
      condylarGuidanceDeg: 28,
      cuspInclinationDeg: 20,
      bennettAngleDeg: 15,
      scheme: 'group_function',
    });
    expect(gapOut.nonWorkingClearanceMm).toBeGreaterThan(-0.05);
    expect(gapOut.nonWorkingClearanceMm).toBeLessThan(0.35);
    expect(gapOut.workingContactPattern).toBe('group_function');
    expect(gapOut.balanceStatus).toBe('disclusion_gap');
  });

  it('detects balancing interference (steep Bennett + steep cusp + low condylar/canine slope) and applies fulcrum lift', () => {
    const canineSlope = 28;
    const L = 3.5;
    const out = solveLateralOcclusion({
      lateralExcursionMm: L,
      canineGuidanceSlopeDeg: canineSlope,
      bennettAngleDeg: 25,
      cuspInclinationDeg: 33,
      condylarGuidanceDeg: 20,
      scheme: 'canine_guided',
    });

    const expectedCanineDrop = L * Math.tan((canineSlope * Math.PI) / 180);

    expect(out.nonWorkingClearanceMm).toBeLessThan(-0.05);
    expect(out.hasBalancingInterference).toBe(true);
    expect(out.balancingCollisionDepthMm).toBeCloseTo(
      Math.abs(out.nonWorkingClearanceMm),
      6,
    );
    expect(out.workingCanineGapMm).toBeCloseTo(out.balancingCollisionDepthMm, 6);
    expect(out.mandibleDropMm).toBeCloseTo(
      expectedCanineDrop + out.balancingCollisionDepthMm,
      6,
    );
    expect(out.workingContactPattern).toBe('balancing_interference');
    expect(out.balanceStatus).toBe('interference');
  });

  it('models bilateral balanced occlusion (optimal, disclusion_gap, and interference)', () => {
    const optimalOut = solveLateralOcclusion({
      lateralExcursionMm: 2.5,
      canineGuidanceSlopeDeg: 30,
      condylarGuidanceDeg: 30,
      cuspInclinationDeg: 18,
      bennettAngleDeg: 12,
      scheme: 'bilateral_balanced',
    });
    expect(optimalOut.workingMolarClearanceMm).toBe(0);
    expect(Math.abs(optimalOut.nonWorkingClearanceMm)).toBeLessThanOrEqual(0.25);
    expect(optimalOut.hasBalancingInterference).toBe(false);
    expect(optimalOut.workingContactPattern).toBe('group_function');
    expect(optimalOut.balanceStatus).toBe('optimal');
    expect(optimalOut.mandibleDropMm).toBeCloseTo(
      2.5 * Math.tan((18 * Math.PI) / 180),
      6,
    );

    const gapOut = solveLateralOcclusion({
      lateralExcursionMm: 4.0,
      canineGuidanceSlopeDeg: 60,
      condylarGuidanceDeg: 45,
      cuspInclinationDeg: 5,
      bennettAngleDeg: 5,
      scheme: 'bilateral_balanced',
    });
    expect(gapOut.nonWorkingClearanceMm).toBeGreaterThan(0.25);
    expect(gapOut.balanceStatus).toBe('disclusion_gap');

    const interfOut = solveLateralOcclusion({
      lateralExcursionMm: 4.0,
      canineGuidanceSlopeDeg: 25,
      condylarGuidanceDeg: 20,
      cuspInclinationDeg: 33,
      bennettAngleDeg: 25,
      scheme: 'bilateral_balanced',
    });
    expect(interfOut.nonWorkingClearanceMm).toBeLessThan(-0.25);
    expect(interfOut.hasBalancingInterference).toBe(true);
    expect(interfOut.workingContactPattern).toBe('balancing_interference');
    expect(interfOut.balanceStatus).toBe('interference');
  });

  it('produces finite, non-NaN outputs across all slider extremes', () => {
    const excursions = [0, 0.05, 0.1, 0.15, 2.5, 5];
    const canineSlopes = [25, 48, 65];
    const bennetts = [5, 15, 25];
    const cusps = [0, 20, 33];
    const condylars = [20, 30, 50];
    const schemes: OcclusionScheme[] = [
      'canine_guided',
      'group_function',
      'bilateral_balanced',
    ];

    for (const scheme of schemes) {
      for (const lateralExcursionMm of excursions) {
        for (const canineGuidanceSlopeDeg of canineSlopes) {
          for (const bennettAngleDeg of bennetts) {
            for (const cuspInclinationDeg of cusps) {
              for (const condylarGuidanceDeg of condylars) {
                const input: OcclusionLateralInput = {
                  lateralExcursionMm,
                  canineGuidanceSlopeDeg,
                  bennettAngleDeg,
                  cuspInclinationDeg,
                  condylarGuidanceDeg,
                  scheme,
                };
                const out = solveLateralOcclusion(input);
                const nums = [
                  out.lateralExcursionMm,
                  out.workingCanineGapMm,
                  out.workingMolarClearanceMm,
                  out.nonWorkingClearanceMm,
                  out.mandibleShiftMm,
                  out.mandibleDropMm,
                  out.laterotrusiveCondyleOffsetMm.x,
                  out.laterotrusiveCondyleOffsetMm.y,
                  out.mediotrusiveCondyleOffsetMm.x,
                  out.mediotrusiveCondyleOffsetMm.y,
                  out.mediotrusiveCondyleOffsetMm.zAnterior,
                  out.balancingCollisionDepthMm,
                ];
                for (const v of nums) {
                  expect(Number.isFinite(v)).toBe(true);
                  expect(Number.isNaN(v)).toBe(false);
                }
              }
            }
          }
        }
      }
    }
  });
});
