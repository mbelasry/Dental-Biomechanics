import { describe, expect, it } from 'vitest';
import {
  ATLAS_ARCH_LAYOUT,
  ATLAS_PRIMARY_ARCH_LAYOUT,
  ATLAS_STAGE_VIEWBOX,
  MANDIBULAR_BONE_PATH,
  MAXILLARY_BONE_PATH,
  PRIMARY_MANDIBULAR_BONE_PATH,
  PRIMARY_MAXILLARY_BONE_PATH,
  buildOcclusalMorphologySvg,
  buildToothMorphologySvg,
} from './atlasGeometry';
import { ALL_TEETH, PERMANENT_TEETH, PRIMARY_TEETH } from './dentalNomenclature';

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

  it('maintains non-overlapping tooth centers and non-colliding label anchors across all 32 permanent teeth', () => {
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

  it('provides finite, non-overlapping layout entries for all 20 primary teeth inside 800x500', () => {
    expect(Object.keys(ATLAS_PRIMARY_ARCH_LAYOUT)).toHaveLength(20);

    assertValidSvgPath(PRIMARY_MAXILLARY_BONE_PATH, 'PRIMARY_MAXILLARY_BONE_PATH');
    assertValidSvgPath(PRIMARY_MANDIBULAR_BONE_PATH, 'PRIMARY_MANDIBULAR_BONE_PATH');

    for (const tooth of PRIMARY_TEETH) {
      const entry = ATLAS_PRIMARY_ARCH_LAYOUT[tooth.fdi];
      expect(entry, `Missing primary layout for FDI ${tooth.fdi}`).toBeDefined();
      if (!entry) continue;

      expect(entry.x).toBeGreaterThan(40);
      expect(entry.x).toBeLessThan(ATLAS_STAGE_VIEWBOX.width - 40);
      expect(entry.y).toBeGreaterThan(40);
      expect(entry.y).toBeLessThan(ATLAS_STAGE_VIEWBOX.height - 40);

      expect(entry.lx).toBeGreaterThan(20);
      expect(entry.lx).toBeLessThan(ATLAS_STAGE_VIEWBOX.width - 20);
      expect(entry.ly).toBeGreaterThan(20);
      expect(entry.ly).toBeLessThan(ATLAS_STAGE_VIEWBOX.height - 20);

      if (tooth.position === 4 || tooth.position === 5) {
        // Primary molars use molar-sized widths rather than premolar sizes
        expect(entry.width).toBeGreaterThanOrEqual(27);
        expect(entry.depth).toBeGreaterThanOrEqual(25);
      }

      assertValidSvgPath(entry.crownPath, `primary.crownPath(${tooth.fdi})`);
      assertValidSvgPath(entry.detailPath, `primary.detailPath(${tooth.fdi})`);
      assertValidSvgPath(entry.pulpPath, `primary.pulpPath(${tooth.fdi})`);
    }

    const entries = PRIMARY_TEETH.map((t) => ATLAS_PRIMARY_ARCH_LAYOUT[t.fdi]!);
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const a = entries[i]!;
        const b = entries[j]!;

        const centerDist = Math.hypot(a.x - b.x, a.y - b.y);
        const minCenterDist = (a.width + b.width) * 0.45;
        expect(
          centerDist,
          `Primary tooth centers ${a.fdi} and ${b.fdi} too close (${centerDist.toFixed(2)} < ${minCenterDist.toFixed(2)})`,
        ).toBeGreaterThanOrEqual(minCenterDist);

        const labelDist = Math.hypot(a.lx - b.lx, a.ly - b.ly);
        expect(
          labelDist,
          `Primary labels ${a.fdi} and ${b.fdi} too close (${labelDist.toFixed(2)})`,
        ).toBeGreaterThanOrEqual(16);
      }
    }
  });

  it('builds valid bounded root and occlusal morphology SVGs for all 52 teeth', () => {
    const rootCountsSeen = new Set<number>();
    const classesSeen = new Set<string>();
    const cuspCountsSeen = new Set<number>();

    for (const tooth of ALL_TEETH) {
      rootCountsSeen.add(tooth.rootCount);
      classesSeen.add(tooth.toothClass);
      cuspCountsSeen.add(tooth.cuspCount);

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

      const occlusal = buildOcclusalMorphologySvg(tooth);
      expect(occlusal.viewBox).toBe('0 0 140 120');
      assertValidSvgPath(occlusal.crownOutlinePath, `occlusal.crownOutlinePath(${tooth.fdi})`);
      assertValidSvgPath(occlusal.groovePath, `occlusal.groovePath(${tooth.fdi})`);
      expect(occlusal.ridgePaths.length).toBeGreaterThanOrEqual(3);
      occlusal.ridgePaths.forEach((rp, idx) =>
        assertValidSvgPath(rp, `occlusal.ridgePaths[${idx}](${tooth.fdi})`),
      );

      expect(occlusal.cuspPoints).toHaveLength(tooth.cuspCount);
      for (const cp of occlusal.cuspPoints) {
        expect(cp.x).toBeGreaterThan(10);
        expect(cp.x).toBeLessThan(130);
        expect(cp.y).toBeGreaterThan(10);
        expect(cp.y).toBeLessThan(110);
        expect(cp.code.length).toBeGreaterThan(0);
      }

      expect(occlusal.fossaPoints).toHaveLength(tooth.fossaCount);
      for (const fp of occlusal.fossaPoints) {
        expect(fp.x).toBeGreaterThan(10);
        expect(fp.x).toBeLessThan(130);
        expect(fp.y).toBeGreaterThan(10);
        expect(fp.y).toBeLessThan(110);
      }
    }

    expect(rootCountsSeen).toEqual(new Set([1, 2, 3]));
    expect(classesSeen).toEqual(new Set(['incisor', 'canine', 'premolar', 'molar']));
    expect(cuspCountsSeen).toEqual(new Set([0, 1, 2, 3, 4, 5]));
  });
});
