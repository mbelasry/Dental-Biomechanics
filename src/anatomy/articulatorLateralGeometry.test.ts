import { describe, expect, it } from 'vitest';
import {
  OCCLUSION_LATERAL_DEFAULTS,
  solveLateralOcclusion,
} from '../engine/occlusionLateralSolver';
import type { OcclusionLateralInput, OcclusionScheme } from '../engine/types';
import {
  OCCLUSION_LATERAL_PX_PER_MM,
  OCCLUSION_LATERAL_VIEWBOX,
  buildArticulatorLateralGeometry,
} from './articulatorLateralGeometry';

function extractSvgCoords(pathD: string): Array<{ x: number; y: number }> {
  const nums = (pathD.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    pts.push({ x: nums[i]!, y: nums[i + 1]! });
  }
  return pts;
}

function assertPathInsideViewBox(d: string, label: string, allowEmpty = false): void {
  if (allowEmpty && d === '') return;
  expect(d.trim().length, `${label} should be non-empty`).toBeGreaterThan(0);
  expect(d, `${label} contains NaN/Infinity/undefined`).not.toMatch(/NaN|Infinity|undefined/i);
  const coords = extractSvgCoords(d);
  expect(coords.length, `${label} has coordinates`).toBeGreaterThan(0);
  for (const pt of coords) {
    expect(Number.isFinite(pt.x), `${label} x finite`).toBe(true);
    expect(Number.isFinite(pt.y), `${label} y finite`).toBe(true);
    expect(pt.x, `${label} x >= 0`).toBeGreaterThanOrEqual(0);
    expect(pt.x, `${label} x <= 800`).toBeLessThanOrEqual(800);
    expect(pt.y, `${label} y >= 0`).toBeGreaterThanOrEqual(0);
    expect(pt.y, `${label} y <= 500`).toBeLessThanOrEqual(500);
  }
}

