import { describe, expect, it } from 'vitest';
import { BRACKET_DEFAULTS, solveBracket } from './bracketSolver';
import { CHALLENGES } from './challenges';
import { JAW_DEFAULTS, solveJaw } from './jawKinematics';
import { OCCLUSION_DEFAULTS, solveOcclusion } from './occlusionSolver';
import type { BracketInput, ChallengeDefinition, JawInput, OcclusionInput } from './types';

function evalChallenge(
  challenge: ChallengeDefinition,
  overrides?: {
    bracket?: Partial<BracketInput>;
    jaw?: Partial<JawInput>;
    occlusion?: Partial<OcclusionInput>;
  },
): boolean {
  const bracketInput: BracketInput = {
    ...BRACKET_DEFAULTS,
    ...(challenge.module === 'bracket' ? challenge.startingInput : {}),
    ...(overrides?.bracket ?? {}),
  };
  const jawInput: JawInput = {
    ...JAW_DEFAULTS,
    ...(challenge.module === 'jaw' ? challenge.startingInput : {}),
    ...(overrides?.jaw ?? {}),
  };
  const occlusionInput: OcclusionInput = {
    ...OCCLUSION_DEFAULTS,
    ...(challenge.module === 'occlusion' ? challenge.startingInput : {}),
    ...(overrides?.occlusion ?? {}),
  };

  return challenge.evaluate(
    { input: bracketInput, output: solveBracket(bracketInput) },
    { input: jawInput, output: solveJaw(jawInput) },
    { input: occlusionInput, output: solveOcclusion(occlusionInput) },
  );
}

describe('challenges', () => {
  it('contains 9 challenges (3 per module) with complete EN/FR Academic/Patient copy', () => {
    expect(CHALLENGES).toHaveLength(9);
    expect(CHALLENGES.filter((c) => c.module === 'bracket')).toHaveLength(3);
    expect(CHALLENGES.filter((c) => c.module === 'jaw')).toHaveLength(3);
    expect(CHALLENGES.filter((c) => c.module === 'occlusion')).toHaveLength(3);

    for (const c of CHALLENGES) {
      for (const field of [c.title, c.prompt, c.successFeedback]) {
        expect(field.en.academic.trim().length).toBeGreaterThan(5);
        expect(field.en.patient.trim().length).toBeGreaterThan(5);
        expect(field.fr.academic.trim().length).toBeGreaterThan(5);
        expect(field.fr.patient.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it('fails every challenge at its startingInput', () => {
    for (const c of CHALLENGES) {
      expect(evalChallenge(c), `Expected ${c.id} to fail at startingInput`).toBe(false);
    }
  });

  it('passes every challenge when solved clinically', () => {
    const solutions: Record<
      string,
      {
        bracket?: Partial<BracketInput>;
        jaw?: Partial<JawInput>;
        occlusion?: Partial<OcclusionInput>;
      }
    > = {
      bracket_bodily_60: {
        bracket: { powerArmMm: 10, counterMomentCNmm: 320 },
      },
      bracket_root_torque: {
        bracket: { forceCN: 40, powerArmMm: 10, counterMomentCNmm: 150 },
      },
      bracket_safe_perio: {
        bracket: { forceCN: 30, powerArmMm: 10, counterMomentCNmm: 120 },
      },
      jaw_hinge_boundary: {
        jaw: { rotationDeg: 12 },
      },
      jaw_ddwr_recapture: {
        jaw: { rotationDeg: 20 },
      },
      jaw_closed_lock_limit: {
        jaw: { rotationDeg: 24 },
      },
      occ_bilateral_balance: {
        occlusion: { cuspInclinationDeg: 18, occlusalPlaneDeg: 10, curveOfSpeeMm: 1.5 },
      },
      occ_canine_disclusion: {
        occlusion: { condylarGuidanceDeg: 40, incisalGuidanceDeg: 35, cuspInclinationDeg: 15, curveOfSpeeMm: 1.5 },
      },
      occ_eliminate_interference: {
        occlusion: { incisalGuidanceDeg: 30, cuspInclinationDeg: 8, curveOfSpeeMm: 1.0 },
      },
    };

    for (const c of CHALLENGES) {
      const sol = solutions[c.id];
      expect(sol, `Missing test solution for ${c.id}`).toBeDefined();
      expect(evalChallenge(c, sol), `Expected ${c.id} to pass with solution`).toBe(true);
    }
  });
});
