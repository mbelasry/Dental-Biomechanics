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
  primaryBadge: {
    academic: '20 dents temporaires · ISO 3950 / ADA / Palmer',
    patient: '20 dents de lait · Cliquez une dent',
  },
  dentitionLabel: {
    academic: 'Denture',
    patient: 'Série de dents',
  },
  dentitionOptions: {
    permanent: {
      academic: 'Permanente (32)',
      patient: 'Adulte (32)',
    },
    primary: {
      academic: 'Temporaire (20)',
      patient: 'Dents de lait (20)',
    },
  },
  nomenclatureLabel: {
    academic: 'Système de numérotation',
    patient: 'Numérotation des dents',
  },
  searchPlaceholder: {
    academic: 'Aller à une dent (ex. 16, #19, 55, A, canine)…',
    patient: 'Chercher une dent (ex. 16, #19, A, lait, canine)…',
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
  primaryQuadrants: {
    q5: 'Q5 · Sup. Droit',
    q6: 'Q6 · Sup. Gauche',
    q7: 'Q7 · Inf. Gauche',
    q8: 'Q8 · Inf. Droit',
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
    occlusalAnatomyTitle: {
      academic: 'Table occlusale · Cuspides & fosses',
      patient: 'Surface de mastication & reliefs',
    },
    cusps: {
      academic: 'Cuspides',
      patient: 'Pointes',
    },
    fossae: {
      academic: 'Fosses',
      patient: 'Creux',
    },
    ridgesLabel: {
      academic: 'Crêtes & reliefs',
      patient: 'Crêtes de surface',
    },
    noCuspsLabel: {
      academic: 'Bord incisal (0 cuspide)',
      patient: 'Bord plat de coupe',
    },
    primaryBracketNote: {
      academic: 'Simule la dent permanente homologue',
      patient: 'Teste les forces sur la dent adulte correspondante',
    },
    dentitionTag: {
      permanent: {
        academic: 'Permanente',
        patient: 'Adulte',
      },
      primary: {
        academic: 'Temporaire',
        patient: 'Dent de lait',
      },
    },
  },
  bookmarks: {
    fullArch: 'Arcades',
    upper: 'Maxillaire',
    lower: 'Mandibule',
    selected: 'Sélection',
  },
  viewer3d: {
    archMode: {
      academic: 'Arcade complète',
      patient: 'Toutes les dents',
    },
    singleMode: {
      academic: 'Dent isolée',
      patient: 'Une seule dent',
    },
    crossSection: {
      academic: 'Coupe interne',
      patient: 'Vue intérieure',
    },
    layersLabel: {
      academic: 'Calques 3D',
      patient: 'Éléments 3D',
    },
    layers: {
      maxilla: {
        academic: 'Maxillaire & palatin',
        patient: 'Os du haut',
      },
      mandible: {
        academic: 'Os mandibulaire',
        patient: 'Os du bas',
      },
      gingiva: {
        academic: 'Gencive',
        patient: 'Gencives',
      },
      enamel: {
        academic: 'Émail coronaire',
        patient: 'Émail externe',
      },
      dentinPulp: {
        academic: 'Dentine & pulpe',
        patient: 'Dentine & nerf',
      },
    },
    molarVariantLabel: {
      academic: 'Variante 16 / 26',
      patient: 'Variante 1re molaire',
    },
    variants: {
      standard: {
        academic: 'Standard',
        patient: 'Forme courante',
      },
      carabelli: {
        academic: 'Tubercule de Carabelli',
        patient: 'Cuspide en plus',
      },
      two_canals: {
        academic: 'Deux canaux radiculaires',
        patient: '2 canaux nerveux',
      },
    },
    selectHint: {
      academic: 'Cliquez une dent 3D · Glisser pour pivoter · Molette pour zoomer',
      patient: 'Cliquez une dent · Glisser pour tourner · Molette pour zoomer',
    },
    nomenclatureModeLabel: {
      academic: 'Nomenclature 3D',
      patient: 'Repères dents',
    },
    nomenclatureModes: {
      selection: {
        academic: 'Sélection',
        patient: 'Sélection',
      },
      full: {
        academic: 'Arcade complète',
        patient: 'Toutes',
      },
      hidden: {
        academic: 'Masquée',
        patient: 'Masqués',
      },
    },
    compass: {
      buccal: {
        academic: 'Vestibulaire',
        patient: 'Côté joue / lèvre',
      },
      lingual: {
        academic: 'Lingual',
        patient: 'Côté langue',
      },
      mesial: {
        academic: 'Mésial',
        patient: 'Vers le milieu',
      },
      distal: {
        academic: 'Distal',
        patient: 'Vers le fond',
      },
      right: {
        academic: 'D',
        patient: 'D',
      },
      left: {
        academic: 'G',
        patient: 'G',
      },
    },
    quadrantsShort: {
      q1: 'Q1',
      q2: 'Q2',
      q3: 'Q3',
      q4: 'Q4',
      q5: 'Q5',
      q6: 'Q6',
      q7: 'Q7',
      q8: 'Q8',
    },
    midlineLabel: {
      academic: 'Médiane',
      patient: 'Milieu',
    },
    ghostBoneToggle: {
      academic: 'Transparence os',
      patient: 'Voir racines',
    },
    tooltipRoots: {
      singular: {
        academic: 'racine',
        patient: 'racine',
      },
      plural: {
        academic: 'racines',
        patient: 'racines',
      },
    },
  },
};
