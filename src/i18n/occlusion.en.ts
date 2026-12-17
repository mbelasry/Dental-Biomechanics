import type { DualTerm } from '../engine/types';

export const occlusionEn = {
  title: {
    academic: "Hanau's Quint & Prosthodontic Articulator",
    patient: 'How Your Teeth Guide Bite Motion',
  } satisfies DualTerm,
  badge: {
    academic: 'Sagittal Articulator',
    patient: 'Bite Guidance View',
  } satisfies DualTerm,
  demoNotice: {
    academic: "Hanau's Quint protrusive sweep and Christensen's wedge activate in Phase 3.",
    patient: 'Interactive bite-glide simulation activates in Phase 3.',
  } satisfies DualTerm,
  controls: {
    protrusionPct: {
      academic: 'Protrusive Excursion',
      patient: 'Forward Bite Slide',
    } satisfies DualTerm,
    condylarGuidance: {
      academic: 'Condylar Guidance (CG)',
      patient: 'Joint Slope',
    } satisfies DualTerm,
    scheme: {
      academic: 'Occlusal Scheme',
      patient: 'Bite Guidance Pattern',
    } satisfies DualTerm,
    canineGuided: {
      academic: 'Canine-Guided',
      patient: 'Front-Guided',
    } satisfies DualTerm,
    groupFunction: {
      academic: 'Group Function',
      patient: 'Shared Side',
    } satisfies DualTerm,
    bilateralBalanced: {
      academic: 'Bilateral Balanced',
      patient: 'Evenly Balanced',
    } satisfies DualTerm,
  },
  readouts: {
    clearance: {
      academic: 'Posterior Clearance',
      patient: 'Back Tooth Gap',
    } satisfies DualTerm,
    hanauDelta: {
      academic: "Hanau's Quint Delta",
      patient: 'Guidance Balance',
    } satisfies DualTerm,
  },
  pearl: {
    academic:
      "Christensen's phenomenon describes the posterior wedge gap created during protrusion when steep condylar and incisal guidance outpace the compensating determinants.",
    patient:
      'When you slide your lower teeth forward, healthy front teeth gently separate the back molars so they do not grind against each other.',
  } satisfies DualTerm,
};

export type OcclusionI18n = typeof occlusionEn;
