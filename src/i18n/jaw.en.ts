import type { DualTerm } from '../engine/types';

export const jawEn = {
  title: {
    academic: 'TMJ Kinematics & Articular Disc Dynamics',
    patient: 'How Your Jaw Joint Opens & Slides',
  } satisfies DualTerm,
  badge: {
    academic: 'Sagittal Condylar View',
    patient: 'Jaw Joint Motion',
  } satisfies DualTerm,
  demoNotice: {
    academic: 'Two-phase TMJ kinematics and Posselt envelope activate in Phase 2.',
    patient: 'Interactive jaw-opening and joint-disc animation activates in Phase 2.',
  } satisfies DualTerm,
  controls: {
    rotation: {
      academic: 'Mandibular Rotation',
      patient: 'Mouth Opening Angle',
    } satisfies DualTerm,
    protrusion: {
      academic: 'Anterior Protrusion',
      patient: 'Forward Jaw Slide',
    } satisfies DualTerm,
    discState: {
      academic: 'Articular Disc State',
      patient: 'Joint Cushion Status',
    } satisfies DualTerm,
    healthy: {
      academic: 'Healthy Disc',
      patient: 'Healthy Joint',
    } satisfies DualTerm,
    ddwr: {
      academic: 'Click (DDwR)',
      patient: 'Clicking Joint',
    } satisfies DualTerm,
    closedLock: {
      academic: 'Closed Lock',
      patient: 'Locked Joint',
    } satisfies DualTerm,
  },
  readouts: {
    opening: {
      academic: 'Interincisal Opening',
      patient: 'Mouth Opening',
    } satisfies DualTerm,
    hingeShare: {
      academic: 'Hinge Component',
      patient: 'Pure Hinge Share',
    } satisfies DualTerm,
  },
  pearl: {
    academic:
      'Normal opening begins with pure condylar hinge rotation (0–12°) in the inferior joint space before translational sliding down the articular eminence predominates.',
    patient:
      'Opening your mouth starts as a simple hinge turn, then the jaw joint glides smoothly forward on a cushion disc to let you open wide.',
  } satisfies DualTerm,
};

export type JawI18n = typeof jawEn;
