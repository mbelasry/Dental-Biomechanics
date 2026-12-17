import { describe, expect, it } from 'vitest';
import {
  BRACKET_DEFAULTS,
  clampBracketInput,
  solveBracket,
} from './bracketSolver';
import type { BracketInput } from './types';

describe('bracketSolver', () => {
  it('B1: healthy baseline (B=100%, d_arm=0, M_c=0) produces uncontrolled_tipping and cResYMm ≈ 5.87', () => {
    const out = solveBracket({
      ...BRACKET_DEFAULTS,
      boneHeightPct: 100,
      powerArmMm: 0,
      counterMomentCNmm: 0,
    });

    expect(out.movementType).toBe('uncontrolled_tipping');
    expect(out.cResYMm).toBeCloseTo(5.87, 2);
    expect(out.cResShiftFromHealthyMm).toBeCloseTo(0, 5);
    expect(out.translationThresholdMm).toBeCloseTo(10.37, 2);
    expect(out.cRotYMm).not.toBeNull();
    expect(out.cRotYMm!).toBeGreaterThan(out.cResYMm);
  });

  it('B2: 50% alveolar bone loss shifts C_res apically by > 3.0 mm relative to 100% bone', () => {
    const healthy = solveBracket({ ...BRACKET_DEFAULTS, boneHeightPct: 100 });
    const perio = solveBracket({
      ...BRACKET_DEFAULTS,
      boneHeightPct: 50,
      perioState: 'perio',
    });

    expect(perio.cResYMm).toBeGreaterThan(healthy.cResYMm + 3.0);
    expect(perio.cResYMm).toBeCloseTo(9.435, 3);
    expect(perio.cResShiftFromHealthyMm).toBeCloseTo(3.565, 3);
    expect(perio.translationThresholdMm).toBeGreaterThan(healthy.translationThresholdMm);
  });

  it('B3: bodily translation (d_arm=10, M_c=37 and d_arm=10, M_c=0) yields bodily_translation and cRotYMm === null', () => {
    const exactTranslation = solveBracket({
      ...BRACKET_DEFAULTS,
      powerArmMm: 10,
      counterMomentCNmm: 37,
    });
    expect(exactTranslation.movementType).toBe('bodily_translation');
    expect(exactTranslation.cRotYMm).toBeNull();
    expect(exactTranslation.netMomentCNmm).toBeCloseTo(0, 5);

    const powerArmTranslation = solveBracket({
      ...BRACKET_DEFAULTS,
      powerArmMm: 10,
      counterMomentCNmm: 0,
    });
    expect(powerArmTranslation.movementType).toBe('bodily_translation');
    expect(powerArmTranslation.cRotYMm).toBeNull();
  });

  it('identifies controlled_tipping when 0.35 <= rho < 0.85', () => {
    // At B=100%, d_0=10.37, F=100 -> M_applied = 600 gives rho ≈ 0.5786
    const out = solveBracket({
      ...BRACKET_DEFAULTS,
      powerArmMm: 6,
      counterMomentCNmm: 0,
    });

    expect(out.movementType).toBe('controlled_tipping');
    expect(out.cRotYMm).not.toBeNull();
    expect(out.cRotYMm!).toBeGreaterThan(out.cResYMm);
  });

  it('B4: root torque (rho > 1.2) yields root_torque with cRotYMm coronal to cResYMm', () => {
    const out = solveBracket({
      ...BRACKET_DEFAULTS,
      powerArmMm: 8,
      counterMomentCNmm: 600,
    });

    expect(out.movementType).toBe('root_torque');
    expect(out.netMomentCNmm).toBeLessThan(0);
    expect(out.cRotYMm).not.toBeNull();
    expect(out.cRotYMm!).toBeLessThan(out.cResYMm);
  });

  it('B5: heavy force on reduced bone (F=200, B=40%) enters hyalinization stressZone', () => {
    const out = solveBracket({
      ...BRACKET_DEFAULTS,
      forceCN: 200,
      boneHeightPct: 40,
      perioState: 'perio',
    });

    expect(out.peakCompressiveStress).toBeGreaterThan(140);
    expect(out.stressZone).toBe('hyalinization');
  });

  it('classifies stress zones across light, optimal, caution, and hyalinization', () => {
    // Optimal bodily translation with low force
    const optimal = solveBracket({
      ...BRACKET_DEFAULTS,
      forceCN: 50,
      powerArmMm: 10,
      counterMomentCNmm: 18.5,
      boneHeightPct: 100,
    });
    expect(optimal.peakCompressiveStress).toBeCloseTo(50 / 1.2, 2);
    expect(optimal.stressZone).toBe('optimal');

    // Light force bodily translation with angle reducing fxCN
    const light = solveBracket({
      ...BRACKET_DEFAULTS,
      forceCN: 25,
      angleDeg: 45,
      powerArmMm: 10,
      counterMomentCNmm: 25 * Math.cos(Math.PI / 4) * 0.37,
      boneHeightPct: 100,
    });
    expect(light.peakCompressiveStress).toBeLessThan(15);
    expect(light.stressZone).toBe('light');

    // Caution zone (between 80 and 140)
    const caution = solveBracket({
      ...BRACKET_DEFAULTS,
      forceCN: 120,
      powerArmMm: 10,
      counterMomentCNmm: 44.4,
      boneHeightPct: 100,
    });
    expect(caution.peakCompressiveStress).toBeCloseTo(100, 1);
    expect(caution.stressZone).toBe('caution');
  });

  it('follows intrusive/extrusive fyApicalCN sign convention', () => {
    const intrusive = solveBracket({ ...BRACKET_DEFAULTS, angleDeg: -30 });
    const extrusive = solveBracket({ ...BRACKET_DEFAULTS, angleDeg: 30 });
    const pureHorizontal = solveBracket({ ...BRACKET_DEFAULTS, angleDeg: 0 });

    // Intrusive (angleDeg < 0) points apically (+y)
    expect(intrusive.fyApicalCN).toBeGreaterThan(0);
    expect(intrusive.fyApicalCN).toBeCloseTo(50, 4);

    // Extrusive (angleDeg > 0) points coronally (-y)
    expect(extrusive.fyApicalCN).toBeLessThan(0);
    expect(extrusive.fyApicalCN).toBeCloseTo(-50, 4);

    expect(pureHorizontal.fyApicalCN).toBeCloseTo(0, 6);
    expect(intrusive.fxCN).toBeCloseTo(extrusive.fxCN, 6);
  });

  it('produces a 16-point pdlProfile spanning alveolarCrestYMm to 13.0 with opposing lingual/labial stresses', () => {
    const out = solveBracket({ ...BRACKET_DEFAULTS, boneHeightPct: 70 });

    expect(out.pdlProfile).toHaveLength(16);
    expect(out.pdlProfile[0]!.yMm).toBeCloseTo(out.alveolarCrestYMm, 6);
    expect(out.pdlProfile[15]!.yMm).toBeCloseTo(13.0, 6);

    for (let i = 0; i < out.pdlProfile.length; i++) {
      const sample = out.pdlProfile[i]!;
      expect(sample.labialStress).toBeCloseTo(-sample.lingualStress, 6);
      if (i > 0) {
        expect(sample.yMm).toBeGreaterThan(out.pdlProfile[i - 1]!.yMm);
      }
    }
  });

  it('B6: clamps NaN, Infinity, undefined, out-of-range numbers, and invalid perioState without producing NaN', () => {
    const clamped = clampBracketInput({
      forceCN: Number.NaN,
      angleDeg: Number.POSITIVE_INFINITY,
      powerArmMm: -50,
      counterMomentCNmm: 99999,
      boneHeightPct: Number.NEGATIVE_INFINITY,
      perioState: 'invalid' as unknown as BracketInput['perioState'],
    });

    expect(clamped).toEqual({
      forceCN: BRACKET_DEFAULTS.forceCN,
      angleDeg: BRACKET_DEFAULTS.angleDeg,
      powerArmMm: 0,
      counterMomentCNmm: 1500,
      boneHeightPct: BRACKET_DEFAULTS.boneHeightPct,
      perioState: 'healthy',
    });

    const out = solveBracket({
      forceCN: Number.NaN,
      angleDeg: 180,
      powerArmMm: Number.POSITIVE_INFINITY,
      counterMomentCNmm: -100,
      boneHeightPct: 5,
      perioState: 'broken' as unknown as BracketInput['perioState'],
    });

    expect(Number.isFinite(out.cResYMm)).toBe(true);
    expect(Number.isFinite(out.fxCN)).toBe(true);
    expect(Number.isFinite(out.fyApicalCN)).toBe(true);
    expect(Number.isFinite(out.effectiveMFRatioMm)).toBe(true);
    expect(Number.isFinite(out.netMomentCNmm)).toBe(true);
    expect(Number.isFinite(out.peakCompressiveStress)).toBe(true);
    expect(Number.isFinite(out.previewDisplacementDeg)).toBe(true);
    expect(Number.isFinite(out.previewTranslationMm)).toBe(true);
    expect(out.pdlProfile).toHaveLength(16);
    for (const sample of out.pdlProfile) {
      expect(Number.isFinite(sample.yMm)).toBe(true);
      expect(Number.isFinite(sample.lingualStress)).toBe(true);
      expect(Number.isFinite(sample.labialStress)).toBe(true);
    }
  });
});
