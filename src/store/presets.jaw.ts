import type { ClinicalPreset, JawInput } from '../engine/types';
import { JAW_DEFAULTS } from '../engine/jawKinematics';

export const JAW_PRESETS: ClinicalPreset<JawInput>[] = [
  {
    id: 'healthy_opening',
    module: 'jaw',
    label: {
      en: {
        academic: 'Healthy Opening',
        patient: 'Normal Wide Open',
      },
      fr: {
        academic: 'Ouverture saine',
        patient: 'Ouverture normale',
      },
    },
    input: {
      ...JAW_DEFAULTS,
      rotationDeg: 28,
      discState: 'healthy',
      lateralPterygoidPct: 75,
    },
  },
  {
    id: 'ddwr_click',
    module: 'jaw',
    label: {
      en: {
        academic: 'DDwR Click',
        patient: 'Clicking Joint',
      },
      fr: {
        academic: 'Claquement DDR',
        patient: 'Articulation qui claque',
      },
    },
    input: {
      ...JAW_DEFAULTS,
      rotationDeg: 13,
      discState: 'ddwr',
      lateralPterygoidPct: 45,
    },
  },
  {
    id: 'closed_lock',
    module: 'jaw',
    label: {
      en: {
        academic: 'Closed Lock',
        patient: 'Locked Jaw',
      },
      fr: {
        academic: 'Blocage fermé',
        patient: 'Mâchoire bloquée',
      },
    },
    input: {
      ...JAW_DEFAULTS,
      rotationDeg: 32,
      discState: 'closed_lock',
      masseterPct: 45,
      temporalisPct: 35,
      lateralPterygoidPct: 60,
    },
  },
  {
    id: 'pure_hinge',
    module: 'jaw',
    label: {
      en: {
        academic: 'Pure Hinge',
        patient: 'Early Hinge',
      },
      fr: {
        academic: 'Rotation pure',
        patient: 'Début charnière',
      },
    },
    input: {
      ...JAW_DEFAULTS,
      rotationDeg: 10,
      discState: 'healthy',
      lateralPterygoidPct: 15,
    },
  },
];
