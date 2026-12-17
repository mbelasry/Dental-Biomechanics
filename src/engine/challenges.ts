import type { ChallengeDefinition } from './types';

export const CHALLENGES: ChallengeDefinition[] = [
  /* ======================== BRACKET LIVE (3) ======================== */
  {
    id: 'bracket_bodily_60',
    module: 'bracket',
    title: {
      en: {
        academic: 'Bodily Translation at 60% Bone',
        patient: 'Parallel Move with Reduced Bone',
      },
      fr: {
        academic: 'Translation pure à 60 % d’os',
        patient: 'Glissement parallèle (os réduit)',
      },
    },
    prompt: {
      en: {
        academic:
          'With alveolar bone support reduced to 60%, adjust Power-Arm Height (d_arm) and/or Counter-Moment (M_c) to achieve Bodily Translation.',
        patient:
          'With jawbone support at 60%, adjust the Lever Hook height or Twist Control so the entire tooth glides sideways without tilting.',
      },
      fr: {
        academic:
          'Avec un soutien osseux réduit à 60 %, ajustez le bras de levier (d_arm) et/ou le contre-moment (M_c) pour obtenir une translation pure.',
        patient:
          'Avec un soutien osseux à 60 %, ajustez le crochet ou le contrôle du couple pour faire glisser toute la dent parallèlement sans qu’elle bascule.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Because bone loss shifted C_res apically, a higher effective M/F ratio (~13.2 mm) was needed to cancel the tipping moment and align C_rot at infinity.',
        patient:
          'With less jawbone, the balance point sits lower on the root, so extra leverage was needed to keep the whole tooth gliding straight.',
      },
      fr: {
        academic:
          'La perte osseuse ayant déplacé le C_res apicalement, un rapport M/F plus élevé (~13,2 mm) était nécessaire pour annuler le moment et envoyer C_rot à l’infini.',
        patient:
          'Avec moins d’os, le point d’équilibre descend sur la racine : un levier plus fort était nécessaire pour faire glisser la dent bien droite.',
      },
    },
    startingInput: {
      boneHeightPct: 60,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      forceCN: 100,
      angleDeg: 0,
      perioState: 'perio',
    },
    evaluate: ({ input, output }, _jaw, _occlusion) =>
      input.boneHeightPct <= 60 && output.movementType === 'bodily_translation',
  },
  {
    id: 'bracket_root_torque',
    module: 'bracket',
    title: {
      en: {
        academic: 'Safe Palatal Root Torque',
        patient: 'Upright the Root Safely',
      },
      fr: {
        academic: 'Torque radiculaire sans hyalinisation',
        patient: 'Redresser la racine en douceur',
      },
    },
    prompt: {
      en: {
        academic:
          'Achieve Root Torque (ρ > 1.15) while keeping Peak PDL Stress out of the Hyalinization zone.',
        patient:
          'Move the hidden root into alignment while keeping ligament pressure below the "Too Strong" warning level.',
      },
      fr: {
        academic:
          'Obtenez un Torque radiculaire (ρ > 1,15) tout en maintenant la contrainte maximale du LAD hors de la zone d’hyalinisation.',
        patient:
          'Redressez la racine cachée tout en gardant la pression ligamentaire sous le seuil « Excessive ».',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Pairing a light force (F) with a strong counter-moment shifts C_rot coronally while keeping peak apical PDL compression below 140 cN/cm².',
        patient:
          'Combining a gentle push with strong twist control moves the root smoothly without squeezing the ligament too hard.',
      },
      fr: {
        academic:
          'Associer une force légère à un contre-moment suffisant déplace le C_rot coronairement tout en gardant la pression apicale sous 140 cN/cm².',
        patient:
          'Une poussée douce associée à un bon contrôle du couple déplace la racine sans écraser le ligament.',
      },
    },
    startingInput: {
      boneHeightPct: 100,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      forceCN: 100,
      angleDeg: 0,
      perioState: 'healthy',
    },
    evaluate: ({ output }, _jaw, _occlusion) =>
      output.movementType === 'root_torque' && output.stressZone !== 'hyalinization',
  },
  {
    id: 'bracket_safe_perio',
    module: 'bracket',
    title: {
      en: {
        academic: 'Optimal PDL Stress at 50% Bone',
        patient: 'Safe Pressure with 50% Bone',
      },
      fr: {
        academic: 'Contrainte LAD optimale à 50 % d’os',
        patient: 'Pression idéale avec 50 % d’os',
      },
    },
    prompt: {
      en: {
        academic:
          'In Perio Compromised mode (≤ 50% bone height), tune Force and leverage to bring Peak PDL Stress into the Optimal zone (15–80 cN/cm²).',
        patient:
          'With 50% jawbone support, lighten the push and balance the leverage until Ligament Pressure enters the Ideal green zone.',
      },
      fr: {
        academic:
          'En parodonte réduit (≤ 50 % d’os), ajustez la force et le bras de levier pour ramener la contrainte LAD dans la zone Optimale (15–80 cN/cm²).',
        patient:
          'Avec seulement 50 % d’os, allégez la poussée et équilibrez le levier jusqu’à atteindre la zone de pression Idéale.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Because reduced bone shrinks PDL surface area and lengthens the moment arm, light forces paired with moment control are essential for capillary preservation.',
        patient:
          'With half the bone support, a lighter push and balanced leverage protect blood flow around the root.',
      },
      fr: {
        academic:
          'La surface du LAD étant réduite et le bras de levier allongé, des forces légères couplées à un contrôle du moment préservent la vascularisation.',
        patient:
          'Avec moins d’os, une force douce et équilibrée protège la circulation autour de la racine.',
      },
    },
    startingInput: {
      boneHeightPct: 50,
      forceCN: 180,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      angleDeg: 0,
      perioState: 'perio',
    },
    evaluate: ({ input, output }, _jaw, _occlusion) =>
      input.perioState === 'perio' &&
      input.boneHeightPct <= 50 &&
      output.stressZone === 'optimal',
  },

  /* ======================== JAW LIVE (3) ======================== */
  {
    id: 'jaw_hinge_boundary',
    module: 'jaw',
    title: {
      en: {
        academic: 'Hinge-to-Translation Threshold',
        patient: 'Find Where Sliding Begins',
      },
      fr: {
        academic: 'Seuil rotation / translation',
        patient: 'Trouver le début du glissement',
      },
    },
    prompt: {
      en: {
        academic:
          'With a Healthy Disc, open the mandible to the exact boundary (~12°) where pure hinge rotation ends and condylar translation begins.',
        patient:
          'In a Healthy Joint, open the mouth to the exact angle (~12°) where the hinge turn finishes and forward sliding is about to start.',
      },
      fr: {
        academic:
          'Avec un disque sain, ouvrez la mandibule à la limite exacte (~12°) où la rotation pure cède la place à la translation condylienne.',
        patient:
          'Dans une articulation saine, ouvrez la mâchoire à l’angle exact (~12°) où la charnière se termine juste avant le glissement.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Up to 12° (~20 mm interincisal), rotation occurs purely in the lower compartment around the terminal hinge axis with zero eminence translation.',
        patient:
          'Up to 12°, the jaw turns purely like a door hinge before the joint ball begins sliding forward down the slope.',
      },
      fr: {
        academic:
          'Jusqu’à 12° (~20 mm d’ouverture), la rotation reste pure dans le compartiment inférieur autour de l’axe charnière, sans translation.',
        patient:
          'Jusqu’à 12°, la mâchoire pivote comme une charnière avant de glisser vers l’avant sur sa pente.',
      },
    },
    startingInput: {
      rotationDeg: 0,
      discState: 'healthy',
      coupleTranslation: true,
      protrusionMm: 0,
    },
    evaluate: (_bracket, { input, output }, _occlusion) =>
      input.discState === 'healthy' &&
      output.effectiveRotationDeg >= 11.5 &&
      output.effectiveRotationDeg <= 12.5 &&
      output.effectiveTranslationMm <= 0.25,
  },
  {
    id: 'jaw_ddwr_recapture',
    module: 'jaw',
    title: {
      en: {
        academic: 'Recapture the Displaced Disc',
        patient: 'Open Past the Joint Click',
      },
      fr: {
        academic: 'Recapturer le disque luxé',
        patient: 'Passer le claquement articulaire',
      },
    },
    prompt: {
      en: {
        academic:
          'In Click (DDwR) mode, open the jaw past the 20–23 mm click zone until the condyle recaptures the articular disc.',
        patient:
          'In Clicking Joint mode, open wider past the clicking point until the joint cushion snaps back into place.',
      },
      fr: {
        academic:
          'En mode Claquement (DDR), ouvrez la mâchoire au-delà de la zone de claquement (20–23 mm) jusqu’à la recapture du disque.',
        patient:
          'En mode Articulation qui claque, ouvrez plus grand au-delà du clic pour remettre le coussinet en place.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Above 23 mm interincisal opening, the condylar head clears the thickened posterior band and seats beneath the intermediate zone.',
        patient:
          'Once opened past the click, the joint ball sits squarely under its cushion again and glides smoothly.',
      },
      fr: {
        academic:
          'Au-delà de 23 mm d’ouverture, le condyle franchit la bande postérieure et se recentre sous la zone intermédiaire du disque.',
        patient:
          'Une fois le clic passé, la tête articulaire retrouve son coussinet et glisse à nouveau librement.',
      },
    },
    startingInput: {
      rotationDeg: 5,
      discState: 'ddwr',
      coupleTranslation: true,
      protrusionMm: 0,
    },
    evaluate: (_bracket, { input, output }, _occlusion) =>
      input.discState === 'ddwr' && output.isDiscRecaptured === true,
  },
  {
    id: 'jaw_closed_lock_limit',
    module: 'jaw',
    title: {
      en: {
        academic: 'Observe Closed Lock Restriction',
        patient: 'Test the Locked Joint Limit',
      },
      fr: {
        academic: 'Limite du blocage fermé',
        patient: 'Tester la limite d’une mâchoire bloquée',
      },
    },
    prompt: {
      en: {
        academic:
          'Under Closed Lock (DDwoR), try opening the mandible to its maximum blocked limit (≥ 15.5° effective rotation).',
        patient:
          'In Locked Joint mode, pull the jaw open as far as the stuck cushion allows to observe the mechanical ceiling.',
      },
      fr: {
        academic:
          'En Blocage fermé (DDiR), ouvrez la mandibule jusqu’à son plafond mécanique maximal (rotation effective ≥ 15,5°).',
        patient:
          'En mode Articulation bloquée, ouvrez la mâchoire au maximum possible pour observer le blocage mécanique.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'An irreducible anteriorly folded disc mechanically caps condylar translation at 3.0 mm and limits opening to 16° (< 29 mm).',
        patient:
          'The stuck cushion acts as a physical doorstop, limiting forward slide and capping mouth opening below normal range.',
      },
      fr: {
        academic:
          'Le disque luxé non réductible bloque la translation condylienne à 3,0 mm et limite l’ouverture à 16° (< 29 mm).',
        patient:
          'Le coussinet coincé agit comme une cale physique, bloquant le glissement et limitant l’ouverture.',
      },
    },
    startingInput: {
      rotationDeg: 5,
      discState: 'closed_lock',
      coupleTranslation: true,
      protrusionMm: 0,
    },
    evaluate: (_bracket, { input, output }, _occlusion) =>
      input.discState === 'closed_lock' &&
      output.isLocked &&
      output.effectiveRotationDeg >= 15.5,
  },

  /* ======================== OCCLUSION LIVE (3) ======================== */
  {
    id: 'occ_bilateral_balance',
    module: 'occlusion',
    title: {
      en: {
        academic: 'Balance Hanau’s Quint at 40° CG',
        patient: 'Balance Full Dentures (40° Slope)',
      },
      fr: {
        academic: 'Équilibrer le Quint à 40° de CG',
        patient: 'Équilibrer une prothèse complète (40°)',
      },
    },
    prompt: {
      en: {
        academic:
          'In Bilateral Balanced Occlusion with CG ≥ 40° and Protrusion ≥ 75%, tune compensating factors (CH, OP, CS) until Posterior Clearance is within ±0.35 mm.',
        patient:
          'In Evenly Balanced mode with a steep 40° joint slope and ≥ 75% forward slide, adjust molar angles and arch curve until the bite stays balanced.',
      },
      fr: {
        academic:
          'En Occlusion équilibrée bilatérale avec CG ≥ 40° et Propulsion ≥ 75 %, ajustez les facteurs compensateurs (CH, OP, CS) pour garder l’écart dans ±0,35 mm.',
        patient:
          'En mode Équilibre global avec une pente articulaire à 40° et ≥ 75 % d’avancée, ajustez les molaires et la courbe pour stabiliser l’occlusion.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Steeper compensating cusp inclination, occlusal plane, and Curve of Spee offset the 40° condylar drop to keep posterior teeth in balanced contact.',
        patient:
          'Matching the molar angles and curve to the joint slope keeps front and back teeth gliding smoothly together.',
      },
      fr: {
        academic:
          'L’augmentation des facteurs compensateurs (CH, OP, CS) neutralise la descente condylienne à 40° et maintient un contact équilibré.',
        patient:
          'L’accord entre la forme des molaires et la pente articulaire permet aux dents de glisser ensemble sans basculer.',
      },
    },
    startingInput: {
      scheme: 'bilateral_balanced',
      condylarGuidanceDeg: 40,
      incisalGuidanceDeg: 20,
      cuspInclinationDeg: 10,
      occlusalPlaneDeg: 5,
      curveOfSpeeMm: 1,
      protrusionPct: 85,
    },
    evaluate: (_bracket, _jaw, { input, output }) =>
      input.scheme === 'bilateral_balanced' &&
      input.condylarGuidanceDeg >= 40 &&
      input.protrusionPct >= 75 &&
      output.balanceStatus === 'optimal' &&
      Math.abs(output.posteriorClearanceMm) <= 0.35,
  },
  {
    id: 'occ_canine_disclusion',
    module: 'occlusion',
    title: {
      en: {
        academic: 'Achieve Canine-Guided Disclusion',
        patient: 'Create Protective Back-Tooth Gap',
      },
      fr: {
        academic: 'Désocclusion en protection canine',
        patient: 'Créer l’espace protecteur molaire',
      },
    },
    prompt: {
      en: {
        academic:
          'In Canine-Guided mode at ≥ 80% protrusion, adjust guiding and compensating slopes to create at least +0.80 mm of posterior Christensen clearance.',
        patient:
          'In Front-Guided mode at ≥ 80% forward slide, adjust the slopes so the back teeth separate by at least 0.80 mm.',
      },
      fr: {
        academic:
          'En Protection canine à ≥ 80 % de propulsion, réglez les pentes de guidage et compensatrices pour obtenir au moins +0,80 mm de désocclusion postérieure.',
        patient:
          'En Guidage antérieur à ≥ 80 % d’avancée, ajustez les pentes pour séparer les molaires d’au moins 0,80 mm.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Steeper anterior/condylar guidance than posterior cusp inclination opens Christensen’s wedge cleanly, shielding molars from protrusive shear.',
        patient:
          'Because the front teeth guide steeper than the back molars tilt, a safe gap opens immediately to protect the molars.',
      },
      fr: {
        academic:
          'Des pentes condylienne et incisive plus fortes que les cuspides ouvrent franchement le coin de Christensen et protègent les molaires.',
        patient:
          'Comme les dents de devant guident plus fort que l’inclinaison des molaires, un espace protecteur s’ouvre nettement.',
      },
    },
    startingInput: {
      scheme: 'canine_guided',
      condylarGuidanceDeg: 25,
      incisalGuidanceDeg: 10,
      cuspInclinationDeg: 28,
      occlusalPlaneDeg: 10,
      curveOfSpeeMm: 2.5,
      protrusionPct: 85,
    },
    evaluate: (_bracket, _jaw, { input, output }) =>
      input.scheme === 'canine_guided' &&
      input.protrusionPct >= 80 &&
      output.balanceStatus === 'optimal' &&
      output.posteriorClearanceMm >= 0.8,
  },
  {
    id: 'occ_eliminate_interference',
    module: 'occlusion',
    title: {
      en: {
        academic: 'Eliminate Posterior Fulcrum Interference',
        patient: 'Stop the Back-Tooth Collision',
      },
      fr: {
        academic: 'Supprimer l’interférence postérieure',
        patient: 'Éliminer la collision molaire',
      },
    },
    prompt: {
      en: {
        academic:
          'With Protrusion ≥ 75%, resolve the severe molar collision so Has Interference is cleared and Anterior Fulcrum Lift drops to 0.00 mm.',
        patient:
          'With ≥ 75% forward slide, adjust the bite angles to stop the back molars from colliding and prying the front teeth apart.',
      },
      fr: {
        academic:
          'Avec une Propulsion ≥ 75 %, corrigez le conflit molaire afin de supprimer l’interférence et ramener la bascule de pivot à 0,00 mm.',
        patient:
          'Avec ≥ 75 % d’avancée, ajustez les angles pour stopper la collision des molaires et ramener l’élévation à 0,00 mm.',
      },
    },
    successFeedback: {
      en: {
        academic:
          'Flattening overly steep posterior cusps and Curve of Spee—or steepening incisal guidance—restores positive posterior clearance with zero fulcrum lift.',
        patient:
          'Softening the molar slope or increasing front tooth guidance removes the seesaw collision completely.',
      },
      fr: {
        academic:
          'Aplanir des cuspides ou une courbe de Spee excessives—ou augmenter la pente incisive—rétablit une désocclusion positive sans effet de pivot.',
        patient:
          'Adoucir les molaires ou renforcer le guidage antérieur élimine totalement l’effet de levier.',
      },
    },
    startingInput: {
      scheme: 'group_function',
      condylarGuidanceDeg: 22,
      incisalGuidanceDeg: 8,
      cuspInclinationDeg: 32,
      occlusalPlaneDeg: 12,
      curveOfSpeeMm: 3.5,
      protrusionPct: 85,
    },
    evaluate: (_bracket, _jaw, { input, output }) =>
      !output.hasInterference &&
      output.anteriorLiftFulcrumMm === 0 &&
      input.protrusionPct >= 75,
  },
];
