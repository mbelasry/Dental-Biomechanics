import { describe, expect, it } from 'vitest';
import {
  EXAM_CASES,
  EXAM_STORAGE_KEY,
  type ExamCaseDefinition,
  type ExamEvaluationContext,
} from './examCases';
import { BRACKET_DEFAULTS, clampBracketInput, solveBracket } from './bracketSolver';
import { JAW_DEFAULTS, clampJawInput, solveJaw } from './jawKinematics';
import { OCCLUSION_DEFAULTS, clampOcclusionInput, solveOcclusion } from './occlusionSolver';
import {
  OCCLUSION_LATERAL_DEFAULTS,
  clampOcclusionLateralInput,
  solveLateralOcclusion,
} from './occlusionLateralSolver';
import { VALID_ALL_FDI_SET, VALID_PRIMARY_FDI_SET, type DentitionMode } from '../anatomy/dentalNomenclature';
import type {
  BracketInput,
  JawInput,
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionPlaneView,
} from './types';

function makeEvalContext(overrides?: {
  bracketInput?: Partial<BracketInput>;
  bracketToothFdi?: string;
  jawInput?: Partial<JawInput>;
  occlusionPlane?: OcclusionPlaneView;
  occlusionInput?: Partial<OcclusionInput>;
  occlusionLateralInput?: Partial<OcclusionLateralInput>;
  atlasToothFdi?: string;
  atlasDentition?: DentitionMode;
}): ExamEvaluationContext {
  const bracketToothFdi = overrides?.bracketToothFdi ?? '11';
  const bracketInput = clampBracketInput({
    ...BRACKET_DEFAULTS,
    ...overrides?.bracketInput,
  });
  const bracketOutput = solveBracket(bracketInput, bracketToothFdi);

  const jawInput = clampJawInput({
    ...JAW_DEFAULTS,
    ...overrides?.jawInput,
  });
  const jawOutput = solveJaw(jawInput);

  const occlusionInput = clampOcclusionInput({
    ...OCCLUSION_DEFAULTS,
    ...overrides?.occlusionInput,
  });
  const occlusionOutput = solveOcclusion(occlusionInput);

  const lateralInput = clampOcclusionLateralInput({
    ...OCCLUSION_LATERAL_DEFAULTS,
    ...overrides?.occlusionLateralInput,
  });
  const lateralOutput = solveLateralOcclusion(lateralInput);

  return {
    bracket: {
      input: bracketInput,
      output: bracketOutput,
      toothFdi: bracketToothFdi,
    },
    jaw: {
      input: jawInput,
      output: jawOutput,
    },
    occlusion: {
      plane: overrides?.occlusionPlane ?? 'sagittal',
      input: occlusionInput,
      output: occlusionOutput,
      lateralInput,
      lateralOutput,
    },
    atlas: {
      selectedToothFdi: overrides?.atlasToothFdi ?? '11',
      dentitionMode: overrides?.atlasDentition ?? 'permanent',
    },
  };
}

function buildStartingContext(caseDef: ExamCaseDefinition): ExamEvaluationContext {
  switch (caseDef.module) {
    case 'bracket':
      return makeEvalContext({
        bracketInput: caseDef.startingInput,
        bracketToothFdi: caseDef.startingToothFdi ?? '11',
      });
    case 'jaw':
      return makeEvalContext({
        jawInput: caseDef.startingInput,
      });
    case 'occlusion':
      return makeEvalContext({
        occlusionPlane: caseDef.startingPlane,
        occlusionInput: caseDef.startingInput,
        occlusionLateralInput: caseDef.startingLateralInput,
      });
    case 'atlas':
      return makeEvalContext({
        atlasDentition: caseDef.startingDentition,
        atlasToothFdi: caseDef.startingToothFdi,
      });
  }
}

