import type { BracketInput, ClinicalPreset } from '../engine/types';

export const BRACKET_PRESETS: ClinicalPreset<BracketInput>[] = [
  {
    id: 'uncontrolled_tipping',
    module: 'bracket',
    label: {
      en: {
        academic: 'Uncontrolled Tipping',
        patient: 'Simple Tipping',
      },
      fr: {
        academic: 'Version incontrôlée',
        patient: 'Bascule simple',
      },
    },
    input: {
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
  },
  {
    id: 'bodily_translation',
    module: 'bracket',
    label: {
      en: {
        academic: 'Bodily Translation',
        patient: 'Parallel Shift',
      },
      fr: {
        academic: 'Translation pure',
        patient: 'Glissement parallèle',
      },
    },
    input: {
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 10,
      counterMomentCNmm: 37,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
  },
  {
    id: 'perio_bone_loss',
    module: 'bracket',
    label: {
      en: {
        academic: 'Bone Loss 50%',
        patient: '50% Bone Loss',
      },
      fr: {
        academic: 'Perte osseuse 50 %',
        patient: 'Perte osseuse 50 %',
      },
    },
    input: {
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 50,
      perioState: 'perio',
    },
  },
  {
    id: 'root_torque',
    module: 'bracket',
    label: {
      en: {
        academic: 'Root Torque',
        patient: 'Root Upright',
      },
      fr: {
        academic: 'Torque radiculaire',
        patient: 'Redressement racine',
      },
    },
    input: {
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 8,
      counterMomentCNmm: 600,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
  },
  {
    id: 'tad_bodily_intrusion',
    module: 'bracket',
    label: {
      en: {
        academic: 'TAD Bodily Intrusion',
        patient: 'Mini-Screw Parallel Intrusion',
      },
      fr: {
        academic: 'Ingression-translation sur minivis',
        patient: 'Recul parallèle sur minivis',
      },
    },
    input: {
      forceCN: 120,
      angleDeg: 0,
      powerArmMm: 8,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
      applianceMode: 'tad',
      tadXMm: 6.4,
      tadYMm: 9.8,
    },
  },
  {
    id: 'aligner_with_attachment',
    module: 'bracket',
    label: {
      en: {
        academic: 'Aligner + Attachment',
        patient: 'Clear Aligner + Grip',
      },
      fr: {
        academic: 'Aligneur + taquet',
        patient: 'Gouttière + taquet',
      },
    },
    input: {
      forceCN: 90,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 1100,
      boneHeightPct: 100,
      perioState: 'healthy',
      applianceMode: 'aligner',
      attachmentEnabled: true,
    },
  },
];
