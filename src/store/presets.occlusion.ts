import type { ClinicalPreset, OcclusionInput } from '../engine/types';

export const OCCLUSION_PRESETS: ClinicalPreset<OcclusionInput>[] = [
  {
    id: 'canine_guided',
    module: 'occlusion',
    label: {
      en: {
        academic: 'Canine-Guided',
        patient: 'Front-Guided',
      },
      fr: {
        academic: 'Protection canine',
        patient: 'Guidage antérieur',
      },
    },
    input: {
      scheme: 'canine_guided',
      condylarGuidanceDeg: 40,
      incisalGuidanceDeg: 35,
      cuspInclinationDeg: 15,
      occlusalPlaneDeg: 8,
      curveOfSpeeMm: 1.5,
      protrusionPct: 85,
    },
  },
  {
    id: 'group_function',
    module: 'occlusion',
    label: {
      en: {
        academic: 'Group Function',
        patient: 'Shared Side',
      },
      fr: {
        academic: 'Fonction de groupe',
        patient: 'Guidage partagé',
      },
    },
    input: {
      scheme: 'group_function',
      condylarGuidanceDeg: 30,
      incisalGuidanceDeg: 20,
      cuspInclinationDeg: 8,
      occlusalPlaneDeg: 8,
      curveOfSpeeMm: 1.5,
      protrusionPct: 80,
    },
  },
  {
    id: 'bilateral_balanced',
    module: 'occlusion',
    label: {
      en: {
        academic: 'Bilateral Balanced',
        patient: 'Denture Balance',
      },
      fr: {
        academic: 'Équilibrée bilatérale',
        patient: 'Équilibre prothétique',
      },
    },
    input: {
      scheme: 'bilateral_balanced',
      condylarGuidanceDeg: 30,
      incisalGuidanceDeg: 20,
      cuspInclinationDeg: 13,
      occlusalPlaneDeg: 8,
      curveOfSpeeMm: 1.5,
      protrusionPct: 85,
    },
  },
  {
    id: 'posterior_interference',
    module: 'occlusion',
    label: {
      en: {
        academic: 'Posterior Interference',
        patient: 'Back Tooth Collision',
      },
      fr: {
        academic: 'Interférence postérieure',
        patient: 'Collision molaire',
      },
    },
    input: {
      scheme: 'canine_guided',
      condylarGuidanceDeg: 20,
      incisalGuidanceDeg: 5,
      cuspInclinationDeg: 33,
      occlusalPlaneDeg: 8,
      curveOfSpeeMm: 4.0,
      protrusionPct: 85,
    },
  },
];
