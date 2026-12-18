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
  badgeFrontal: {
    academic: 'Excursion latérale frontale',
    patient: 'Vue latérale de la morsure',
  },
  planeSwitch: {
    label: {
      academic: 'Plan anatomique',
      patient: 'Vue du mouvement',
    },
    sagittal: {
      academic: 'Sagittal (Propulsion)',
      patient: 'Glissement avant',
    },
    frontal: {
      academic: 'Frontal (Latéralité)',
      patient: 'Mouvement latéral',
    },
    sagittalShort: {
      academic: 'Sagittal',
      patient: 'Avant',
    },
    frontalShort: {
      academic: 'Frontal',
      patient: 'Latéral',
    },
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
    lateralExcursion: {
      academic: 'Excursion latérale',
      patient: 'Glissement sur le côté',
    },
    canineGuidanceSlope: {
      academic: 'Pente canine',
      patient: 'Pente de la canine',
    },
    bennettAngle: {
      academic: 'Angle de Bennett',
      patient: 'Angle de décalage articulaire',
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
    workingClearance: {
      academic: 'Désocclusion travaillante',
      patient: 'Espace côté mastication',
    },
    balancingClearance: {
      academic: 'Désocclusion non-travaillante',
      patient: 'Espace côté opposé',
    },
    workingPattern: {
      academic: 'Mode de contact',
      patient: 'Type de guidage',
    },
    balancingDepth: {
      academic: 'Collision équilibrante',
      patient: 'Choc côté opposé',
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
  lateralPatterns: {
    rest: {
      academic: 'Repos OIM',
      patient: 'Repos centré',
    },
    canine_guidance: {
      academic: 'Protection canine',
      patient: 'Guidage canine',
    },
    group_function: {
      academic: 'Fonction de groupe',
      patient: 'Guidage partagé',
    },
    balancing_interference: {
      academic: 'Interférence bal.',
      patient: 'Choc opposé',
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
    playLateralSweep: {
      academic: 'Lire l’excursion latérale',
      patient: 'Animer le glissement latéral',
    },
    pauseLateralSweep: {
      academic: 'Mettre en pause l’excursion',
      patient: 'Mettre en pause',
    },
    workingSideTag: {
      academic: 'Travaillant (D)',
      patient: 'Côté mastication',
    },
    balancingSideTag: {
      academic: 'Non-travaillant (G)',
      patient: 'Côté opposé',
    },
    workingCondyle: {
      academic: 'Condyle travaillant',
      patient: 'Articulation travaillante',
    },
    canineGuidanceLeader: {
      academic: 'Guidage canin (13/43)',
      patient: 'Rampe de la canine',
    },
    workingClearanceLeader: {
      academic: 'Molaire travaillante (16/46)',
      patient: 'Molaire côté mastication',
    },
    mandibularShiftLeader: {
      academic: 'Diduction (Glisser ↔)',
      patient: 'Mâchoire (Glisser ↔)',
    },
    balancingCondyle: {
      academic: 'Condyle médiotrusif',
      patient: 'Articulation opposée',
    },
    bennettAngleLeader: {
      academic: 'Angle de Bennett (β)',
      patient: 'Angle articulaire latéral',
    },
    balancingClearanceLeader: {
      academic: 'Molaire équilibrante (26/36)',
      patient: 'Molaire côté opposé',
    },
    balancingInterferenceBadge: {
      academic: 'Interférence non-travaillante',
      patient: 'Choc côté opposé',
    },
    workingInterferenceBadge: {
      academic: 'Interférence travaillante',
      patient: 'Choc côté mastication',
    },
    pinDeltaGap: {
      academic: 'Δ Cale',
      patient: 'Δ Espace',
    },
    pinDeltaQuint: {
      academic: 'Δ Quint',
      patient: 'Δ Équilibre',
    },
    pinDeltaBal: {
      academic: 'Δ Bal.',
      patient: 'Δ Opposé',
    },
    pinDeltaExc: {
      academic: 'Δ Exc.',
      patient: 'Δ Gliss.',
    },
    bookmarksFrontal: {
      full: 'Vue frontale',
      working: 'Canine trav.',
      balancing: 'Molaire bal.',
    },
  },
  patientSummary: {
    sagittalOptimal:
      'Lorsque votre mâchoire glisse vers l’avant, vos dents de devant et l’articulation séparent doucement les molaires pour éviter tout frottement. Glissez le repère ambre pour observer cet espace protecteur.',
    sagittalInterference:
      'Les molaires du fond se touchent trop tôt avant que les dents de devant ne puissent les séparer, créant un effet de levier. Augmenter la pente antérieure ou adoucir les cuspides rétablit l’espace.',
    sagittalBalanced:
      'Vos dents avant et arrière glissent ensemble de manière uniforme lors de l’avancée. Ce contact réparti stabilise efficacement les prothèses complètes pendant la mastication.',
    frontalOptimal:
      'Lorsque vous mâchez vers la droite, votre canine soulève doucement les molaires du côté opposé pour les protéger. Glissez le menton sur le côté pour voir les deux articulations et les molaires travailler ensemble.',
    frontalInterference:
      'Les molaires du côté opposé s’entrechoquent pendant le mouvement latéral, soulevant la canine hors contact et sollicitant l’articulation. Une pente canine plus marquée supprime cette collision.',
    frontalBalanced:
      'Les deux côtés glissent de façon harmonieuse sans choc parasite. Les forces latérales restent douces et réparties sur l’ensemble de l’arcade.',
  },
  formulas: {
    hanauDelta: 'Équilibre du Quint de Hanau (Δ)',
    posteriorClearance: 'Désocclusion postérieure',
    effectiveBalSlope: 'Pente équilibrante effective (θ_bal)',
    balancingClearance: 'Désocclusion non-travaillante',
    workingClearance: 'Désocclusion travaillante',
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
    lateralSummary: {
      academic:
        'En diduction droite, le condyle médiotrusif (gauche) glisse en bas, en avant et en dedans selon l’angle de Bennett (β), majorant la pente cuspidienne effective (θ_bal = CH + 0,45·β).',
      patient:
        'Lorsque la mâchoire part sur le côté, l’articulation opposée glisse vers le bas et l’intérieur. Plus cet angle est large, plus les cuspides opposées se rapprochent.',
    },
    lateralHealthy: {
      academic:
        'La pente canine travaillante et l’abaissement condylien médiotrusif surpassent θ_bal, assurant une désocclusion propre des molaires non-travaillantes.',
      patient:
        'La canine du côté masticateur et la pente articulaire écartent proprement les molaires, évitant tout frottement latéral destructeur.',
    },
    lateralBalancingInterference: {
      academic:
        'Interférence non-travaillante (26/36) : un angle de Bennett élevé et des cuspides abruptes créent un pivot équilibrant qui désengrène la canine travaillante — facteur classique de douleur myofasciale et de fêlure.',
      patient:
        'Choc côté opposé : les molaires du côté non masticateur butent en premier et soulèvent la canine par effet de levier, surchargeant l’articulation.',
    },
    lateralWorkingInterference: {
      academic:
        'La pente cuspidienne travaillante dépasse la rampe canine, transférant la charge latérale sur les molaires du côté travaillant.',
      patient:
        'Les dents du fond du côté masticateur accrochent avant que la canine ne puisse les séparer.',
    },
  },
  viewer3d: {
    simulatedContactsNotice: {
      academic: 'Contacts occlusaux et désocclusions simulés — modèle pédagogique',
      patient: 'Zones de contact simulées — illustration pédagogique uniquement',
    },
    simulatedContactLegend: {
      academic: 'Contact de guidage simulé',
      patient: 'Contact de morsure simulé',
    },
    christensenGapLegend: {
      academic: 'Désocclusion / Espace de Christensen',
      patient: 'Espace protecteur',
    },
    interferenceLegend: {
      academic: 'Interférence occlusale',
      patient: 'Collision prématurée',
    },
  },
} satisfies OcclusionI18n;
