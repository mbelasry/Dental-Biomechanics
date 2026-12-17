import type { JawI18n } from './jaw.en';

export const jawFr = {
  title: {
    academic: 'Cinématique de l’ATM & dynamique discale',
    patient: 'Comment s’ouvre et glisse votre mâchoire',
  },
  badge: {
    academic: 'Vue condylienne sagittale',
    patient: 'Mouvement de la mâchoire',
  },
  demoNotice: {
    academic: 'La cinématique biphasique de l’ATM et le diagramme de Posselt s’activent en Phase 2.',
    patient: 'L’animation interactive de l’ouverture buccale s’active en Phase 2.',
  },
  controls: {
    rotation: {
      academic: 'Rotation mandibulaire',
      patient: 'Angle d’ouverture',
    },
    protrusion: {
      academic: 'Propulsion antérieure',
      patient: 'Avancée de la mâchoire',
    },
    discState: {
      academic: 'État du disque articulaire',
      patient: 'État du coussinet articulaire',
    },
    healthy: {
      academic: 'Disque sain',
      patient: 'Articulation saine',
    },
    ddwr: {
      academic: 'Claquement (DDR)',
      patient: 'Articulation qui claque',
    },
    closedLock: {
      academic: 'Blocage fermé',
      patient: 'Articulation bloquée',
    },
  },
  readouts: {
    opening: {
      academic: 'Ouverture inter-incisive',
      patient: 'Ouverture buccale',
    },
    hingeShare: {
      academic: 'Part de rotation pure',
      patient: 'Phase charnière',
    },
  },
  pearl: {
    academic:
      'L’ouverture physiologique débute par une rotation pure (0–12°) dans l’étage inférieur avant que la translation le long de l’éminence articulaire ne prédomine.',
    patient:
      'L’ouverture de la bouche commence comme une simple charnière, puis l’articulation glisse doucement vers l’avant sur son coussinet.',
  },
} satisfies JawI18n;