const VALID_SOLUTIONS: Record<string, () => ExamEvaluationContext> = {
  // Bracket (6)
  exam_bracket_pure_translation_11: () =>
    makeEvalContext({
      bracketToothFdi: '11',
      bracketInput: {
        applianceMode: 'bracket',
        forceCN: 75,
        angleDeg: 0,
        powerArmMm: 10,
        counterMomentCNmm: 0,
        boneHeightPct: 100,
        perioState: 'healthy',
      },
    }),
  exam_bracket_controlled_tipping: () =>
    makeEvalContext({
      bracketToothFdi: '11',
      bracketInput: {
        applianceMode: 'bracket',
        forceCN: 70,
        angleDeg: 0,
        powerArmMm: 0,
        counterMomentCNmm: 580,
        boneHeightPct: 100,
        perioState: 'healthy',
      },
    }),
  exam_bracket_intrusive_component: () =>
    makeEvalContext({
      bracketToothFdi: '11',
      bracketInput: {
        applianceMode: 'bracket',
        forceCN: 70,
        angleDeg: -30,
        powerArmMm: 6,
        counterMomentCNmm: 300,
        boneHeightPct: 100,
        perioState: 'healthy',
      },
    }),
  exam_bracket_tad_line_of_action: () =>
    makeEvalContext({
      bracketToothFdi: '11',
      bracketInput: {
        applianceMode: 'tad',
        forceCN: 120,
        angleDeg: 0,
        powerArmMm: 8,
        counterMomentCNmm: 0,
        boneHeightPct: 100,
        perioState: 'healthy',
        tadXMm: 6.4,
        tadYMm: 9.8,
      },
    }),
  exam_bracket_aligner_attachment: () =>
    makeEvalContext({
      bracketToothFdi: '11',
      bracketInput: {
        applianceMode: 'aligner',
        attachmentEnabled: true,
        forceCN: 80,
        angleDeg: 0,
        powerArmMm: 0,
        counterMomentCNmm: 980,
        boneHeightPct: 100,
        perioState: 'healthy',
      },
    }),
  exam_bracket_perio_50_bodily: () =>
    makeEvalContext({
      bracketToothFdi: '11',
      bracketInput: {
        applianceMode: 'bracket',
        forceCN: 35,
        angleDeg: 0,
        powerArmMm: 7,
        counterMomentCNmm: 240,
        boneHeightPct: 50,
        perioState: 'perio',
      },
    }),

  // Jaw (6)
  exam_jaw_pure_hinge_18mm: () =>
    makeEvalContext({
      jawInput: {
        rotationDeg: 11,
        coupleTranslation: true,
        protrusionMm: 0,
        discState: 'healthy',
      },
    }),
  exam_jaw_protrusive_edge: () =>
    makeEvalContext({
      jawInput: {
        rotationDeg: 0,
        coupleTranslation: true,
        protrusionMm: 5.5,
        lateralPterygoidPct: 80,
        discState: 'healthy',
      },
    }),
  exam_jaw_ddwr_click_zone: () =>
    makeEvalContext({
      jawInput: {
        rotationDeg: 12.5,
        coupleTranslation: true,
        protrusionMm: 0,
        discState: 'ddwr',
      },
    }),
  exam_jaw_functional_opening_40mm: () =>
    makeEvalContext({
      jawInput: {
        rotationDeg: 24,
        coupleTranslation: true,
        protrusionMm: 0,
        discState: 'healthy',
      },
    }),
  exam_jaw_ddwr_protrusive_splint: () =>
    makeEvalContext({
      jawInput: {
        rotationDeg: 13.5,
        coupleTranslation: true,
        protrusionMm: 5,
        discState: 'ddwr',
      },
    }),
  exam_jaw_uncoupled_subluxation_test: () =>
    makeEvalContext({
      jawInput: {
        rotationDeg: 2,
        translationMm: 13,
        coupleTranslation: false,
        protrusionMm: 0,
        discState: 'healthy',
      },
    }),

  // Occlusion (6)
  exam_occ_sagittal_christensen: () =>
    makeEvalContext({
      occlusionPlane: 'sagittal',
      occlusionInput: {
        scheme: 'canine_guided',
        protrusionPct: 85,
        condylarGuidanceDeg: 32,
        incisalGuidanceDeg: 30,
        cuspInclinationDeg: 12,
        occlusalPlaneDeg: 6,
        curveOfSpeeMm: 1.0,
      },
    }),
  exam_occ_sagittal_group_function: () =>
    makeEvalContext({
      occlusionPlane: 'sagittal',
      occlusionInput: {
        scheme: 'group_function',
        protrusionPct: 80,
        condylarGuidanceDeg: 40,
        incisalGuidanceDeg: 26,
        cuspInclinationDeg: 18,
        occlusalPlaneDeg: 4,
        curveOfSpeeMm: 1.5,
      },
    }),
  exam_occ_frontal_canine_disclusion: () =>
    makeEvalContext({
      occlusionPlane: 'frontal',
      occlusionLateralInput: {
        lateralExcursionMm: 3.5,
        canineGuidanceSlopeDeg: 52,
        bennettAngleDeg: 12,
        cuspInclinationDeg: 18,
        condylarGuidanceDeg: 32,
        scheme: 'canine_guided',
      },
    }),
  exam_occ_sagittal_steep_condylar_denture: () =>
    makeEvalContext({
      occlusionPlane: 'sagittal',
      occlusionInput: {
        scheme: 'bilateral_balanced',
        protrusionPct: 85,
        condylarGuidanceDeg: 46,
        incisalGuidanceDeg: 12,
        cuspInclinationDeg: 20,
        occlusalPlaneDeg: 8,
        curveOfSpeeMm: 1.5,
      },
    }),
  exam_occ_frontal_balancing_bennett: () =>
    makeEvalContext({
      occlusionPlane: 'frontal',
      occlusionLateralInput: {
        lateralExcursionMm: 3.8,
        bennettAngleDeg: 22,
        canineGuidanceSlopeDeg: 55,
        cuspInclinationDeg: 16,
        condylarGuidanceDeg: 35,
        scheme: 'canine_guided',
      },
    }),
  exam_occ_frontal_group_function: () =>
    makeEvalContext({
      occlusionPlane: 'frontal',
      occlusionLateralInput: {
        lateralExcursionMm: 3.0,
        canineGuidanceSlopeDeg: 38,
        bennettAngleDeg: 12,
        cuspInclinationDeg: 22,
        condylarGuidanceDeg: 38,
        scheme: 'group_function',
      },
    }),

  // Atlas (6)
  exam_atlas_angle_key_36: () =>
    makeEvalContext({ atlasDentition: 'permanent', atlasToothFdi: '36' }),
  exam_atlas_longest_root_canine: () =>
    makeEvalContext({ atlasDentition: 'permanent', atlasToothFdi: '13' }),
  exam_atlas_primary_universal_a: () =>
    makeEvalContext({ atlasDentition: 'primary', atlasToothFdi: '55' }),
  exam_atlas_oblique_ridge_26: () =>
    makeEvalContext({ atlasDentition: 'permanent', atlasToothFdi: '26' }),
  exam_atlas_primary_zuckerkandl_74: () =>
    makeEvalContext({ atlasDentition: 'primary', atlasToothFdi: '74' }),
  exam_atlas_y_pattern_35: () =>
    makeEvalContext({ atlasDentition: 'permanent', atlasToothFdi: '35' }),
};