describe('articulatorLateralGeometry', () => {
  it('exports expected viewBox and px/mm constants', () => {
    expect(OCCLUSION_LATERAL_VIEWBOX).toBe('0 0 800 500');
    expect(OCCLUSION_LATERAL_PX_PER_MM).toBe(8.0);
  });

  it('produces finite, viewBox-bounded paths and coordinates across all schemes and slider extremes', () => {
    const schemes: OcclusionScheme[] = [
      'canine_guided',
      'group_function',
      'bilateral_balanced',
    ];
    const cases: OcclusionLateralInput[] = [
      OCCLUSION_LATERAL_DEFAULTS,
      {
        lateralExcursionMm: 0,
        canineGuidanceSlopeDeg: 25,
        bennettAngleDeg: 5,
        cuspInclinationDeg: 0,
        condylarGuidanceDeg: 20,
        scheme: 'canine_guided',
      },
      {
        lateralExcursionMm: 5,
        canineGuidanceSlopeDeg: 65,
        bennettAngleDeg: 25,
        cuspInclinationDeg: 33,
        condylarGuidanceDeg: 50,
        scheme: 'canine_guided',
      },
      {
        lateralExcursionMm: 5,
        canineGuidanceSlopeDeg: 25,
        bennettAngleDeg: 25,
        cuspInclinationDeg: 33,
        condylarGuidanceDeg: 20,
        scheme: 'bilateral_balanced',
      },
      {
        lateralExcursionMm: 3.5,
        canineGuidanceSlopeDeg: 32,
        bennettAngleDeg: 20,
        cuspInclinationDeg: 26,
        condylarGuidanceDeg: 24,
        scheme: 'group_function',
      },
    ];

    for (const scheme of schemes) {
      for (const base of cases) {
        const input: OcclusionLateralInput = { ...base, scheme };
        const output = solveLateralOcclusion(input);
        const geo = buildArticulatorLateralGeometry(input, output);

        assertPathInsideViewBox(geo.workingFossaPath, 'workingFossaPath');
        assertPathInsideViewBox(geo.balancingFossaPath, 'balancingFossaPath');
        assertPathInsideViewBox(geo.maxillaOutlinePath, 'maxillaOutlinePath');
        assertPathInsideViewBox(geo.mandibleOutlinePath, 'mandibleOutlinePath');
        assertPathInsideViewBox(geo.upperWorkingCaninePath, 'upperWorkingCaninePath');
        assertPathInsideViewBox(geo.lowerWorkingCaninePath, 'lowerWorkingCaninePath');
        assertPathInsideViewBox(geo.upperWorkingMolarPath, 'upperWorkingMolarPath');
        assertPathInsideViewBox(geo.lowerWorkingMolarPath, 'lowerWorkingMolarPath');
        assertPathInsideViewBox(geo.upperBalancingMolarPath, 'upperBalancingMolarPath');
        assertPathInsideViewBox(geo.lowerBalancingMolarPath, 'lowerBalancingMolarPath');
        assertPathInsideViewBox(geo.workingClearanceWedgePath, 'workingClearanceWedgePath', true);
        assertPathInsideViewBox(
          geo.nonWorkingClearanceWedgePath,
          'nonWorkingClearanceWedgePath',
          true,
        );

        expect(geo.bennettAngleArcPath).not.toMatch(/NaN|Infinity|undefined/i);
        expect(geo.upperAnteriorPaths).toHaveLength(5);
        expect(geo.lowerAnteriorPaths).toHaveLength(5);
        for (const p of [...geo.upperAnteriorPaths, ...geo.lowerAnteriorPaths]) {
          assertPathInsideViewBox(p, 'anteriorCrownPath');
        }

        const points = [
          geo.workingCondyleRest,
          geo.workingCondyleLive,
          geo.balancingCondyleRest,
          geo.balancingCondyleLive,
          geo.occlusalPlaneStart,
          geo.occlusalPlaneEnd,
          geo.canineGuidanceRampStart,
          geo.canineGuidanceRampEnd,
          geo.workingCanineTipLive,
          geo.bennettSagittalRefStart,
          geo.bennettSagittalRefEnd,
          geo.bennettVectorStart,
          geo.bennettVectorEnd,
          geo.bennettLabelPos,
          geo.workingClearanceLabelPos,
          geo.nonWorkingClearanceLabelPos,
          geo.balancingCollisionPoint,
          geo.workingCollisionPoint,
          geo.dragHandlePos,
        ];
        for (const pt of points) {
          expect(Number.isFinite(pt.x)).toBe(true);
          expect(Number.isFinite(pt.y)).toBe(true);
          expect(pt.x).toBeGreaterThanOrEqual(0);
          expect(pt.x).toBeLessThanOrEqual(800);
          expect(pt.y).toBeGreaterThanOrEqual(0);
          expect(pt.y).toBeLessThanOrEqual(500);
        }
      }
    }
  });

  it('maintains non-overlapping leader shelf Y spacing (>= 32px per side) across inputs', () => {
    const inputs: OcclusionLateralInput[] = [
      OCCLUSION_LATERAL_DEFAULTS,
      {
        ...OCCLUSION_LATERAL_DEFAULTS,
        lateralExcursionMm: 5,
        canineGuidanceSlopeDeg: 65,
        bennettAngleDeg: 25,
      },
      {
        ...OCCLUSION_LATERAL_DEFAULTS,
        lateralExcursionMm: 0,
      },
    ];

    for (const input of inputs) {
      const output = solveLateralOcclusion(input);
      const geo = buildArticulatorLateralGeometry(input, output);

      const leftLeaders = [
        geo.leaders.workingCondyle,
        geo.leaders.canineGuidance,
        geo.leaders.workingClearance,
        geo.leaders.mandibularShift,
      ].sort((a, b) => a.textY - b.textY);

      const rightLeaders = [
        geo.leaders.balancingCondyle,
        geo.leaders.bennettAngle,
        geo.leaders.balancingClearance,
        geo.leaders.cuspInclination,
      ].sort((a, b) => a.textY - b.textY);

      for (let i = 1; i < leftLeaders.length; i++) {
        expect(leftLeaders[i]!.textY - leftLeaders[i - 1]!.textY).toBeGreaterThanOrEqual(32);
      }
      for (let i = 1; i < rightLeaders.length; i++) {
        expect(rightLeaders[i]!.textY - rightLeaders[i - 1]!.textY).toBeGreaterThanOrEqual(32);
      }

      for (const l of [...leftLeaders, ...rightLeaders]) {
        expect(l.textY).toBeGreaterThanOrEqual(60);
        expect(l.textY).toBeLessThanOrEqual(420);
        expect(Number.isFinite(l.elbow.x)).toBe(true);
        expect(Number.isFinite(l.elbow.y)).toBe(true);
        if (l.textAnchor === 'end') {
          expect(l.elbow.x).toBeGreaterThan(l.shelfEnd.x);
        } else {
          expect(l.elbow.x).toBeLessThan(l.shelfEnd.x);
        }
      }
    }
  });

  it('activates balancing collision marker and suppresses balancing wedge during balancing interference', () => {
    const healthyOutput = solveLateralOcclusion(OCCLUSION_LATERAL_DEFAULTS);
    const healthyGeo = buildArticulatorLateralGeometry(
      OCCLUSION_LATERAL_DEFAULTS,
      healthyOutput,
    );
    expect(healthyGeo.hasBalancingCollision).toBe(false);
    expect(healthyGeo.balancingCollisionDepthPx).toBe(0);
    expect(healthyGeo.workingClearanceWedgePath.length).toBeGreaterThan(0);
    expect(healthyGeo.nonWorkingClearanceWedgePath.length).toBeGreaterThan(0);

    const interfInput: OcclusionLateralInput = {
      lateralExcursionMm: 3.5,
      canineGuidanceSlopeDeg: 28,
      bennettAngleDeg: 25,
      cuspInclinationDeg: 33,
      condylarGuidanceDeg: 20,
      scheme: 'canine_guided',
    };
    const interfOutput = solveLateralOcclusion(interfInput);
    const interfGeo = buildArticulatorLateralGeometry(interfInput, interfOutput);

    expect(interfGeo.hasBalancingCollision).toBe(true);
    expect(interfGeo.balancingCollisionDepthPx).toBeGreaterThan(0);
    expect(interfGeo.nonWorkingClearanceWedgePath).toBe('');
    // Collision marker sits on balancing side (viewer right: x > midline) near occlusal plane
    expect(interfGeo.balancingCollisionPoint.x).toBeGreaterThan(interfGeo.midlineX);
    expect(interfGeo.balancingCollisionPoint.y).toBeGreaterThan(220);
    expect(interfGeo.balancingCollisionPoint.y).toBeLessThan(280);
  });

  it('shifts mandible & mediotrusive condyle toward patient right (-x) and inferiorly (+y)', () => {
    const restInput: OcclusionLateralInput = {
      ...OCCLUSION_LATERAL_DEFAULTS,
      lateralExcursionMm: 0,
    };
    const restGeo = buildArticulatorLateralGeometry(
      restInput,
      solveLateralOcclusion(restInput),
    );
    const activeGeo = buildArticulatorLateralGeometry(
      OCCLUSION_LATERAL_DEFAULTS,
      solveLateralOcclusion(OCCLUSION_LATERAL_DEFAULTS),
    );

    expect(activeGeo.dragHandlePos.x).toBeLessThan(restGeo.dragHandlePos.x);
    expect(activeGeo.workingCanineTipLive.x).toBeLessThan(restGeo.workingCanineTipLive.x);
    expect(activeGeo.workingCanineTipLive.y).toBeGreaterThan(restGeo.workingCanineTipLive.y);
    expect(activeGeo.balancingCondyleLive.x).toBeLessThan(restGeo.balancingCondyleLive.x);
    expect(activeGeo.balancingCondyleLive.y).toBeGreaterThan(restGeo.balancingCondyleLive.y);
    expect(activeGeo.workingCondyleLive.x).toBeLessThan(restGeo.workingCondyleLive.x);
  });
});
