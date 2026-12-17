import type { AtlasDictionary } from './atlas.en';

export const atlasFr: AtlasDictionary = {
  title: {
    academic: 'Atlas dentaire & Nomenclature',
    patient: 'Carte interactive des dents',
  },
  badge: {
    academic: '32 dents permanentes · ISO 3950 / ADA / Palmer',
    patient: 'Arcades supérieure & inférieure · Cliquez une dent',
  },
  nomenclatureLabel: {
    academic: 'Système de numérotation',
    patient: 'Numérotation des dents',
  },
  searchPlaceholder: {
    academic: 'Aller à une dent (ex. 16, #19, canine, molaire)…',
    patient: 'Chercher une dent (ex. 16, #19, canine, sagesse)…',
  },
  noSearchResults: 'Aucune dent trouvée',
  systems: {
    fdi: 'FDI',
    universal: 'Universel',
    palmer: 'Palmer',
  },
  archLabels: {
    maxillary: {
      academic: 'Arcade maxillaire (Sup.)',
      patient: 'Dents du haut',
    },
    mandibular: {
      academic: 'Arcade mandibulaire (Inf.)',
      patient: 'Dents du bas',
    },
    right: {
      academic: 'Droite patient',
      patient: 'Côté droit',
    },
    left: {
      academic: 'Gauche patient',
      patient: 'Côté gauche',
    },
  },
  quadrants: {
    q1: 'Q1 · Sup. Droit',
    q2: 'Q2 · Sup. Gauche',
    q3: 'Q3 · Inf. Gauche',
    q4: 'Q4 · Inf. Droit',
  },
  inspector: {
    selectedTooth: {
      academic: 'Spécimen sélectionné',
      patient: 'Dent sélectionnée',
    },
    fdi: 'FDI (ISO 3950)',
    universal: 'Universel (ADA)',
    palmer: 'Notation Palmer',
    crownLength: {
      academic: 'Hauteur coronaire',
      patient: 'Hauteur visible',
    },
    rootLength: {
      academic: 'Longueur radiculaire',
      patient: 'Profondeur racine',
    },
    roots: {
      academic: 'Racines',
      patient: 'Racines',
    },
    canals: {
      academic: 'Canaux radiculaires',
      patient: 'Canaux nerveux',
    },
    eruption: {
      academic: 'Âge d’éruption',
      patient: 'Âge d’apparition',
    },
    yearsSuffix: 'ans',
    simulateInBracket: {
      academic: 'Simuler dans Bracket Live',
      patient: 'Tester les forces sur cette dent',
    },
    notBracketCompatible: {
      academic: 'Bracket Live modélise actuellement les dents maxillaires antérieures et 1res prémolaires (11–14, 21–24).',
      patient: 'La simulation de forces est disponible pour les dents supérieures de devant et 1res prémolaires.',
    },
    functionLabel: {
      academic: 'Fonction biomécanique',
      patient: 'Rôle de cette dent',
    },
    latinLabel: {
      academic: 'Terminologia Anatomica',
      patient: 'Nom anatomique',
    },
    classLabels: {
      incisor: {
        academic: 'Incisive',
        patient: 'Dent de coupe',
      },
      canine: {
        academic: 'Canine',
        patient: 'Canine',
      },
      premolar: {
        academic: 'Prémolaire',
        patient: 'Petite molaire',
      },
      molar: {
        academic: 'Molaire',
        patient: 'Grosse molaire',
      },
    },
    rootAnatomyTitle: {
      academic: 'Morphologie radiculaire & canalaire',
      patient: 'Forme des racines sous la gencive',
    },
  },
  bookmarks: {
    fullArch: 'Arcades',
    upper: 'Maxillaire',
    lower: 'Mandibule',
    selected: 'Sélection',
  },
};
