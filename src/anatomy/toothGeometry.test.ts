import { describe, expect, it } from 'vitest';
import { BRACKET_REPRESENTATIVE_FDIS } from './dentalNomenclature';
import {
  BRACKET_STAGE_VIEWBOX,
  buildAlignerAppliancePaths,
  buildAlveolarBonePaths,
  buildPdlRibbonSegments,
  buildTadMiniscrewGeometry,
  buildToothPaths,
  getBracketToothGeometrySpec,
  getBracketViewTransform,
  getRootLabialXMm,
  getRootLingualXMm,
  mmPointToSvg,
  svgPointToMm,
} from './toothGeometry';
import { solveBracket } from '../engine/bracketSolver';

function extractSvgCoords(pathD: string): Array<{ x: number; y: number }> {
  const nums = (pathD.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    pts.push({ x: nums[i]!, y: nums[i + 1]! });
  }
  return pts;
}

describe('toothGeometry', () => {
  it('roundtrips mmPointToSvg and svgPointToMm accurately for all representative teeth', () => {
    for (const fdi of BRACKET_REPRESENTATIVE_FDIS) {
      const samplePts = [
        { xMm: 0, yMm: 0 },
        { xMm: -4.15, yMm: -4.3 },
        { xMm: 3.75, yMm: 14.0 },
      ];
      for (const pt of samplePts) {
        const svg = mmPointToSvg(pt.xMm, pt.yMm, fdi);
        const back = svgPointToMm(svg.x, svg.y, fdi);
        expect(back.xMm).toBeCloseTo(pt.xMm, 6);
        expect(back.yMm).toBeCloseTo(pt.yMm, 6);
      }
    }
  });

  it('fits canine (13) root and alveolar bone comfortably inside 0..500 viewBox above bottom overlays', () => {
    const spec13 = getBracketToothGeometrySpec('13');
    const vt13 = getBracketViewTransform('13');
    expect(vt13.cejY).toBe(196);
    expect(vt13.pxPerMm).toBe(13.0);

    const toothPaths = buildToothPaths('13');
    const bonePaths = buildAlveolarBonePaths(spec13.healthyCrestYMm, '13');
    const allPaths = [
      toothPaths.enamelPath,
      toothPaths.dentinPath,
      toothPaths.pulpPath,
      toothPaths.fullOutlinePath,
      bonePaths.labialTrabecularPath,
      bonePaths.lingualTrabecularPath,
      bonePaths.periapicalTrabecularPath,
    ];

    let minY = Infinity;
    let maxY = -Infinity;
    for (const path of allPaths) {
      expect(path).not.toMatch(/NaN|Infinity|undefined/);
      for (const pt of extractSvgCoords(path)) {
        expect(pt.x).toBeGreaterThanOrEqual(0);
        expect(pt.x).toBeLessThanOrEqual(BRACKET_STAGE_VIEWBOX.width);
        minY = Math.min(minY, pt.y);
        maxY = Math.max(maxY, pt.y);
      }
    }

    expect(minY).toBeGreaterThan(40);
    // Keep canine bone base well above bottom stage controls (< 460 in 500px viewBox)
    expect(maxY).toBeLessThan(460);
  });

  it('keeps 2-root first premolar (14) root, canals, and interradicular septum inside socket bounds across bone levels', () => {
    const spec14 = getBracketToothGeometrySpec('14');
    expect(spec14.rootCount).toBe(2);

    const toothPaths = buildToothPaths('14');
    expect(toothPaths.dentinPath).not.toMatch(/NaN|Infinity/);
    expect(toothPaths.pulpPath).not.toMatch(/NaN|Infinity/);

    // Check root symmetry and socket containment from CEJ (y=0) to apex (y=14.0)
    for (let y = 0; y <= spec14.rootLengthMm; y += 0.5) {
      const labX = getRootLabialXMm(y, '14');
      const lingX = getRootLingualXMm(y, '14');
      expect(labX).toBeLessThan(0);
      expect(lingX).toBeCloseTo(-labX, 6);
      expect(labX - spec14.pdlWidthMm).toBeGreaterThan(spec14.labialOuterBoneXMm + 1.0);
      expect(lingX + spec14.pdlWidthMm).toBeLessThan(spec14.lingualOuterBoneXMm - 1.0);
    }

    for (const bonePct of [25, 40, 60, 80, 100]) {
      const out = solveBracket(
        {
          forceCN: 150,
          angleDeg: -20,
          powerArmMm: 6,
          counterMomentCNmm: 400,
          boneHeightPct: bonePct,
          perioState: bonePct < 90 ? 'perio' : 'healthy',
        },
        '14',
      );
      const bonePaths = buildAlveolarBonePaths(out.alveolarCrestYMm, '14');
      const pdl = buildPdlRibbonSegments(out.pdlProfile, '14');

      expect(pdl).toHaveLength(30);
      for (const seg of pdl) {
        expect(seg.path).not.toMatch(/NaN|Infinity/);
        expect(Number.isFinite(seg.opacity)).toBe(true);
      }

      for (const path of [
        bonePaths.labialTrabecularPath,
        bonePaths.labialCorticalPath,
        bonePaths.lingualTrabecularPath,
        bonePaths.lingualCorticalPath,
        bonePaths.periapicalTrabecularPath,
      ]) {
        expect(path).not.toMatch(/NaN|Infinity|undefined/);
        for (const pt of extractSvgCoords(path)) {
          expect(pt.x).toBeGreaterThanOrEqual(0);
          expect(pt.x).toBeLessThanOrEqual(BRACKET_STAGE_VIEWBOX.width);
          expect(pt.y).toBeGreaterThanOrEqual(0);
          expect(pt.y).toBeLessThanOrEqual(BRACKET_STAGE_VIEWBOX.height);
        }
      }
    }
  });

  it('produces valid finite PDL ribbons and bone paths for all representative and contralateral teeth', () => {
    for (const fdi of ['11', '12', '13', '14', '21', '22', '23', '24']) {
      const out = solveBracket(
        {
          forceCN: 200,
          angleDeg: 45,
          powerArmMm: 10,
          counterMomentCNmm: 1500,
          boneHeightPct: 40,
          perioState: 'perio',
        },
        fdi,
      );
      const bonePaths = buildAlveolarBonePaths(out.alveolarCrestYMm, fdi);
      const pdl = buildPdlRibbonSegments(out.pdlProfile, fdi);
      expect(pdl).toHaveLength(30);
      expect(bonePaths.labialTrabecularPath).not.toMatch(/NaN|Infinity/);
      expect(bonePaths.lingualTrabecularPath).not.toMatch(/NaN|Infinity/);
      expect(bonePaths.periapicalTrabecularPath).not.toMatch(/NaN|Infinity/);
    }
  });

  it('builds finite, viewBox-contained aligner shell & attachment paths for all representative teeth', () => {
    for (const fdi of BRACKET_REPRESENTATIVE_FDIS) {
      const { shellPath, attachmentPath } = buildAlignerAppliancePaths(fdi);
      for (const path of [shellPath, attachmentPath]) {
        expect(path).not.toMatch(/NaN|Infinity|undefined/);
        const coords = extractSvgCoords(path);
        expect(coords.length).toBeGreaterThan(3);
        for (const pt of coords) {
          expect(pt.x).toBeGreaterThanOrEqual(0);
          expect(pt.x).toBeLessThanOrEqual(BRACKET_STAGE_VIEWBOX.width);
          expect(pt.y).toBeGreaterThanOrEqual(0);
          expect(pt.y).toBeLessThanOrEqual(BRACKET_STAGE_VIEWBOX.height);
        }
      }
    }
  });

  it('builds finite, clamped TAD miniscrew geometry inside the stage viewBox and clear of right leader shelf', () => {
    for (const fdi of BRACKET_REPRESENTATIVE_FDIS) {
      for (const tadX of [1.0, 3.5, 6.4, 9.5, 14.0]) {
        for (const tadY of [-2.0, 1.5, 6.5, 13.0, 20.0]) {
          const tad = buildTadMiniscrewGeometry(tadX, tadY, fdi);
          expect(Number.isFinite(tad.headCenterSvg.x)).toBe(true);
          expect(Number.isFinite(tad.headCenterSvg.y)).toBe(true);
          expect(Number.isFinite(tad.shaftTipSvg.x)).toBe(true);
          expect(Number.isFinite(tad.shaftTipSvg.y)).toBe(true);
          expect(tad.shaftTipSvg.x).toBeLessThan(610);
          expect(tad.shaftTipSvg.y).toBeLessThan(BRACKET_STAGE_VIEWBOX.height);
          expect(tad.bodyPath).not.toMatch(/NaN|Infinity|undefined/);
          expect(tad.threadPaths).toHaveLength(5);
          for (const tp of tad.threadPaths) {
            expect(tp).not.toMatch(/NaN|Infinity|undefined/);
          }
        }
      }
    }
  });
});
