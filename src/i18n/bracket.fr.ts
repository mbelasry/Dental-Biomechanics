import type { BracketI18n } from './bracket.en';

export const bracketFr = {
  title: {
    academic: 'Systèmes de forces orthodontiques & mécanique du LAD',
    patient: 'Comment les bagues déplacent les dents en sécurité',
  },
  badge: {
    academic: 'Modèle sagittal incisif',
    patient: 'Vue du mouvement dentaire',
  },
  demoNotice: {
    academic: 'Le solveur paramétrique incisif et les contraintes du LAD s’activent en Phase 1.',
    patient: 'Le modèle interactif de mouvement dentaire s’active à l’étape suivante.',
  },
  controls: {
    force: {
      academic: 'Intensité de la force',
      patient: 'Force de poussée',
    },
    angle: {
      academic: 'Angulation du vecteur de force',
      patient: 'Angle de poussée',
    },
    boneHeight: {
      academic: 'Hauteur osseuse alvéolaire',
      patient: 'Soutien osseux',
    },
    perioState: {
      academic: 'Statut parodontal',
      patient: 'Santé osseuse',
    },
    healthy: {
      academic: 'Parodonte sain',
      patient: 'Os sain',
    },
    perio: {
      academic: 'Parodonte réduit',
      patient: 'Perte osseuse',
    },
  },
  readouts: {
    mfRatio: {
      academic: 'Rapport M/F effectif',
      patient: 'Ratio de levier',
    },
    cResShift: {
      academic: 'Migration apicale du C_res',
      patient: 'Déplacement du point d’équilibre',
    },
  },
  pearl: {
    academic:
      'Lorsque l’os alvéolaire se résorbe apicalement, le centre de résistance migre vers l’apex, augmentant le bras de levier depuis la gorge du bracket et amplifiant la version.',
    patient:
      'Quand l’os qui soutient la dent est plus bas, la dent bascule beaucoup plus facilement sous une même pression : l’orthodontiste adapte donc la force.',
  },
} satisfies BracketI18n;
