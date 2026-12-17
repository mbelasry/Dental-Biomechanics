import type { DualTerm } from '../engine/types';

export const bracketEn = {
  title: {
    academic: 'Orthodontic Force Systems & PDL Mechanics',
    patient: 'How Braces Move Teeth Safely',
  } satisfies DualTerm,
  badge: {
    academic: 'Sagittal Incisor Model',
    patient: 'Tooth Movement View',
  } satisfies DualTerm,
  demoNotice: {
    academic: 'Parametric sagittal incisor & PDL stress solver activates in Phase 1.',
    patient: 'Interactive tooth movement model activates in the next phase.',
  } satisfies DualTerm,
  controls: {
    force: {
      academic: 'Force Magnitude',
      patient: 'Braces Push Force',
    } satisfies DualTerm,
    angle: {
      academic: 'Force Vector Angulation',
      patient: 'Push Angle',
    } satisfies DualTerm,
    boneHeight: {
      academic: 'Alveolar Bone Height',
      patient: 'Jawbone Support',
    } satisfies DualTerm,
    perioState: {
      academic: 'Periodontal Status',
      patient: 'Gum & Bone Health',
    } satisfies DualTerm,
    healthy: {
      academic: 'Healthy Periodontium',
      patient: 'Healthy Bone',
    } satisfies DualTerm,
    perio: {
      academic: 'Perio Compromised',
      patient: 'Bone Loss',
    } satisfies DualTerm,
  },
  readouts: {
    mfRatio: {
      academic: 'Effective M/F Ratio',
      patient: 'Leverage Ratio',
    } satisfies DualTerm,
    cResShift: {
      academic: 'C_res Apical Shift',
      patient: 'Balance Point Shift',
    } satisfies DualTerm,
  },
  pearl: {
    academic:
      'As alveolar bone resorbs apically, the Center of Resistance migrates toward the apex, increasing the effective lever arm from the bracket slot and amplifying tipping tendencies.',
    patient:
      'When supporting bone around a tooth is lower, the tooth tips much more easily under the same gentle force, so orthodontists reduce force and adjust leverage.',
  } satisfies DualTerm,
};

export type BracketI18n = typeof bracketEn;
