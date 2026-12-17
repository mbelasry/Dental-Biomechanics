import type { AppDictionary } from './en';
import { bracketFr } from './bracket.fr';
import { jawFr } from './jaw.fr';
import { occlusionFr } from './occlusion.fr';

export const fr = {
  shell: {
    brand: 'dental.biomech',
    modules: {
      bracket: {
        label: 'Bracket Live',
        subtitle: {
          academic: 'Mécanique orthodontique',
          patient: 'Bagues & os',
        },
      },
      jaw: {
        label: 'Jaw Live',
        subtitle: {
          academic: 'Cinématique ATM',
          patient: 'Articulation mâchoire',
        },
      },
      occlusion: {
        label: 'Occlusion Live',
        subtitle: {
          academic: 'Quint de Hanau',
          patient: 'Équilibre occlusal',
        },
      },
    },
    terminology: {
      academic: 'Académique',
      patient: 'Patient',
      ariaLabel: 'Mode terminologique',
    },
    language: {
      en: 'EN',
      fr: 'FR',
      ariaLabel: 'Sélecteur de langue',
    },
    actions: {
      challenge: 'Défi',
      share: 'Copier le lien',
      copied: 'Lien copié',
      toastCopied: 'Lien du scénario copié',
      toastExported: 'Capture PNG exportée',
      exportPng: 'Exporter PNG',
      fullscreen: 'Plein écran',
      exitFullscreen: 'Quitter le plein écran',
      reset: 'Réinitialiser',
      resetSlider: 'Rétablir la valeur par défaut',
    },
    stage: {
      scaleLabel: '10 mm',
      presetsEmpty: 'État par défaut',
    },
    challenges: {
      bannerTitle: {
        academic: 'Défis cliniques',
        patient: 'Testez par vous-même',
      },
      moduleProgress: 'Module',
      totalProgress: 'Total',
      loadStart: 'Charger l’état initial',
      statusPass: 'Réussi',
      statusInProgress: 'En cours',
      close: 'Fermer les défis',
    },
    pedagogy: {
      clinicalInsight: {
        academic: 'Éclairage clinique',
        patient: 'Ce que cela signifie',
      },
    },
    disclaimer:
      'Dental Biomechanics Live — Modèle pédagogique interactif pour l’intuition biomécanique — ne constitue pas un dispositif médical de diagnostic ou de mesure. Fonctionne 100 % localement dans votre navigateur.',
  },
  bracket: bracketFr,
  jaw: jawFr,
  occlusion: occlusionFr,
} satisfies AppDictionary;