describe('examCases', () => {
  it('defines 24 unique cases (6 per module) with complete bilingual EN/FR and Academic/Patient copy', () => {
    expect(EXAM_STORAGE_KEY).toBe('dental.biomech.exam.v1');
    expect(EXAM_CASES).toHaveLength(24);

    const ids = new Set(EXAM_CASES.map((c) => c.id));
    expect(ids.size).toBe(24);

    const modules = ['bracket', 'jaw', 'occlusion', 'atlas'] as const;
    for (const mod of modules) {
      const modCases = EXAM_CASES.filter((c) => c.module === mod);
      expect(modCases).toHaveLength(6);
      expect(modCases.some((c) => c.level === 'student')).toBe(true);
      expect(modCases.some((c) => c.level === 'resident')).toBe(true);
    }

    for (const c of EXAM_CASES) {
      expect(c.points).toBeGreaterThan(0);
      expect(c.recommendedTimeSec).toBeGreaterThanOrEqual(45);
      for (const field of [c.title, c.vignette, c.hint, c.explanation]) {
        expect(field.en.academic.trim().length).toBeGreaterThan(5);
        expect(field.en.patient.trim().length).toBeGreaterThan(5);
        expect(field.fr.academic.trim().length).toBeGreaterThan(5);
        expect(field.fr.patient.trim().length).toBeGreaterThan(5);
      }

      if (c.module === 'atlas') {
        expect(VALID_ALL_FDI_SET.has(c.startingToothFdi)).toBe(true);
        if (c.startingDentition === 'primary') {
          expect(VALID_PRIMARY_FDI_SET.has(c.startingToothFdi)).toBe(true);
        }
      }
    }
  });

  it('fails evaluate() on starting state and passes evaluate() on a valid UI-reachable solution for ALL 24 cases', () => {
    for (const c of EXAM_CASES) {
      const startCtx = buildStartingContext(c);
      expect(
        c.evaluate(startCtx),
        `Case ${c.id} should initially FAIL evaluate() at its starting state`,
      ).toBe(false);

      const buildSolution = VALID_SOLUTIONS[c.id];
      expect(buildSolution, `Missing test solution builder for ${c.id}`).toBeDefined();

      const passCtx = buildSolution!();
      expect(
        c.evaluate(passCtx),
        `Case ${c.id} should PASS evaluate() with its valid UI-reachable solution`,
      ).toBe(true);
    }
  });
});
