import { describe, expect, it } from 'vitest';
import { isWebGLAvailable } from '../utils/webgl';
import { ALL_TEETH } from './dentalNomenclature';
import {
  DENTAL_3D_MANIFEST,
  INVERTED_MAXILLARY_VARIANT_PATHS,
  JAW_3D_ASSETS,
  MOLAR_16_26_VARIANTS,
  getAll3DAssetPaths,
  getArch3DEntries,
  getTooth3DEntry,
} from './dental3dManifest';

describe('dental3dManifest', () => {
  it('maps all 52 FDI teeth (32 permanent + 20 primary)', () => {
    expect(DENTAL_3D_MANIFEST.size).toBe(52);
    expect(getArch3DEntries('permanent')).toHaveLength(32);
    expect(getArch3DEntries('primary')).toHaveLength(20);

    for (const tooth of ALL_TEETH) {
      const entry = DENTAL_3D_MANIFEST.get(tooth.fdi);
      expect(entry).toBeDefined();
      expect(entry?.dentition).toBe(tooth.dentition);
      expect(entry?.arch).toBe(tooth.arch);
      expect(entry?.side).toBe(tooth.side);
      expect(entry?.position).toBe(tooth.position);
    }
  });

  it('exposes exactly 30 unique GLB asset paths under /models/atlas/', () => {
    const paths = getAll3DAssetPaths();
    expect(paths).toHaveLength(30);
    expect(new Set(paths).size).toBe(30);
    expect(paths).toContain(JAW_3D_ASSETS.maxilla);
    expect(paths).toContain(JAW_3D_ASSETS.mandible);
    expect(paths).toContain(MOLAR_16_26_VARIANTS.standard);
    expect(paths).toContain(MOLAR_16_26_VARIANTS.carabelli);
    expect(paths).toContain(MOLAR_16_26_VARIANTS.two_canals);

    for (const assetPath of paths) {
      expect(assetPath).toMatch(
        /^\/models\/atlas\/(maxilla|mandible|individual-teeth|primary-teeth)\/[a-z0-9_]+\.glb$/,
      );
    }
  });

  it('enforces contralateral mirrorX and symmetric horseshoe archPose coordinates', () => {
    for (const entry of DENTAL_3D_MANIFEST.values()) {
      expect(Number.isFinite(entry.archPose.x)).toBe(true);
      expect(Number.isFinite(entry.archPose.y)).toBe(true);
      expect(Number.isFinite(entry.archPose.z)).toBe(true);
      expect(Number.isFinite(entry.archPose.rotX)).toBe(true);
      expect(Number.isFinite(entry.archPose.rotY)).toBe(true);
      expect(Number.isFinite(entry.archPose.rotZ)).toBe(true);
      expect(Number.isFinite(entry.archPose.scale)).toBe(true);
      expect(entry.archPose.scale).toBeGreaterThan(0);

      if (entry.side === 'right') {
        expect(entry.mirrorX).toBe(true);
        expect(entry.archPose.x).toBeLessThan(0);
      } else {
        expect(entry.mirrorX).toBe(false);
        expect(entry.archPose.x).toBeGreaterThan(0);
      }

      if (entry.arch === 'maxillary') {
        expect(entry.archPose.y).toBeGreaterThan(0);
      } else {
        expect(entry.archPose.y).toBeLessThan(0);
      }
    }

    const pairs: Array<[string, string]> = [
      ['11', '21'],
      ['16', '26'],
      ['48', '38'],
      ['51', '61'],
      ['85', '75'],
    ];
    for (const [rightFdi, leftFdi] of pairs) {
      const right = getTooth3DEntry(rightFdi);
      const left = getTooth3DEntry(leftFdi);
      expect(right.glbPath).toBe(left.glbPath);
      expect(right.archPose.x).toBeCloseTo(-left.archPose.x, 4);
      expect(right.archPose.y).toBeCloseTo(left.archPose.y, 4);
      expect(right.archPose.z).toBeCloseTo(left.archPose.z, 4);
      expect(right.archPose.scale).toBeCloseTo(left.archPose.scale, 4);
      expect(right.archPose.rotY).toBeCloseTo(-left.archPose.rotY, 4);
    }
  });

  it('orders arch horseshoe depth Z monotonically from anterior central incisor to posterior molar', () => {
    const permUpperRight = ['11', '12', '13', '14', '15', '16', '17', '18'].map((f) =>
      getTooth3DEntry(f),
    );
    for (let i = 1; i < permUpperRight.length; i++) {
      expect(permUpperRight[i]!.archPose.z).toBeLessThan(permUpperRight[i - 1]!.archPose.z);
      expect(Math.abs(permUpperRight[i]!.archPose.x)).toBeGreaterThan(
        Math.abs(permUpperRight[i - 1]!.archPose.x),
      );
    }

    const primLowerLeft = ['71', '72', '73', '74', '75'].map((f) => getTooth3DEntry(f));
    for (let i = 1; i < primLowerLeft.length; i++) {
      expect(primLowerLeft[i]!.archPose.z).toBeLessThan(primLowerLeft[i - 1]!.archPose.z);
      expect(primLowerLeft[i]!.archPose.x).toBeGreaterThan(primLowerLeft[i - 1]!.archPose.x);
    }
  });

  it('validates canonicalFrame orientation, CEJ bounds, and unit labialNormal', () => {
    for (const entry of DENTAL_3D_MANIFEST.values()) {
      const { cejNormalizedY, coronalSignY, labialNormal, rootHeightFraction } =
        entry.canonicalFrame;

      expect(coronalSignY).toBe(entry.arch === 'maxillary' ? -1 : 1);
      expect(rootHeightFraction).toBeGreaterThan(0.4);
      expect(rootHeightFraction).toBeLessThan(0.8);
      expect(cejNormalizedY).toBeGreaterThan(-0.5);
      expect(cejNormalizedY).toBeLessThan(0.5);

      const normLen = Math.hypot(labialNormal[0], labialNormal[1], labialNormal[2]);
      expect(normLen).toBeCloseTo(1, 3);

      expect(entry.rawBounds.sizeX).toBeGreaterThan(0);
      expect(entry.rawBounds.sizeY).toBeGreaterThan(0);
      expect(entry.rawBounds.sizeZ).toBeGreaterThan(0);
    }
  });

  it('falls back safely to FDI 11 for unknown tooth codes and preserves metadata on 16/26 molar variants', () => {
    const f11 = getTooth3DEntry('11');
    expect(getTooth3DEntry('99')).toEqual(f11);
    expect(getTooth3DEntry('')).toEqual(f11);
    expect(getTooth3DEntry('invalid')).toEqual(f11);

    for (const fdi of ['16', '26'] as const) {
      const base = getTooth3DEntry(fdi);
      const carabelli = getTooth3DEntry(fdi, 'carabelli');
      const twoCanals = getTooth3DEntry(fdi, 'two_canals');

      expect(carabelli.glbPath).toBe(MOLAR_16_26_VARIANTS.carabelli);
      expect(twoCanals.glbPath).toBe(MOLAR_16_26_VARIANTS.two_canals);
      expect(INVERTED_MAXILLARY_VARIANT_PATHS.has(carabelli.glbPath)).toBe(true);
      expect(INVERTED_MAXILLARY_VARIANT_PATHS.has(twoCanals.glbPath)).toBe(true);

      expect(carabelli.mirrorX).toBe(base.mirrorX);
      expect(carabelli.canonicalFrame).toEqual(base.canonicalFrame);
      expect(carabelli.archPose).toEqual(base.archPose);

      expect(twoCanals.mirrorX).toBe(base.mirrorX);
      expect(twoCanals.canonicalFrame).toEqual(base.canonicalFrame);
      expect(twoCanals.archPose).toEqual(base.archPose);
    }

    expect(getTooth3DEntry('11', 'carabelli')).toEqual(f11);
  });

  it('keeps isWebGLAvailable safe in Node test environment', () => {
    expect(isWebGLAvailable()).toBe(true);
  });
});
