import { describe, expect, it } from 'vitest';
import {
  ATLAS_ARCH_LAYOUT,
  ATLAS_STAGE_VIEWBOX,
  MANDIBULAR_BONE_PATH,
  MAXILLARY_BONE_PATH,
  buildToothMorphologySvg,
} from './atlasGeometry';
import { PERMANENT_TEETH } from './dentalNomenclature';

function extractPathNumbers(d: string): number[] {
  const matches = d.match(/-?\d+(?:\.\d+)?/g) ?? [];
  return matches.map(Number);
}

function assertValidSvgPath(d: string, label: string): void {
  expect(d.trim().length, `${label} should be non-empty`).toBeGreaterThan(0);
  expect(d, `${label} should not contain NaN`).not.toMatch(/NaN/i);
  expect(d, `${label} should not contain Infinity`).not.toMatch(/Infinity/i);
  expect(d, `${label} should not contain undefined`).not.toMatch(/undefined/i);
  expect(d.trim().startsWith('M '), `${label} should start with M`).toBe(true);
  const nums = extractPathNumbers(d);
  expect(nums.length, `${label} should contain numeric coordinates`).toBeGreaterThan(0);
  for (const n of nums) {
    expect(Number.isFinite(n), `${label} has non-finite coordinate`).toBe(true);
  }
}

describe('atlasGeometry', () => {
  it('provides finite, viewBox-bounded layout entries for all 32 permanent teeth', () => {
    expect(Object.keys(ATLAS_ARCH_LAYOUT)).toHaveLength(32);

    assertValidSvgPath(MAXILLARY_BONE_PATH, 'MAXILLARY_BONE_PATH');
    assertValidSvgPath(MANDIBULAR_BONE_PATH, 'MANDIBULAR_BONE_PATH');

    for (const tooth of PERMANENT_TEETH) {
      const entry = ATLAS_ARCH_LAYOUT[tooth.fdi];
      expect(entry, `Missing layout for FDI ${tooth.fdi}`).toBeDefined();
      if (!entry) continue;

      expect(Number.isFinite(entry.x)).toBe(true);
      expect(Number.isFinite(entry.y)).toBe(true);
      expect(Number.isFinite(entry.angleDeg)).toBe(true);
      expect(Number.isFinite(entry.width)).toBe(true);
      expect(Number.isFinite(entry.depth)).toBe(true);
      expect(Number.isFinite(entry.lx)).toBe(true);
      expect(Number.isFinite(entry.ly)).toBe(true);

      expect(entry.width).toBeGreaterThan(0);
      expect(entry.depth).toBeGreaterThan(0);

      // Keep tooth centers and labels comfortably inside the 800x500 viewBox
      expect(entry.x).toBeGreaterThan(40);
      expect(entry.x).toBeLessThan(ATLAS_STAGE_VIEWBOX.width - 40);
      expect(entry.y).toBeGreaterThan(40);
      expect(entry.y).toBeLessThan(ATLAS_STAGE_VIEWBOX.height - 40);

      expect(entry.lx).toBeGreaterThan(20);
      expect(entry.lx).toBeLessThan(ATLAS_STAGE_VIEWBOX.width - 20);
      expect(entry.ly).toBeGreaterThan(20);
      expect(entry.ly).toBeLessThan(ATLAS_STAGE_VIEWBOX.height - 20);

      assertValidSvgPath(entry.crownPath, `crownPath(${tooth.fdi})`);
      assertValidSvgPath(entry.detailPath, `detailPath(${tooth.fdi})`);
      assertValidSvgPath(entry.pulpPath, `pulpPath(${tooth.fdi})`);
    }
  });

  it('maintains non-overlapping tooth centers and non-colliding label anchors across all 32 teeth', () => {
    const entries = PERMANENT_TEETH.map((t) => ATLAS_ARCH_LAYOUT[t.fdi]!);

    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const a = entries[i]!;
        const b = entries[j]!;

        const centerDist = Math.hypot(a.x - b.x, a.y - b.y);
        const minCenterDist = (a.width + b.width) * 0.45;
        expect(
          centerDist,
          `Tooth centers ${a.fdi} and ${b.fdi} too close (${centerDist.toFixed(2)} < ${minCenterDist.toFixed(2)})`,
        ).toBeGreaterThanOrEqual(minCenterDist);

        const labelDist = Math.hypot(a.lx - b.lx, a.ly - b.ly);
        expect(
          labelDist,
          `Labels ${a.fdi} and ${b.fdi} too close (${labelDist.toFixed(2)})`,
        ).toBeGreaterThanOrEqual(16);
      }
    }
  });

  it('builds valid bounded morphology SVGs for all 1-, 2-, and 3-root teeth', () => {
    const rootCountsSeen = new Set<number>();

    for (const tooth of PERMANENT_TEETH) {
      rootCountsSeen.add(tooth.rootCount);
      const morph = buildToothMorphologySvg(tooth);

      expect(morph.viewBox).toBe('0 0 140 160');
      expect(morph.incisalY).toBeGreaterThan(0);
      expect(morph.incisalY).toBeLessThan(morph.cejY);
      expect(morph.cejY).toBeLessThan(morph.crestY);
      expect(morph.crestY).toBeLessThan(morph.apexY);
      expect(morph.apexY).toBeLessThanOrEqual(152);

      assertValidSvgPath(morph.enamelPath, `morph.enamelPath(${tooth.fdi})`);
      assertValidSvgPath(morph.dentinPath, `morph.dentinPath(${tooth.fdi})`);
      assertValidSvgPath(morph.pulpPath, `morph.pulpPath(${tooth.fdi})`);
      assertValidSvgPath(morph.bonePath, `morph.bonePath(${tooth.fdi})`);
    }

    expect(rootCountsSeen).toEqual(new Set([1, 2, 3]));
  });
});
