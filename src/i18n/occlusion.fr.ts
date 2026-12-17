import type { OcclusionI18n } from './occlusion.en';

export const occlusionFr = {
  title: {
    academic: 'Quint de Hanau & articulateur prothétique',
    patient: 'Comment vos dents guident la mastication',
  },
  badge: {
    academic: 'Articulateur sagittal',
    patient: 'Guidage occlusal',
  },
  demoNotice: {
    academic: 'Le balayage propulsif de Hanau et le phénomène de Christensen s’activent en Phase 3.',
    patient: 'La simulation interactive de glissement dentaire s’active en Phase 3.',
  },
  controls: {
    protrusionPct: {
      academic: 'Excursion propulsive',
      patient: 'Glissement vers l’avant',
    },
    condylarGuidance: {
      academic: 'Pente condylienne (PC)',
      patient: 'Pente articulaire',
    },
    scheme: {
      academic: 'Concept occlusal',
      patient: 'Schéma de guidage',
    },
    canineGuided: {
      academic: 'Protection canine',
      patient: 'Guidage antérieur',
    },
    groupFunction: {
      academic: 'Fonction de groupe',
      patient: 'Guidage partagé',
    },
    bilateralBalanced: {
      academic: 'Équilibrée bilatérale',
      patient: 'Équilibre global',
    },
  },
  readouts: {
    clearance: {
      academic: 'Désocclusion postérieure',
      patient: 'Espace molaire',
    },
    hanauDelta: {
      academic: 'Delta du Quint de Hanau',
      patient: 'Équilibre de guidage',
    },
  },
  pearl: {
    academic:
      'Le phénomène de Christensen désigne l’espace postérieur en coin créé lors de la propulsion lorsque les guidages condylien et incisif dépassent les facteurs compensateurs.',
    patient:
      'Lorsque vous avancez la mâchoire, des dents antérieures bien guidées séparent doucement les molaires pour éviter leur usure prématurée.',
  },
} satisfies OcclusionI18n;
