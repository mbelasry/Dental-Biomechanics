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
  controls: {
    protrusionPct: {
      academic: 'Excursion propulsive',
      patient: 'Glissement vers l’avant',
    },
    condylarGuidance: {
      academic: 'Pente condylienne',
      patient: 'Pente articulaire',
    },
    incisalGuidance: {
      academic: 'Pente incisive',
      patient: 'Pente des incisives',
    },
    occlusalPlane: {
      academic: 'Plan d’occlusion',
      patient: 'Inclinaison de la morsure',
    },
    cuspInclination: {
      academic: 'Hauteur cuspidienne',
      patient: 'Angle des cuspides molaires',
    },
    curveOfSpee: {
      academic: 'Courbe de Spee',
      patient: 'Profondeur de la courbe',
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
    balanceStatus: {
      academic: 'Statut du concept',
      patient: 'Sécurité de morsure',
    },
    interferenceLift: {
      academic: 'Bascule de pivot',
      patient: 'Élévation de collision',
    },
  },
  statusLabels: {
    optimalRest: {
      academic: 'Repos OIM',
      patient: 'Repos fermé',
    },
    optimalCanine: {
      academic: 'Optimal',
      patient: 'Espace sûr',
    },
    optimalGroup: {
      academic: 'Optimal',
      patient: 'Équilibré',
    },
    optimalBalanced: {
      academic: 'Équilibré',
      patient: 'Équilibré',
    },
    canineSuboptimal: {
      academic: 'Écart < 0,8 mm',
      patient: 'Trop étroit',
    },
    groupLow: {
      academic: 'Écart < 0,2 mm',
      patient: 'Trop proche',
    },
    groupHigh: {
      academic: 'Écart > 1,2 mm',
      patient: 'Trop large',
    },
    balancedGap: {
      academic: 'Écart > 0,35 mm',
      patient: 'Bascule',
    },
    interference: {
      academic: 'Interférence',
      patient: 'Collision',
    },
    clearNoLift: {
      academic: 'Libre',
      patient: 'Libre',
    },
  },
  stageLabels: {
    incisalGuidance: {
      academic: 'Pente incisive (IG)',
      patient: 'Pente antérieure',
    },
    occlusalPlane: {
      academic: 'Plan d’occlusion (OP)',
      patient: 'Ligne de morsure',
    },
    mandibularArch: {
      academic: 'Mandibule (Glisser ↔)',
      patient: 'Mâchoire inférieure (Glisser ↔)',
    },
    condylarGuidance: {
      academic: 'Pente condylienne (CG)',
      patient: 'Trajectoire articulaire',
    },
    cuspInclination: {
      academic: 'Pente cuspidienne (CH)',
      patient: 'Angle des molaires',
    },
    christensenWedge: {
      academic: 'Coin de Christensen',
      patient: 'Espace molaire',
    },
    posteriorContact: {
      academic: 'Contact postérieur',
      patient: 'Contact molaire',
    },
    curveOfSpee: {
      academic: 'Courbe de Spee (CS)',
      patient: 'Courbe d’arcade',
    },
    interferenceBadge: {
      academic: 'Contact prématuré',
      patient: 'Collision molaire',
    },
    legendClearance: {
      academic: 'Désocclusion',
      patient: 'Espace',
    },
    legendInterference: {
      academic: 'Interférence',
      patient: 'Collision',
    },
    playSweep: {
      academic: 'Lire le balayage propulsif',
      patient: 'Animer le glissement',
    },
    pauseSweep: {
      academic: 'Mettre en pause le balayage',
      patient: 'Mettre en pause',
    },
  },
  pearls: {
    quintSummary: {
      academic:
        'Le Quint de Thielemann-Hanau oppose les déterminants antéro-condyliens aux facteurs compensateurs postérieurs (cuspides, plan occlusal et courbe de Spee).',
      patient:
        'Cinq angles coopèrent lors de l’avancée de la mâchoire : la pente de l’articulation et des dents de devant s’équilibre avec la forme des molaires.',
    },
    christensenActive: {
      academic:
        'Le phénomène de Christensen crée un espace postérieur en coin dès que les pentes de guidage surpassent les facteurs compensateurs.',
      patient:
        'Parce que les dents antérieures et l’articulation descendent plus vite que l’inclinaison des molaires, un espace protecteur s’ouvre à l’arrière.',
    },
    interferenceActive: {
      academic:
        'Des cuspides trop abruptes ou une courbe de Spee marquée dépassent le guidage antérieur, formant un pivot postérieur qui soulève le guide antérieur.',
      patient:
        'Les molaires s’entrechoquent avant que les dents de devant ne puissent les séparer, créant un effet de levier qui ouvre l’avant.',
    },
    schemeCanine: {
      academic:
        'Objectif Protection canine : désocclusion postérieure immédiate (>= 0,8 mm) afin de protéger les molaires des contraintes de cisaillement.',
      patient:
        'Objectif Guidage antérieur : maintenir au moins 0,8 mm d’espace entre les molaires pour éviter tout frottement nocif.',
    },
    schemeGroup: {
      academic:
        'Objectif Fonction de groupe : partage contrôlé avec faible désocclusion (0,2–1,2 mm) évitant contact prématuré et béance excessive.',
      patient:
        'Objectif Guidage partagé : séparation douce et contrôlée (0,2–1,2 mm) sans choc ni ouverture excessive.',
    },
    schemeBalanced: {
      academic:
        'Objectif Équilibrée bilatérale : maintenir un écart quasi nul (|écart| <= 0,35 mm) pour stabiliser la prothèse complète.',
      patient:
        'Objectif Équilibre global : garder un glissement simultané avant/arrière (<= 0,35 mm) pour éviter le basculement d’un appareil.',
    },
  },
} satisfies OcclusionI18n;
