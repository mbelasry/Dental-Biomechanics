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
  toothSelectorLabel: {
    academic: 'Dent représentative',
    patient: 'Type de dent',
  },
  nomenclatureLabel: {
    academic: 'Numérotation',
    patient: 'Code dentaire',
  },
  toothOptions: {
    '11': {
      academic: 'Incisive centrale',
      patient: 'Centrale avant',
    },
    '12': {
      academic: 'Incisive latérale',
      patient: 'Latérale avant',
    },
    '13': {
      academic: 'Canine',
      patient: 'Canine',
    },
    '14': {
      academic: '1re prémolaire',
      patient: '1re petite molaire',
    },
    '16': {
      academic: '1re molaire',
      patient: 'Grosse molaire',
    },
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
    powerArm: {
      academic: 'Hauteur du bras de levier',
      patient: 'Extension du crochet',
    },
    counterMoment: {
      academic: 'Moment de contre-version',
      patient: 'Contrôle du couple',
    },
    boneHeight: {
      academic: 'Hauteur osseuse alvéolaire',
      patient: 'Soutien osseux',
    },
    perioState: {
      academic: 'Statut parodontal',
      patient: 'Santé gencive & os',
    },
    healthy: {
      academic: 'Parodonte sain',
      patient: 'Os sain',
    },
    perio: {
      academic: 'Parodonte réduit',
      patient: 'Perte osseuse',
    },
    applianceMode: {
      academic: 'Système d’appareillage',
      patient: 'Type d’appareil',
    },
    appliances: {
      bracket: {
        academic: 'Bracket',
        patient: 'Bagues',
      },
      tad: {
        academic: 'Minivis (TAD)',
        patient: 'Minivis',
      },
      aligner: {
        academic: 'Aligneur',
        patient: 'Gouttière',
      },
    },
    tadX: {
      academic: 'Ancrage X minivis (palatin)',
      patient: 'Profondeur minivis',
    },
    tadY: {
      academic: 'Ancrage Y minivis (apical)',
      patient: 'Hauteur minivis',
    },
    attachmentLabel: {
      academic: 'Taquet composite',
      patient: 'Taquet d’ancrage',
    },
    attachmentOn: {
      academic: 'Avec taquet (η = 0,85)',
      patient: 'Avec taquet (85 %)',
    },
    attachmentOff: {
      academic: 'Sans taquet (η = 0,55)',
      patient: 'Sans taquet (55 %)',
    },
    coupleEfficiencyLabel: {
      academic: 'Efficacité couple',
      patient: 'Transfert d’appui',
    },
    tadDistance: {
      academic: 'Portée TAD',
      patient: 'Distance élastique',
    },
    effectiveAngle: {
      academic: 'Angle effectif θ',
      patient: 'Angle de traction',
    },
    angleDerivedByTad: {
      academic: 'Déterminé par les coordonnées de la minivis corticale',
      patient: 'Orienté directement par la position de la minivis',
    },
  },
  readouts: {
    mfRatio: {
      academic: 'Rapport M/F effectif',
      patient: 'Ratio de levier',
    },
    movementType: {
      academic: 'Type de mouvement',
      patient: 'Mouvement dentaire',
    },
    cResShift: {
      academic: 'Migration apicale du C_res',
      patient: 'Décalage du point d’équilibre',
    },
    peakStress: {
      academic: 'Contrainte max du LAD',
      patient: 'Pression ligamentaire',
    },
  },
  movements: {
    uncontrolled_tipping: {
      academic: 'Version incontrôlée',
      patient: 'Bascule simple',
    },
    controlled_tipping: {
      academic: 'Version contrôlée',
      patient: 'Pivot sur l’apex',
    },
    bodily_translation: {
      academic: 'Translation pure',
      patient: 'Glissement parallèle',
    },
    root_torque: {
      academic: 'Torque radiculaire',
      patient: 'Redressement racine',
    },
  },
  shortMovements: {
    uncontrolled_tipping: {
      academic: 'Vers. inc.',
      patient: 'Bascule',
    },
    controlled_tipping: {
      academic: 'Vers. ctrl',
      patient: 'Pivot apex',
    },
    bodily_translation: {
      academic: 'Translation',
      patient: 'Parallèle',
    },
    root_torque: {
      academic: 'Torque rad.',
      patient: 'Racine',
    },
  },
  stressZones: {
    light: {
      academic: 'Légère',
      patient: 'Douce',
    },
    optimal: {
      academic: 'Optimale',
      patient: 'Idéale',
    },
    caution: {
      academic: 'Prudence',
      patient: 'Élevée',
    },
    hyalinization: {
      academic: 'Hyalinisation',
      patient: 'Excessive',
    },
  },
  stage: {
    compressionLegend: {
      academic: '− Compression',
      patient: '− Pression',
    },
    tensionLegend: {
      academic: '+ Tension',
      patient: '+ Traction',
    },
    cRotLabel: {
      academic: 'C_rot',
      patient: 'Pivot',
    },
    cRotInfinity: {
      academic: '∞ (Translation)',
      patient: '∞ (Parallèle)',
    },
    cRotBeyondApex: {
      academic: 'Apical à l’apex',
      patient: 'Sous la pointe',
    },
    cRotAboveCrown: {
      academic: 'Coronaire à la couronne',
      patient: 'Au-dessus de la dent',
    },
    dragForceAria: {
      academic: 'Glisser la poignée du vecteur pour ajuster la force et l’angulation',
      patient: 'Glisser la flèche pour ajuster la force et l’angle',
    },
    dragHookAria: {
      academic: 'Glisser le crochet verticalement pour ajuster la hauteur d’application',
      patient: 'Glisser le crochet vers le haut ou le bas',
    },
    ghostPreview: {
      academic: 'Pointillé : repos initial • Plein : déplacement prévu',
      patient: 'Pointillé : position initiale • Plein : mouvement prévu',
    },
    dragTadAria: {
      academic: 'Glisser la minivis corticale pour orienter la ligne d’action',
      patient: 'Glisser la minivis pour orienter la traction',
    },
    tadBadge: {
      academic: 'TAD',
      patient: 'Minivis',
    },
    deltaCRes: {
      academic: 'Δ C_res',
      patient: 'Δ Équilibre',
    },
    deltaMF: {
      academic: 'Δ M/F',
      patient: 'Δ Levier',
    },
    deltaPdl: {
      academic: 'Δ LAD',
      patient: 'Δ Pression',
    },
  },
  leaders: {
    enamel: {
      academic: 'Émail (Coronaire)',
      patient: 'Émail de la dent',
    },
    bracketSlot: {
      academic: 'Gorge du bracket vestibulaire',
      patient: 'Attache (bague)',
    },
    powerArm: {
      academic: 'Bras de levier (d_arm)',
      patient: 'Crochet de levier',
    },
    alveolarBone: {
      academic: 'Procès alvéolaire',
      patient: 'Os de soutien',
    },
    pdl: {
      academic: 'Ligamentum periodontale',
      patient: 'Ligament amortisseur',
    },
    dentin: {
      academic: 'Dentinum',
      patient: 'Dentine interne',
    },
    pulp: {
      academic: 'Cavitas pulparis',
      patient: 'Nerf dentaire (Pulpe)',
    },
    alveolarCrest: {
      academic: 'Crista alveolaris',
      patient: 'Rebord osseux',
    },
    cRes: {
      academic: 'Centrum resistentiae',
      patient: 'Point d’équilibre',
    },
    cRot: {
      academic: 'Centrum rotationis',
      patient: 'Point de pivot',
    },
    alignerShell: {
      academic: 'Gouttière thermoformée',
      patient: 'Gouttière transparente',
    },
    alignerAttachment: {
      academic: 'Taquet biseauté',
      patient: 'Taquet d’ancrage',
    },
  },
  pearls: {
    movements: {
      uncontrolled_tipping: {
        academic:
          'Une force simple coronaire au C_res produit une version incontrôlée (faible rapport M/F) : la couronne bascule en palatin tandis que l’apex part en vestibulaire, concentrant les contraintes à la crête et à l’apex.',
        patient:
          'Pousser près du milieu de la dent fait pencher la couronne vers l’arrière tandis que la pointe de la racine bascule à l’opposé, concentrant la pression.',
      },
      controlled_tipping: {
        academic:
          'L’ajout d’un contre-moment ou d’un bras de levier rapproche le C_rot de l’apex : la couronne s’incline en palatin avec un déplacement apical minimal.',
        patient:
          'Ajouter du contrôle ou allonger le crochet garde le bout de la racine presque immobile pendant que la couronne se déplace.',
      },
      bodily_translation: {
        academic:
          'Lorsque le rapport M/F effectif égale la distance bracket–C_res, le moment net s’annule (C_rot → ∞) et la dent se déplace en translation pure avec compression uniforme du LAD.',
        patient:
          'Quand le couple équilibre exactement la hauteur de poussée, toute la dent glisse parallèlement sans pencher, répartissant la pression de façon homogène.',
      },
      root_torque: {
        academic:
          'Lorsque le contre-moment dépasse F_x · d_0 (ρ > 1,15), le C_rot migre coronairement vers le bracket ou le bord incisif, déplaçant l’apex en palatin.',
        patient:
          'Un couple élevé stabilise la partie visible de la dent tout en redressant la racine enfouie dans l’os.',
      },
    },
    stress: {
      light: {
        academic:
          'La contrainte compressive maximale du LAD est légère (< 15 cN/cm²), sûre pour les tissus mais parfois sous le seuil d’un remodelage rapide.',
        patient:
          'La pression sur le ligament est très douce : confortable pour les tissus, mais le déplacement peut être lent.',
      },
      optimal: {
        academic:
          'La contrainte du LAD reste dans la zone physiologique optimale (15–80 cN/cm²), préservant la microcirculation pour une résorption frontale efficace.',
        patient:
          'La pression est dans la zone idéale : assez douce pour préserver la circulation sanguine tout en guidant l’os.',
      },
      caution: {
        academic:
          'La contrainte du LAD est élevée (80–140 cN/cm²) ; réduisez la force ou augmentez le rapport M/F pour mieux répartir l’appui.',
        patient:
          'La pression devient forte au bord de l’os ; alléger la poussée ou équilibrer le levier protège la racine.',
      },
      hyalinization: {
        academic:
          'La contrainte compressive dépasse 140 cN/cm², exposant à une ischémie du LAD, une hyalinisation (nécrose stérile) et un risque de résorption radiculaire.',
        patient:
          'La pression est excessive sur une petite zone du ligament, ce qui peut bloquer le mouvement et irriter la racine.',
      },
    },
    boneLoss: {
      healthy: {
        academic:
          'Un soutien osseux complet maintient le C_res à environ +5,87 mm sous la JAC, nécessitant un rapport M/F d’environ 10,4 mm pour la translation.',
        patient:
          'Avec un os complet, le point d’équilibre reste haut sur la racine et rend le mouvement prévisible.',
      },
      compromised: {
        academic:
          'La perte osseuse fait migrer le C_res apicalement, allongeant le bras de levier bracket–C_res et réduisant la surface du LAD : il faut réduire les forces et augmenter le M/F.',
        patient:
          'Quand l’os diminue, le point d’équilibre descend vers la pointe : la même force agit comme un levier plus long et augmente la pression.',
      },
    },
  },
  equations: {
    cRes: 'Centre de résistance (y_Cres)',
    mfRatio: 'Rapport M/F effectif',
    netMoment: 'Moment net au C_res',
    peakPdl: 'Contrainte max du LAD',
  },
  patientSummary: {
    appliances: {
      bracket: 'Votre dent est guidée en douceur par une attache orthodontique placée sur sa face avant.',
      tad: 'Une petite minivis temporaire ancre la traction vers l’os afin de déplacer la dent de façon régulière.',
      aligner: 'Une gouttière transparente ajustée enveloppe la dent pour la guider progressivement.',
    },
    stress: {
      light: 'La pression sur le ligament est très douce et confortable, préservant les tissus.',
      optimal: 'La pression sur le ligament est dans la zone idéale pour un remodelage osseux sûr et progressif.',
      caution: 'La pression au bord osseux est soutenue : alléger la force garde la racine confortable.',
      hyalinization: 'La pression est trop forte sur une petite zone ; réduire la force protège la dent et l’os.',
    },
    boneLossNote: 'Le soutien osseux étant réduit, une force plus douce protège mieux la racine.',
  },
  viewer3d: {
    simulatedNotice: {
      academic: 'Déplacement 3D illustratif — modèle pédagogique, non prédictif en clinique',
      patient: 'Aperçu 3D illustratif — montre le sens du mouvement, sans valeur prédictive médicale',
    },
    applianceLayer: {
      academic: 'Appareillage & arc',
      patient: 'Bagues / Gouttière',
    },
    boneLayer: {
      academic: 'Coupe d’os alvéolaire',
      patient: 'Os de soutien',
    },
    gingivaLayer: {
      academic: 'Gencive cervicale',
      patient: 'Collerette gingivale',
    },
    pdlLayer: {
      academic: 'Collier de contraintes LAD',
      patient: 'Pression du ligament',
    },
    vectorsLayer: {
      academic: 'Vecteurs F/M, C_res & C_rot',
      patient: 'Forces & points d’équilibre',
    },
    togglePreview: {
      academic: 'Aperçu illustratif du mouvement',
      patient: 'Aperçu du mouvement',
    },
    labels: {
      force: {
        academic: 'F',
        patient: 'Force F',
      },
      moment: {
        academic: 'M',
        patient: 'Couple M',
      },
      cRes: {
        academic: 'C_res',
        patient: 'Équilibre C_res',
      },
      cRot: {
        academic: 'C_rot',
        patient: 'Pivot C_rot',
      },
    },
  },
} satisfies BracketI18n;
