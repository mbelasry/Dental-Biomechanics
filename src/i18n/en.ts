import type { DualTerm } from '../engine/types';
import { bracketEn } from './bracket.en';
import { jawEn } from './jaw.en';
import { occlusionEn } from './occlusion.en';

export const en = {
  shell: {
    brand: 'dental.biomech',
    modules: {
      bracket: {
        label: 'Bracket Live',
        subtitle: {
          academic: 'Orthodontic Mechanics',
          patient: 'Braces & Bone',
        } satisfies DualTerm,
      },
      jaw: {
        label: 'Jaw Live',
        subtitle: {
          academic: 'TMJ Kinematics',
          patient: 'Jaw Joint',
        } satisfies DualTerm,
      },
      occlusion: {
        label: 'Occlusion Live',
        subtitle: {
          academic: "Hanau's Quint",
          patient: 'Bite Balance',
        } satisfies DualTerm,
      },
    },
    terminology: {
      academic: 'Academic',
      patient: 'Patient',
      ariaLabel: 'Terminology mode',
    },
    language: {
      en: 'EN',
      fr: 'FR',
      ariaLabel: 'Language selector',
    },
    actions: {
      challenge: 'Quiz',
      share: 'Copy Link',
      copied: 'Link Copied',
      exportPng: 'Export PNG',
      fullscreen: 'Fullscreen stage',
      exitFullscreen: 'Exit fullscreen',
      reset: 'Reset',
      resetSlider: 'Reset to default',
    },
    stage: {
      scaleLabel: '10 mm',
      presetsEmpty: 'Default State',
    },
    pedagogy: {
      clinicalInsight: {
        academic: 'Clinical Insight',
        patient: 'What This Means',
      } satisfies DualTerm,
      phaseZeroTag: 'Phase 0 Preview',
    },
    disclaimer:
      'Dental Biomechanics Live — Interactive teaching model for biomechanical intuition — not a clinical diagnostic or measuring device. Runs 100% locally in your browser.',
  },
  bracket: bracketEn,
  jaw: jawEn,
  occlusion: occlusionEn,
};

export type AppDictionary = typeof en;
