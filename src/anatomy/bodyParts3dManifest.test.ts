import { describe, expect, it } from 'vitest';
import {
  BODYPARTS3D_BY_NODE_NAME,
  BODYPARTS3D_CONTEXT_NODES,
  BODYPARTS3D_GLB_PATH,
  BODYPARTS3D_METRICS,
  BODYPARTS3D_PERMANENT_FDIS,
  BODYPARTS3D_STRUCTURES,
  BODYPARTS3D_TOOTH_BY_FDI,
  classifyBodyParts3DMeshName,
  getBodyParts3DStructure,
  getBodyParts3DToothByFdi,
  getThirdMolarAnchorPose,
} from './bodyParts3dManifest';

const EXPECTED_FDIS = [
  '11', '12', '13', '14', '15', '16', '17',
  '21', '22', '23', '24', '25', '26', '27',
  '31', '32', '33', '34', '35', '36', '37',
  '41', '42', '43', '44', '45', '46', '47',
];

function expectFiniteTuple(vec: readonly number[], len = 3) {
  expect(vec).toHaveLength(len);
  for (const v of vec) {
    expect(Number.isFinite(v)).toBe(true);
  }
}

describe('bodyParts3dManifest', () => {
  it('contains exactly 33 structures (28 permanent teeth + 5 anatomical context meshes)', () => {
    expect(BODYPARTS3D_GLB_PATH).toBe('/models/bodyparts3d/teeth.glb');
    expect(BODYPARTS3D_STRUCTURES).toHaveLength(33);
    expect(BODYPARTS3D_BY_NODE_NAME.size).toBe(33);

    const teeth = BODYPARTS3D_STRUCTURES.filter((s) => s.role === 'tooth');
    const context = BODYPARTS3D_STRUCTURES.filter((s) => s.role !== 'tooth');
    expect(teeth).toHaveLength(28);
    expect(context).toHaveLength(5);

    expect(getBodyParts3DStructure(BODYPARTS3D_CONTEXT_NODES.upperGum)?.role).toBe('upper_gum');
    expect(getBodyParts3DStructure(BODYPARTS3D_CONTEXT_NODES.lowerGum)?.role).toBe('lower_gum');
    expect(getBodyParts3DStructure(BODYPARTS3D_CONTEXT_NODES.rightMaxilla)?.role).toBe('right_maxilla');
    expect(getBodyParts3DStructure(BODYPARTS3D_CONTEXT_NODES.leftMaxilla)?.role).toBe('left_maxilla');
    expect(getBodyParts3DStructure(BODYPARTS3D_CONTEXT_NODES.mandible)?.role).toBe('mandible');
  });

  it('maps the exact 28 permanent FDI codes and excludes third molars (handled via Dundee)', () => {
    expect(BODYPARTS3D_TOOTH_BY_FDI.size).toBe(28);
    expect(BODYPARTS3D_PERMANENT_FDIS.size).toBe(28);

    for (const fdi of EXPECTED_FDIS) {
      expect(BODYPARTS3D_PERMANENT_FDIS.has(fdi)).toBe(true);
      const entry = getBodyParts3DToothByFdi(fdi);
      expect(entry).toBeDefined();
      expect(entry?.fdi).toBe(fdi);
      expect(getBodyParts3DStructure(entry!.nodeName)?.fdi).toBe(fdi);
    }

    for (const thirdMolar of ['18', '28', '38', '48']) {
      expect(BODYPARTS3D_PERMANENT_FDIS.has(thirdMolar)).toBe(false);
      expect(getBodyParts3DToothByFdi(thirdMolar)).toBeUndefined();
    }
  });

  it('has finite calibrated world centers, anchors, rawBounds, and valid mandibular metrics', () => {
    for (const s of BODYPARTS3D_STRUCTURES) {
      expectFiniteTuple(s.worldCenter);
      expectFiniteTuple(s.rawBounds.min);
      expectFiniteTuple(s.rawBounds.max);
      expectFiniteTuple(s.rawBounds.size);
      expect(s.rawBounds.size[0]).toBeGreaterThan(0);
      expect(s.rawBounds.size[1]).toBeGreaterThan(0);
      expect(s.rawBounds.size[2]).toBeGreaterThan(0);

      if (s.role === 'tooth') {
        expect(s.crownAnchor).toBeDefined();
        expect(s.labelAnchor).toBeDefined();
        expect(s.rootApexAnchor).toBeDefined();
        expectFiniteTuple(s.crownAnchor!);
        expectFiniteTuple(s.labelAnchor!);
        expectFiniteTuple(s.rootApexAnchor!);
      }
    }

    expect(BODYPARTS3D_METRICS.worldScale).toBeGreaterThan(0);
    expect(BODYPARTS3D_METRICS.mmToWorld).toBeGreaterThan(0);
    expectFiniteTuple(BODYPARTS3D_METRICS.alignRotation);
    expectFiniteTuple(BODYPARTS3D_METRICS.originOffset);
    expectFiniteTuple(BODYPARTS3D_METRICS.condylePivot);
    expect(BODYPARTS3D_METRICS.condylePivot[0]).toBe(0);
    expect(BODYPARTS3D_METRICS.condylePivot[1]).toBeGreaterThan(0);
    expect(BODYPARTS3D_METRICS.condylePivot[2]).toBeLessThan(0);
    expect(BODYPARTS3D_METRICS.condyleHalfWidth).toBeGreaterThan(0);
    expectFiniteTuple(BODYPARTS3D_METRICS.upperIncisorWorld);
    expectFiniteTuple(BODYPARTS3D_METRICS.lowerIncisorWorld);
    expectFiniteTuple(BODYPARTS3D_METRICS.archBounds.min);
    expectFiniteTuple(BODYPARTS3D_METRICS.archBounds.max);
  });

  it('preserves anatomical bilateral symmetry and monotonic posterior arch progression', () => {
    const t11 = getBodyParts3DToothByFdi('11')!;
    const t21 = getBodyParts3DToothByFdi('21')!;
    expect(t11.worldCenter[0]).toBeLessThan(0);
    expect(t21.worldCenter[0]).toBeGreaterThan(0);
    expect(Math.abs(t11.worldCenter[0] + t21.worldCenter[0])).toBeLessThan(0.05);

    const upperRight = ['11', '12', '13', '14', '15', '16', '17'].map(
      (fdi) => getBodyParts3DToothByFdi(fdi)!,
    );
    for (let i = 1; i < upperRight.length; i++) {
      const curr = upperRight[i]!;
      const prev = upperRight[i - 1]!;
      expect(curr.worldCenter[2]).toBeLessThan(prev.worldCenter[2]);
    }

    const lowerLeft = ['31', '32', '33', '34', '35', '36', '37'].map(
      (fdi) => getBodyParts3DToothByFdi(fdi)!,
    );
    for (let i = 1; i < lowerLeft.length; i++) {
      const curr = lowerLeft[i]!;
      const prev = lowerLeft[i - 1]!;
      expect(curr.worldCenter[2]).toBeLessThanOrEqual(prev.worldCenter[2] + 0.01);
    }
  });

  it('classifies exact and Three.js primitive-suffixed mesh names and returns undefined safely for unknowns', () => {
    expect(classifyBodyParts3DMeshName('mandible')?.role).toBe('mandible');
    expect(classifyBodyParts3DMeshName('upper-right-first-molar_primitive_0')?.fdi).toBe('16');
    expect(classifyBodyParts3DMeshName('lower-left-canine_1')?.fdi).toBe('33');
    expect(classifyBodyParts3DMeshName('unknown-mesh')).toBeUndefined();
    expect(classifyBodyParts3DMeshName('')).toBeUndefined();
    expect(getBodyParts3DStructure('missing')).toBeUndefined();
    expect(getBodyParts3DToothByFdi('99')).toBeUndefined();
  });

  it('computes non-colliding Dundee third molar anchor poses posterior to second molars', () => {
    const p18 = getThirdMolarAnchorPose('18');
    const p28 = getThirdMolarAnchorPose('28');
    const p38 = getThirdMolarAnchorPose('38');
    const p48 = getThirdMolarAnchorPose('48');

    expect(p18.mirrorX).toBe(true);
    expect(p48.mirrorX).toBe(true);
    expect(p28.mirrorX).toBe(false);
    expect(p38.mirrorX).toBe(false);

    expect(p18.position[0]).toBeLessThan(0);
    expect(p28.position[0]).toBeGreaterThan(0);
    expect(p18.position[2]).toBeLessThan(getBodyParts3DToothByFdi('17')!.worldCenter[2]);
    expect(p28.position[2]).toBeLessThan(getBodyParts3DToothByFdi('27')!.worldCenter[2]);
    expect(p38.position[2]).toBeLessThan(getBodyParts3DToothByFdi('37')!.worldCenter[2]);
    expect(p48.position[2]).toBeLessThan(getBodyParts3DToothByFdi('47')!.worldCenter[2]);
    expect(p18.scale).toBeGreaterThan(0);
    expect(p38.scale).toBeGreaterThan(0);
  });
});
