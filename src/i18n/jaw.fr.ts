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
  controls: {
    rotation: {
      academic: 'Angle d’ouverture',
      patient: 'Angle d’ouverture',
    },
    coupleTranslation: {
      academic: 'Coupler la translation condylienne',
      patient: 'Glissement automatique du condyle',
    },
    coupleOn: {
      academic: 'Couplé',
      patient: 'Auto',
    },
    coupleOff: {
      academic: 'Manuel',
      patient: 'Manuel',
    },
    translation: {
      academic: 'Translation condylienne',
      patient: 'Glissement vers l’avant',
    },
    protrusion: {
      academic: 'Propulsion / Rétropulsion',
      patient: 'Avancée / Recul',
    },
    musclesSection: {
      academic: 'Activation des muscles masticateurs',
      patient: 'Effort des muscles de la mâchoire',
    },
    masseter: {
      academic: 'Masséter',
      patient: 'Muscle de la joue',
    },
    temporalis: {
      academic: 'Temporal',
      patient: 'Muscle de la tempe',
    },
    lateralPterygoid: {
      academic: 'Ptérygoïdien latéral',
      patient: 'Muscle de glissement',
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
      academic: 'Part Rotation / Glissement',
      patient: 'Charnière / Glissement',
    },
    discStatus: {
      academic: 'État discal',
      patient: 'Coussinet',
    },
    posseltPhase: {
      academic: 'Phase de Posselt',
      patient: 'Phase du mouvement',
    },
  },
  discStatusBadges: {
    healthy: {
      academic: 'Centré',
      patient: 'Centré',
    },
    displaced: {
      academic: 'Luxé ant.',
      patient: 'Déplacé avant',
    },
    click: {
      academic: 'CLAC — Recapturé',
      patient: 'CLAC — Remis en place',
    },
    recaptured: {
      academic: 'Recapturé',
      patient: 'En place',
    },
    locked: {
      academic: 'Bloqué (ant.)',
      patient: 'Bloqué avant',
    },
  },
  phaseLabels: {
    rest: {
      academic: 'OIM Repos',
      patient: 'Repos fermé',
    },
    hinge: {
      academic: 'Rotation pure',
      patient: 'Charnière',
    },
    translation: {
      academic: 'Translation',
      patient: 'Rotation + Gliss.',
    },
    protrusion: {
      academic: 'Propulsion',
      patient: 'Avancée',
    },
    locked: {
      academic: 'Bloqué ≤ 16°',
      patient: 'Articulation bloquée',
    },
  },
  stage: {
    clickCallout: {
      academic: 'CLAC — Disque recapturé',
      patient: 'CLAC — Coussinet remis en place',
    },
    dragChinHint: {
      academic: 'Glisser le menton pour ouvrir',
      patient: 'Tirer le menton vers le bas',
    },
    dragCondyleHint: {
      academic: 'Glisser le condyle sur l’éminence',
      patient: 'Déplacer la tête sur la pente',
    },
    posseltTitle: {
      academic: 'Enveloppe de Posselt',
      patient: 'Trajet d’ouverture',
    },
    posseltLegend: {
      icp: 'OIM',
      cr: 'RC',
      hingeEnd: 'C',
      maxOpen: 'OM',
      maxProtrusion: 'PM',
    },
    legend: {
      discHealthy: {
        academic: 'Disque sain',
        patient: 'Coussinet sain',
      },
      discDisplaced: {
        academic: 'Déplacé / Clac',
        patient: 'Déplacé / Clac',
      },
      discLocked: {
        academic: 'Blocage fermé',
        patient: 'Coussinet bloqué',
      },
      muscles: {
        academic: 'Vecteurs musculaires',
        patient: 'Traction musculaire',
      },
    },
    pinDeltas: {
      opening: {
        academic: 'Δ Ouv.',
        patient: 'Δ Ouv.',
      },
      translation: {
        academic: 'Δ Trans.',
        patient: 'Δ Gliss.',
      },
      refALabel: 'Réf. A',
    },
  },
  labels: {
    glenoidFossa: {
      academic: 'Fosse glénoïde',
      patient: 'Cavité articulaire',
    },
    articularEminence: {
      academic: 'Éminence articulaire',
      patient: 'Pente articulaire',
    },
    condyle: {
      academic: 'Condyle mandibulaire',
      patient: 'Tête articulaire',
    },
    articularDisc: {
      academic: 'Disque articulaire',
      patient: 'Coussinet articulaire',
    },
    retrodiscalZone: {
      academic: 'Zone bilaminaire',
      patient: 'Ligament postérieur',
    },
    masseter: {
      academic: 'Masséter',
      patient: 'Muscle de la joue',
    },
    temporalis: {
      academic: 'Temporal',
      patient: 'Muscle de la tempe',
    },
    lateralPterygoid: {
      academic: 'Ptérygoïdien lat.',
      patient: 'Muscle d’avancée',
    },
    lowerIncisor: {
      academic: 'Incisive inférieure',
      patient: 'Dent avant basse',
    },
  },
  camera: {
    title: {
      academic: 'Suivi Webcam en direct',
      patient: 'Miroir Caméra en direct',
    },
    privacyBadge: {
      academic: '100 % Local',
      patient: '100 % Local',
    },
    enable: {
      academic: 'Activer caméra',
      patient: 'Activer caméra',
    },
    stop: {
      academic: 'Arrêter caméra',
      patient: 'Arrêter caméra',
    },
    calibrate: {
      academic: 'Calibrer fermé',
      patient: 'Calibrer fermé',
    },
    calibrated: {
      academic: 'Calibré',
      patient: 'Calibré',
    },
    loading: {
      academic: 'Chargement du suivi facial local…',
      patient: 'Démarrage du suivi local…',
    },
    errorPermission: {
      academic: 'Accès caméra refusé. Autorisez la webcam ou utilisez les curseurs.',
      patient: 'Autorisation refusée. Activez la caméra dans le navigateur ou glissez la mâchoire.',
    },
    errorNoCamera: {
      academic: 'Aucune webcam détectée. Utilisez la poignée ou les curseurs.',
      patient: 'Aucune caméra détectée sur cet appareil.',
    },
    errorLoad: {
      academic: 'Impossible de charger MediaPipe localement (hors-ligne ou CDN bloqué).',
      patient: 'Chargement du suivi impossible hors-ligne. Les curseurs restent actifs.',
    },
    errorGeneric: {
      academic: 'Impossible de démarrer le suivi caméra.',
      patient: 'Échec du démarrage de la caméra.',
    },
    apertureLabel: {
      academic: 'Ouverture',
      patient: 'Ouverture',
    },
  },
  pearl: {
    academic:
      'L’ouverture physiologique débute par une rotation pure (0–12°) dans l’étage inférieur avant que la translation le long de l’éminence articulaire ne prédomine.',
    patient:
      'L’ouverture de la bouche commence comme une simple charnière, puis l’articulation glisse doucement vers l’avant sur son coussinet.',
  },
  pearls: {
    locked: {
      academic:
        'Blocage fermé (DDiR) : le disque déplacé et plicaturé bloque la translation condylienne à 3,0 mm et limite la rotation à 16°, maintenant > 85 % de rotation pure (< 29 mm).',
      patient:
        'Articulation bloquée : le coussinet coincé à l’avant empêche la mâchoire de glisser sur sa pente, limitant fortement l’ouverture.',
    },
    clickZone: {
      academic:
        'Zone de claquement (20–23 mm) : le condyle franchit la bande postérieure épaissie du disque luxé, produisant un claquement lors de la recapture discale.',
      patient:
        'Point de claquement (20–23 mm) : en glissant vers l’avant, la tête de la mâchoire repasse sur son coussinet en produisant un clic.',
    },
    recaptured: {
      academic:
        'Disque recapturé (> 23 mm) : une fois le condyle recentré sous la zone intermédiaire biconcave, la translation complète sur l’éminence est restaurée.',
      patient:
        'Coussinet remis en place : la tête articulaire est revenue sous le coussinet, permettant une ouverture complète et fluide.',
    },
    ddwrPreClick: {
      academic:
        'Déplacement discal réductible (DDR) : sous 20 mm d’ouverture, le disque reste à −38° en avant du condyle ; ouvrez au-delà de 20 mm pour observer la recapture.',
      patient:
        'Avant le claquement : le coussinet se trouve trop en avant au repos. Ouvrez au-delà de 20 mm pour le voir se replacer.',
    },
    pureHinge: {
      academic:
        'Phase 1 Rotation pure (0–12°) : le mouvement s’effectue uniquement dans le compartiment inférieur autour de l’axe charnière, avec 0 mm de translation.',
      patient:
        'Phase charnière : sur les premiers 12°, la mâchoire pivote comme une charnière sans encore glisser vers l’avant.',
    },
    translation: {
      academic:
        'Phase 2 Translation couplée (> 12°) : le ptérygoïdien latéral attire le complexe condyle–disque en avant et en bas le long de l’éminence articulaire sigmoïde.',
      patient:
        'Phase de glissement : au-delà de 12°, le muscle d’avancée tire l’articulation le long de la pente osseuse pour ouvrir grand.',
    },
    protrusion: {
      academic:
        'Propulsion antérieure : les condyles glissent vers l’avant le long de l’éminence avec une rotation minime, traçant le bord supérieur de Posselt.',
      patient:
        'Avancée du menton : avancer la mâchoire fait glisser le condyle sur sa pente tout en gardant les dents presque fermées.',
    },
    uncoupled: {
      academic:
        'Mode translation manuelle : le glissement condylien est découplé de la rotation pour observer isolément l’effet du trajet sur l’éminence.',
      patient:
        'Mode glissement manuel : vous pouvez ajuster le glissement séparément de l’ouverture buccale.',
    },
  },
  patientSummary: {
    healthy:
      'Le petit coussinet de votre articulation reste bien centré entre les os quand vous ouvrez la bouche. La mâchoire pivote d’abord comme une charnière, puis glisse doucement vers l’avant pour ouvrir grand.',
    ddwr:
      'Au repos, le coussinet se trouve légèrement en avant de la tête articulaire. En ouvrant au-delà de 20 mm, la mâchoire avance et retrouve naturellement son coussinet.',
    clickZone:
      'À ce niveau d’ouverture (20–23 mm), la tête de la mâchoire repasse sur son coussinet, ce qui explique ce petit claquement. Une fois replacé, le mouvement reprend librement.',
    recaptured:
      'Votre coussinet s’est replacé au-dessus de la tête articulaire. À partir d’ici, la mâchoire peut glisser vers l’avant de façon fluide jusqu’à l’ouverture complète.',
    closedLock:
      'Le coussinet reste actuellement bloqué devant la tête de la mâchoire et freine son glissement vers l’avant. Comme seule la rotation charnière reste libre, l’ouverture est temporairement limitée.',
  },
  formulas: {
    openingLabel: 'Ouverture inter-incisive',
    translationLabel: 'Translation condylienne bi-phasique',
    hingeShareLabel: 'Part Rotation / Glissement',
    phase1Note: 'Phase 1 charnière',
    manualNote: 'Manuel',
  },
  viewer3d: {
    simulatedNotice: {
      academic: 'Simulation cinématique 3D · Rotation-translation & disque ATM',
      patient: 'Simulation 3D de la mâchoire · Coussinet & glissement',
    },
    maxillaLayer: {
      academic: 'Maxillaire & base crânienne',
      patient: 'Mâchoire supérieure',
    },
    mandibleLayer: {
      academic: 'Mandibule articulée',
      patient: 'Mâchoire inférieure',
    },
    discLayer: {
      academic: 'Disques articulaires (procéduraux)',
      patient: 'Coussinets articulaires',
    },
    pathLayer: {
      academic: 'Trajet condylien & éminence',
      patient: 'Trajectoire de glissement',
    },
    labels: {
      condyle: {
        academic: 'Condyle',
        patient: 'Tête articulaire',
      },
      disc: {
        academic: 'Disque',
        patient: 'Coussinet',
      },
      eminence: {
        academic: 'Éminence',
        patient: 'Pente osseuse',
      },
    },
  },
} satisfies JawI18n;
