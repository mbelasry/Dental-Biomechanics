import { describe, expect, it } from 'vitest';
import {
  BRACKET_APPLIANCE_DEFAULTS,
  BRACKET_DEFAULTS,
  BRACKET_TOOTH_SPECS,
  clampBracketInput,
  getBracketToothSpec,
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

  it('supports representative bracket teeth (11, 12, 13, 14) while preserving 11 baseline', () => {
    const baseline1Arg = solveBracket(BRACKET_DEFAULTS);
    const explicit11 = solveBracket(BRACKET_DEFAULTS, '11');
    const mirrored21 = solveBracket(BRACKET_DEFAULTS, '21');
    expect(explicit11).toEqual(baseline1Arg);
    expect(mirrored21).toEqual(baseline1Arg);

    const canineSpec = getBracketToothSpec('23');
    expect(canineSpec.fdi).toBe('13');
    expect(canineSpec.rootLengthMm).toBe(17.0);
    expect(canineSpec.healthyCResYMm).toBeCloseTo(1.5 + 0.38 * 15.5, 5);

    const canineHealthy = solveBracket(BRACKET_DEFAULTS, '13');
    expect(canineHealthy.cResYMm).toBeCloseTo(7.39, 4);
    expect(canineHealthy.cResShiftFromHealthyMm).toBeCloseTo(0, 6);
    expect(canineHealthy.translationThresholdMm).toBeCloseTo(7.39 - -4.3, 4);
    expect(canineHealthy.pdlProfile[0]!.yMm).toBeCloseTo(1.5, 5);
    expect(canineHealthy.pdlProfile[15]!.yMm).toBeCloseTo(17.0, 5);
    expect(canineHealthy.peakCompressiveStress).toBeLessThan(baseline1Arg.peakCompressiveStress);

    const caninePerio = solveBracket({ ...BRACKET_DEFAULTS, boneHeightPct: 60 }, '13');
    expect(caninePerio.cResShiftFromHealthyMm).toBeGreaterThan(0);

    const premolarSpec = BRACKET_TOOTH_SPECS['14'];
    expect(premolarSpec.rootCount).toBe(2);
    const premolarOut = solveBracket({ ...BRACKET_DEFAULTS, boneHeightPct: 80 }, '24');
    expect(premolarOut.pdlProfile).toHaveLength(16);
    expect(premolarOut.pdlProfile[0]!.yMm).toBeCloseTo(premolarOut.alveolarCrestYMm, 6);
    expect(premolarOut.pdlProfile[15]!.yMm).toBeCloseTo(14.0, 6);

    expect(getBracketToothSpec('46').fdi).toBe('16');
    expect(getBracketToothSpec('99').fdi).toBe('11');
    const molarOut = solveBracket(BRACKET_DEFAULTS, '46');
    expect(molarOut.peakCompressiveStress).toBeLessThan(baseline1Arg.peakCompressiveStress);
    expect(solveBracket(BRACKET_DEFAULTS, '99')).toEqual(baseline1Arg);
  });

  it('produces finite outputs across extreme inputs for all representative and contralateral teeth', () => {
    const teeth = ['11', '12', '13', '14', '21', '22', '23', '24'] as const;
    const boneValues = [25, 40, 70, 100];
    const forceValues = [0, 25, 200, 300];
    const angleValues = [-90, -45, 0, 45, 90];
    const armValues = [0, 10, 12];
    const momentValues = [-100, 0, 1500, 2500];

    let checked = 0;
    for (const fdi of teeth) {
      // At 100% bone, cResShiftFromHealthyMm is strictly 0 for every tooth
      const healthy = solveBracket({ ...BRACKET_DEFAULTS, boneHeightPct: 100 }, fdi);
      expect(healthy.cResShiftFromHealthyMm).toBeCloseTo(0, 6);

      for (const boneHeightPct of boneValues) {
        for (const forceCN of forceValues) {
          for (const angleDeg of angleValues) {
            for (const powerArmMm of armValues) {
              for (const counterMomentCNmm of momentValues) {
                const out = solveBracket(
                  {
                    forceCN,
                    angleDeg,
                    powerArmMm,
                    counterMomentCNmm,
                    boneHeightPct,
                    perioState: boneHeightPct < 90 ? 'perio' : 'healthy',
                  },
                  fdi,
                );
                const scalars = [
                  out.embeddedRootMm,
                  out.alveolarCrestYMm,
                  out.cResYMm,
                  out.cResShiftFromHealthyMm,
                  out.fxCN,
                  out.fyApicalCN,
                  out.effectiveMFRatioMm,
                  out.translationThresholdMm,
                  out.netMomentCNmm,
                  out.peakCompressiveStress,
                  out.previewDisplacementDeg,
                  out.previewTranslationMm,
                ];
                if (out.cRotYMm !== null) scalars.push(out.cRotYMm);
                if (!scalars.every(Number.isFinite) || out.pdlProfile.length !== 16) {
                  throw new Error(`Non-finite scalar or invalid PDL length for ${fdi}`);
                }
                for (const s of out.pdlProfile) {
                  if (
                    !Number.isFinite(s.yMm) ||
                    !Number.isFinite(s.lingualStress) ||
                    !Number.isFinite(s.labialStress)
                  ) {
                    throw new Error(`Non-finite PDL sample for ${fdi}`);
                  }
                }
                checked += 1;
              }
            }
          }
        }
      }
    }
    expect(checked).toBe(7680);

    // Contralateral symmetry invariants
    const extremeInput: BracketInput = {
      forceCN: 175,
      angleDeg: -22,
      powerArmMm: 6.5,
      counterMomentCNmm: 520,
      boneHeightPct: 62,
      perioState: 'perio',
    };
    expect(solveBracket(extremeInput, '21')).toEqual(solveBracket(extremeInput, '11'));
    expect(solveBracket(extremeInput, '22')).toEqual(solveBracket(extremeInput, '12'));
    expect(solveBracket(extremeInput, '23')).toEqual(solveBracket(extremeInput, '13'));
    expect(solveBracket(extremeInput, '24')).toEqual(solveBracket(extremeInput, '14'));
  });

  it('F6-1: preserves 100% backward compatibility for bracket mode and 6-key clampBracketInput', () => {
    const v2Clamped = clampBracketInput({
      forceCN: 135,
      angleDeg: -15,
      powerArmMm: 6.5,
      counterMomentCNmm: 420,
      boneHeightPct: 60,
      perioState: 'perio',
    });
    expect(Object.keys(v2Clamped)).toEqual([
      'forceCN',
      'angleDeg',
      'powerArmMm',
      'counterMomentCNmm',
      'boneHeightPct',
      'perioState',
    ]);

    const omittedOut = solveBracket({
      ...BRACKET_DEFAULTS,
      forceCN: 120,
      angleDeg: -18,
      powerArmMm: 4,
      counterMomentCNmm: 350,
      boneHeightPct: 75,
      perioState: 'perio',
    });
    const explicitBracketOut = solveBracket({
      ...BRACKET_DEFAULTS,
      forceCN: 120,
      angleDeg: -18,
      powerArmMm: 4,
      counterMomentCNmm: 350,
      boneHeightPct: 75,
      perioState: 'perio',
      applianceMode: 'bracket',
    });
    expect(explicitBracketOut).toEqual(omittedOut);
    expect(explicitBracketOut.applianceMode).toBe('bracket');
    expect(explicitBracketOut.coupleEfficiency).toBe(1.0);
    expect(explicitBracketOut.tadDistanceMm).toBeNull();
    expect(explicitBracketOut.effectiveAngleDeg).toBe(-18);
    expect(explicitBracketOut.effectiveForceCN).toBe(120);
  });

  it('F6-2: TAD cortical anchor computes line-of-action, intrusion fyApicalCN > 0, and vanishes moment through C_res', () => {
    const spec = BRACKET_TOOTH_SPECS['11'];
    expect(spec.bracketXMm).toBe(-3.8);
    expect(BRACKET_TOOTH_SPECS['12'].bracketXMm).toBe(-3.25);
    expect(BRACKET_TOOTH_SPECS['13'].bracketXMm).toBe(-4.15);
    expect(BRACKET_TOOTH_SPECS['14'].bracketXMm).toBe(-4.25);
    expect(BRACKET_TOOTH_SPECS['16'].bracketXMm).toBe(-5.1);

    // Preset tad_bodily_intrusion: forceCN=120, powerArmMm=8, M_c=0, tad=(6.4, 9.8)
    const tadPresetOut = solveBracket({
      forceCN: 120,
      angleDeg: 0,
      powerArmMm: 8,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
      applianceMode: 'tad',
      tadXMm: 6.4,
      tadYMm: 9.8,
    });

    const expectedDx = 6.4 - -3.8;
    const expectedDy = 9.8 - (-4.5 + 8);
    const expectedDist = Math.hypot(expectedDx, expectedDy);

    expect(tadPresetOut.applianceMode).toBe('tad');
    expect(tadPresetOut.coupleEfficiency).toBe(1.0);
    expect(tadPresetOut.effectiveForceCN).toBe(120);
    expect(tadPresetOut.tadDistanceMm).toBeCloseTo(expectedDist, 6);
    expect(tadPresetOut.fxCN).toBeCloseTo(120 * (expectedDx / expectedDist), 6);
    expect(tadPresetOut.fyApicalCN).toBeGreaterThan(0);
    expect(tadPresetOut.fyApicalCN).toBeCloseTo(120 * (expectedDy / expectedDist), 6);
    expect(tadPresetOut.effectiveAngleDeg).toBeLessThan(0);
    expect(tadPresetOut.effectiveAngleDeg).toBeCloseTo(
      (-Math.atan2(expectedDy, expectedDx) * 180) / Math.PI,
      6,
    );
    expect(tadPresetOut.movementType).toBe('bodily_translation');
    expect(tadPresetOut.cRotYMm).toBeNull();

    // Exact collinear line of action through C_res = (0, cResYMm) yields netMomentCNmm === 0
    for (const fdi of ['11', '12', '13', '14', '16'] as const) {
      const s = BRACKET_TOOTH_SPECS[fdi];
      const powerArmMm = 9;
      const hookXMm = s.bracketXMm;
      const hookYMm = s.bracketYMm + powerArmMm;
      const cResYMm = s.healthyCResYMm;
      const tadXMm = 6.4;
      const tadYMm = hookYMm + ((tadXMm - hookXMm) * (cResYMm - hookYMm)) / (0 - hookXMm);

      const exactOut = solveBracket(
        {
          forceCN: 110,
          angleDeg: 0,
          powerArmMm,
          counterMomentCNmm: 0,
          boneHeightPct: 100,
          perioState: 'healthy',
          applianceMode: 'tad',
          tadXMm,
          tadYMm,
        },
        fdi,
      );

      expect(exactOut.netMomentCNmm).toBeCloseTo(0, 6);
      expect(exactOut.movementType).toBe('bodily_translation');
      expect(exactOut.cRotYMm).toBeNull();
    }
  });

  it('F6-3: clamps TAD coordinates to [3.5, 9.5] x [1.5, 13.0] and handles invalid V3 fields safely', () => {
    const clamped = clampBracketInput({
      ...BRACKET_DEFAULTS,
      applianceMode: 'tad',
      tadXMm: 20,
      tadYMm: -5,
      attachmentEnabled: false,
    });
    expect(clamped.applianceMode).toBe('tad');
    expect(clamped.tadXMm).toBe(9.5);
    expect(clamped.tadYMm).toBe(1.5);
    expect(clamped.attachmentEnabled).toBe(false);

    const clampedLowAndInvalid = clampBracketInput({
      ...BRACKET_DEFAULTS,
      applianceMode: 'invalid_mode' as unknown as BracketInput['applianceMode'],
      tadXMm: Number.NaN,
      tadYMm: 99,
      attachmentEnabled: 'yes' as unknown as boolean,
    });
    expect(clampedLowAndInvalid.applianceMode).toBe(BRACKET_APPLIANCE_DEFAULTS.applianceMode);
    expect(clampedLowAndInvalid.tadXMm).toBe(BRACKET_APPLIANCE_DEFAULTS.tadXMm);
    expect(clampedLowAndInvalid.tadYMm).toBe(13.0);
    expect(clampedLowAndInvalid.attachmentEnabled).toBe(true);

    const clampedMinX = clampBracketInput({
      ...BRACKET_DEFAULTS,
      tadXMm: 0.1,
      tadYMm: Number.POSITIVE_INFINITY,
    });
    expect(clampedMinX.tadXMm).toBe(3.5);
    expect(clampedMinX.tadYMm).toBe(BRACKET_APPLIANCE_DEFAULTS.tadYMm);

    const tadOut = solveBracket({
      ...BRACKET_DEFAULTS,
      applianceMode: 'tad',
      tadXMm: 1.0,
      tadYMm: 25.0,
    });
    expect(Number.isFinite(tadOut.fxCN)).toBe(true);
    expect(Number.isFinite(tadOut.fyApicalCN)).toBe(true);
    expect(Number.isFinite(tadOut.netMomentCNmm)).toBe(true);
    expect(tadOut.tadDistanceMm).not.toBeNull();
    expect(Number.isFinite(tadOut.tadDistanceMm!)).toBe(true);
  });

  it('F6-4: Aligner couple efficiency is 0.85 with attachment and drops to 0.55 without attachment', () => {
    const withAtt = solveBracket({
      forceCN: 90,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 1100,
      boneHeightPct: 100,
      perioState: 'healthy',
      applianceMode: 'aligner',
      attachmentEnabled: true,
    });
    expect(withAtt.applianceMode).toBe('aligner');
    expect(withAtt.coupleEfficiency).toBe(0.85);
    expect(withAtt.tadDistanceMm).toBeNull();
    expect(withAtt.effectiveMFRatioMm).toBeCloseTo((1100 * 0.85) / 90, 5);
    expect(withAtt.movementType).toBe('bodily_translation');
    expect(withAtt.cRotYMm).toBeNull();

    const withoutAtt = solveBracket({
      forceCN: 90,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 1100,
      boneHeightPct: 100,
      perioState: 'healthy',
      applianceMode: 'aligner',
      attachmentEnabled: false,
    });
    expect(withoutAtt.applianceMode).toBe('aligner');
    expect(withoutAtt.coupleEfficiency).toBe(0.55);
    expect(withoutAtt.tadDistanceMm).toBeNull();
    expect(withoutAtt.effectiveMFRatioMm).toBeCloseTo((1100 * 0.55) / 90, 5);
    expect(withoutAtt.movementType).toBe('controlled_tipping');
    expect(withoutAtt.cRotYMm).not.toBeNull();

    // Omitting attachmentEnabled in aligner mode defaults to true (0.85)
    const defaultAtt = solveBracket({
      forceCN: 90,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 1100,
      boneHeightPct: 100,
      perioState: 'healthy',
      applianceMode: 'aligner',
    });
    expect(defaultAtt).toEqual(withAtt);
  });
});
