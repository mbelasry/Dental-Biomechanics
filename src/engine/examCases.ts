import type { DentitionMode } from '../anatomy/dentalNomenclature';
import type {
  BracketInput,
  BracketOutput,
  DualTerm,
  JawInput,
  JawOutput,
  Locale,
  ModuleId,
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionLateralOutput,
  OcclusionOutput,
  OcclusionPlaneView,
} from './types';

export const EXAM_STORAGE_KEY = 'dental.biomech.exam.v1';

export type ExamCaseLevel = 'student' | 'resident';

export interface ExamProgressState {
  completedCaseIds: string[];
  streak: number;
  bestStreak: number;
  score: number;
}

export interface ExamEvaluationContext {
  bracket: {
    input: BracketInput;
    output: BracketOutput;
    toothFdi: string;
  };
  jaw: {
    input: JawInput;
    output: JawOutput;
  };
  occlusion: {
    plane: OcclusionPlaneView;
    input: OcclusionInput;
    output: OcclusionOutput;
    lateralInput: OcclusionLateralInput;
    lateralOutput: OcclusionLateralOutput;
  };
  atlas: {
    selectedToothFdi: string;
    dentitionMode: DentitionMode;
  };
}

interface ExamCaseBase {
  id: string;
  module: ModuleId;
  level: ExamCaseLevel;
  points: number;
  recommendedTimeSec: number;
  title: Record<Locale, DualTerm>;
  vignette: Record<Locale, DualTerm>;
  hint: Record<Locale, DualTerm>;
  explanation: Record<Locale, DualTerm>;
  evaluate: (ctx: ExamEvaluationContext) => boolean;
}

export type ExamCaseDefinition =
  | (ExamCaseBase & {
      module: 'bracket';
      startingInput: Partial<BracketInput>;
      startingToothFdi?: string;
    })
  | (ExamCaseBase & {
      module: 'jaw';
      startingInput: Partial<JawInput>;
    })
  | (ExamCaseBase & {
      module: 'occlusion';
      startingPlane: OcclusionPlaneView;
      startingInput?: Partial<OcclusionInput>;
      startingLateralInput?: Partial<OcclusionLateralInput>;
    })
  | (ExamCaseBase & {
      module: 'atlas';
      startingDentition: DentitionMode;
      startingToothFdi: string;
    });

export const EXAM_CASES: ExamCaseDefinition[] = [
  /* ============================================================================
   * MODULE 1: BRACKET LIVE (6 CASES: 3 STUDENT, 3 RESIDENT)
   * ============================================================================ */
  {
    id: 'exam_bracket_pure_translation_11',
    module: 'bracket',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Bodily Retraction of Central Incisor (11)',
        patient: 'Slide a Front Tooth Straight Back',
      },
      fr: {
        academic: 'Translation pure sur incisive centrale (11)',
        patient: 'Reculer une dent de devant bien droite',
      },
    },
    vignette: {
      en: {
        academic:
          'A 100 cN horizontal bracket retraction force on tooth 11 (100% bone) currently produces uncontrolled tipping. Tune Force, Power-Arm Height, and/or Counter-Moment to achieve Bodily Translation inside the Optimal PDL stress zone (15–80 cN/cm²).',
        patient:
          'A 100 cN sideways pull currently tilts the front tooth. Adjust the Push Force, Lever Hook, or Twist Control so the whole tooth glides straight back with safe green ligament pressure.',
      },
      fr: {
        academic:
          'Une force horizontale de 100 cN sur la 11 (100 % d’os) provoque une version incontrôlée. Ajustez la Force, le Bras de levier et/ou le Contre-moment pour obtenir une Translation pure dans la zone Optimale du LAD (15–80 cN/cm²).',
        patient:
          'La poussée actuelle fait basculer la dent de devant. Ajustez la force, le crochet ou le contrôle du couple pour la faire glisser droite avec une pression verte idéale.',
      },
    },
    hint: {
      en: {
        academic:
          'Set M_eff/F near 10.4 mm (e.g. d_arm = 10 mm or M_c ≈ 780 cN·mm) and reduce Force below ~95 cN so stress stays ≤ 80 cN/cm².',
        patient:
          'Lighten the push force slightly below 90 cN and add leverage or twist control until the movement reads Bodily Translation.',
      },
      fr: {
        academic:
          'Visez M_eff/F ≈ 10,4 mm (ex. d_arm = 10 mm ou M_c ≈ 780 cN·mm) et réduisez la force sous ~95 cN pour rester ≤ 80 cN/cm².',
        patient:
          'Allégez légèrement la force sous 90 cN et augmentez le levier ou le couple jusqu’à obtenir une Translation pure.',
      },
    },
    explanation: {
      en: {
        academic:
          'On tooth 11 (100% bone), C_res lies 10.37 mm apical to the bracket slot. Matching M/F ≈ 10.4 mm cancels the tipping moment, while keeping F ≤ 90 cN keeps uniform PDL compression inside 15–80 cN/cm².',
        patient:
          'Balancing the twist against the lever distance moves crown and root together, while a gentle force protects blood vessels in the ligament.',
      },
      fr: {
        academic:
          'Sur la 11 à 100 % d’os, C_res se situe à 10,37 mm du bracket. Un rapport M/F ≈ 10,4 mm annule le moment de bascule, et F ≤ 90 cN maintient la contrainte dans 15–80 cN/cm².',
        patient:
          'L’équilibre entre le couple et le bras de levier déplace couronne et racine ensemble, tout en préservant le ligament.',
      },
    },
    startingToothFdi: '11',
    startingInput: {
      applianceMode: 'bracket',
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.bracket.output.movementType === 'bodily_translation' &&
      ctx.bracket.output.stressZone === 'optimal',
  },
  {
    id: 'exam_bracket_controlled_tipping',
    module: 'bracket',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Controlled Tipping Around the Root Apex',
        patient: 'Tilt the Crown Without Moving the Root Tip',
      },
      fr: {
        academic: 'Version contrôlée autour de l’apex',
        patient: 'Incliner la couronne sans déplacer l’apex',
      },
    },
    vignette: {
      en: {
        academic:
          'A flared maxillary central incisor (11) needs crown retraction with minimal labial apex displacement. Keep Force around 70 cN and add Counter-Moment or Power-Arm leverage to produce Controlled Tipping with C_rot at or below 10.0 mm depth (without hyalinization).',
        patient:
          'Pull the top of this flared front tooth inward while keeping the deep root tip steady. Add enough Twist Control so the Pivot Point shifts down near the root tip without entering the red pressure zone.',
      },
      fr: {
        academic:
          'Une incisive centrale vestibulée (11) nécessite un recul coronaire sans déplacement vestibulaire de l’apex. Ajustez le Contre-moment ou le Bras de levier pour obtenir une Version contrôlée avec C_rot ≥ 10,0 mm (hors hyalinisation).',
        patient:
          'Rentrez la couronne de cette dent avancée tout en stabilisant le bout de la racine, en déplaçant le point de pivot vers l’apex sans pression excessive.',
      },
    },
    hint: {
      en: {
        academic:
          'Aim for ρ between 0.65 and 0.84 (M_c ≈ 520–600 cN·mm at 70 cN) so C_rot shifts apically past 10.0 mm without crossing into bodily translation.',
        patient:
          'Increase Twist Control gradually toward 550–600 cN·mm while watching the Pivot Point move toward the root tip.',
      },
      fr: {
        academic:
          'Visez ρ entre 0,65 et 0,84 (M_c ≈ 520–600 cN·mm pour 70 cN) afin de descendre C_rot au-delà de 10,0 mm sans passer en translation pure.',
        patient:
          'Augmentez doucement le contrôle du couple vers 550–600 cN·mm jusqu’à voir le pivot descendre près de l’apex.',
      },
    },
    explanation: {
      en: {
        academic:
          'In controlled tipping (0.35 ≤ ρ < 0.85), adding counter-moment reduces the net tipping moment about C_res, driving C_rot apically toward the root apex and preventing labial root kick-out.',
        patient:
          'Partial twist control shifts the tooth’s hinge point down to the root tip so only the visible crown swings inward.',
      },
      fr: {
        academic:
          'En version contrôlée (0,35 ≤ ρ < 0,85), le contre-moment réduit le moment net autour de C_res et repousse C_rot vers l’apex, évitant la bascule vestibulaire de la racine.',
        patient:
          'Un couple modéré déplace le pivot au bout de la racine pour incliner uniquement la couronne.',
      },
    },
    startingToothFdi: '11',
    startingInput: {
      applianceMode: 'bracket',
      forceCN: 70,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.bracket.output.movementType === 'controlled_tipping' &&
      ctx.bracket.output.cRotYMm !== null &&
      ctx.bracket.output.cRotYMm >= 10.0 &&
      ctx.bracket.output.stressZone !== 'hyalinization',
  },
  {
    id: 'exam_bracket_intrusive_component',
    module: 'bracket',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Intrusive Retraction Vector for Deep Bite',
        patient: 'Gently Lift & Pull Back a Deep-Bite Tooth',
      },
      fr: {
        academic: 'Vecteur d’ingression-rétraction (supraclusion)',
        patient: 'Remonter et reculer une dent en supraclusion',
      },
    },
    vignette: {
      en: {
        academic:
          'The current +25° bracket force is extrusive (Fy < 0), worsening a deep overbite. Redirect the Bracket force vector apically so vertical intrusion reaches at least +25 cN while keeping PDL stress in the Light or Optimal zone.',
        patient:
          'The current angle pulls the tooth downward. Aim the arrow upward into the gum so at least 25 cN lifts the tooth gently while keeping ligament pressure in the safe green/blue zone.',
      },
      fr: {
        academic:
          'L’angle actuel (+25°) est égressif (Fy < 0) et aggrave la supraclusion. Réorientez le vecteur du Bracket apicalement pour obtenir une composante d’ingression Fy ≥ +25 cN tout en restant en contrainte Légère ou Optimale.',
        patient:
          'L’angle actuel tire la dent vers le bas. Orientez la flèche vers la gencive pour obtenir au moins 25 cN de remontée douce sans surpression.',
      },
    },
    hint: {
      en: {
        academic:
          'Drag the force vector handle upward (negative Angle between -25° and -45°) and keep Force moderate (55–80 cN).',
        patient:
          'Drag the amber arrow tip upward toward a negative angle (-30° to -40°) with a light-to-moderate push.',
      },
      fr: {
        academic:
          'Glissez la pointe du vecteur vers le haut (Angle négatif entre -25° et -45°) avec une force modérée (55–80 cN).',
        patient:
          'Tirez la pointe ambre de la flèche vers le haut (angle négatif -30° à -40°) avec une poussée modérée.',
      },
    },
    explanation: {
      en: {
        academic:
          'Because Fy_apical = -F·sin(θ), negative (apical) inclination angles generate upward intrusive components, whereas positive angles extrude the tooth.',
        patient:
          'Angling the pull upward splits the force into a backward pull and a gentle upward lift into the socket.',
      },
      fr: {
        academic:
          'Comme Fy_apical = -F·sin(θ), un angle négatif génère une composante verticale d’ingression le long du grand axe radiculaire.',
        patient:
          'Orienter la traction vers le haut combine un recul et une remontée douce de la dent.',
      },
    },
    startingToothFdi: '11',
    startingInput: {
      applianceMode: 'bracket',
      forceCN: 80,
      angleDeg: 25,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.bracket.input.applianceMode === 'bracket' &&
      ctx.bracket.output.fyApicalCN >= 25 &&
      (ctx.bracket.output.stressZone === 'optimal' || ctx.bracket.output.stressZone === 'light'),
  },
  {
    id: 'exam_bracket_tad_line_of_action',
    module: 'bracket',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'TAD Line-of-Action Through C_res (Zero Couple)',
        patient: 'Mini-Implant Straight Slide Without Twist',
      },
      fr: {
        academic: 'Ligne d’action TAD passant par C_res (M_c = 0)',
        patient: 'Glissement pur sur mini-vis sans couple',
      },
    },
    vignette: {
      en: {
        academic:
          'Using a palatal TAD (applianceMode = TAD) with ZERO bracket counter-moment (M_c = 0), align the Power-Arm Hook and cortical TAD anchor so the line of action passes through C_res—achieving Bodily Translation AND ≥ 30 cN of apical intrusion simultaneously.',
        patient:
          'With Twist Control kept at 0, move the Lever Hook and mini-implant anchor pin until the dashed pull line passes straight through the tooth’s balance point while lifting it upward (≥ 30 cN).',
      },
      fr: {
        academic:
          'Avec une mini-vis palatine (mode TAD) et un contre-moment NUL (M_c = 0), alignez le bras de levier et l’ancrage TAD pour que la ligne d’action traverse C_res : obtenez une Translation pure ET une ingression Fy ≥ 30 cN.',
        patient:
          'En gardant le couple à 0, ajustez le crochet et la mini-vis pour que la ligne de traction traverse le point d’équilibre tout en remontant la dent (≥ 30 cN).',
      },
    },
    hint: {
      en: {
        academic:
          'Extend the power arm to ~7–8 mm and drag the TAD anchor apically toward Y ≈ 9.5–10.5 mm (X ≈ 6.4 mm) so the segment crosses C_res.',
        patient:
          'Lengthen the lever hook toward 8 mm and slide the mini-implant pin higher up in the bone (~10 mm depth).',
      },
      fr: {
        academic:
          'Allongez le bras de levier vers 7–8 mm et remontez la mini-vis apicalement vers Y ≈ 9,5–10,5 mm (X ≈ 6,4 mm) pour croiser C_res.',
        patient:
          'Allongez le crochet vers 8 mm et déplacez la mini-vis plus haut dans l’os (~10 mm).',
      },
    },
    explanation: {
      en: {
        academic:
          'When a TAD force vector passes directly through C_res (M_tad ≈ 0), no supplemental bracket wire couple is needed to achieve friction-free bodily intrusion-retraction.',
        patient:
          'Aiming the mini-implant pull straight through the balance point eliminates unwanted tipping without needing wire twists.',
      },
      fr: {
        academic:
          'Lorsque la ligne d’action d’une TAD passe exactement par C_res (M_tad ≈ 0), le mouvement combine translation pure et ingression sans aucun couple au bracket.',
        patient:
          'En visant directement le centre d’équilibre, la mini-vis déplace la dent sans bascule parasite.',
      },
    },
    startingToothFdi: '11',
    startingInput: {
      applianceMode: 'tad',
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 100,
      perioState: 'healthy',
      tadXMm: 6.4,
      tadYMm: 3.0,
    },
    evaluate: (ctx) =>
      ctx.bracket.output.applianceMode === 'tad' &&
      ctx.bracket.input.counterMomentCNmm === 0 &&
      ctx.bracket.output.movementType === 'bodily_translation' &&
      ctx.bracket.output.fyApicalCN >= 30,
  },
  {
    id: 'exam_bracket_aligner_attachment',
    module: 'bracket',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Aligner Couple Recovery via Composite Attachment',
        patient: 'Enable Aligner Grip Bump for Parallel Glide',
      },
      fr: {
        academic: 'Efficacité du taquet en aligneurs transparents',
        patient: 'Activer le taquet d’aligneur pour un recul droit',
      },
    },
    vignette: {
      en: {
        academic:
          'In Clear Aligner mode without an attachment (55% couple transfer), 1100 cN·mm fails to translate tooth 11. Enable the composite Attachment (85% transfer) and tune Force / Counter-Moment (keeping Power-Arm ≤ 1 mm) to achieve Bodily Translation in Optimal PDL stress.',
        patient:
          'Without a grip bump, the clear aligner slips and tilts the tooth. Turn ON the Composite Attachment and fine-tune Force and Twist Control (Lever Hook ≤ 1 mm) for Bodily Translation in green pressure.',
      },
      fr: {
        academic:
          'En mode Aligneur sans taquet (rendement de couple 55 %), 1100 cN·mm ne suffisent pas à translater la 11. Activez le Taquet composite (85 %) et ajustez Force / Contre-moment (d_arm ≤ 1 mm) pour une Translation pure en zone Optimale.',
        patient:
          'Sans taquet, la gouttière glisse et fait basculer la dent. Activez le taquet et ajustez la force et le couple (crochet ≤ 1 mm) pour glisser droit dans la zone verte.',
      },
    },
    hint: {
      en: {
        academic:
          'Enable Composite Attachment (0.85 efficiency), reduce Force to ~75–85 cN, and adjust M_c around 900–1050 cN·mm.',
        patient:
          'Switch on Composite Attachment, lower Push Force near 80 cN, and tune Twist Control until Bodily Translation lights up.',
      },
      fr: {
        academic:
          'Activez le Taquet composite (efficacité 0,85), baissez la force vers 75–85 cN et réglez M_c autour de 900–1050 cN·mm.',
        patient:
          'Activez le taquet, baissez la force vers 80 cN et ajustez le couple jusqu’à la Translation pure.',
      },
    },
    explanation: {
      en: {
        academic:
          'Thermoplastic aligners lose substantial rotational moment without facial attachments (55% vs. 85% effective couple transfer), making composite attachments essential for root control during retraction.',
        patient:
          'A small tooth-colored bump gives the clear tray mechanical grip so it can control root angle instead of just tipping the crown.',
      },
      fr: {
        academic:
          'Sans taquet vestibulaire, la gouttière perd une grande part du moment de redressement (55 % vs 85 % de transfert), rendant le taquet indispensable au contrôle radiculaire.',
        patient:
          'Le taquet donne à la gouttière un point d’appui solide pour contrôler la racine.',
      },
    },
    startingToothFdi: '11',
    startingInput: {
      applianceMode: 'aligner',
      attachmentEnabled: false,
      forceCN: 100,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 1100,
      boneHeightPct: 100,
      perioState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.bracket.output.applianceMode === 'aligner' &&
      ctx.bracket.input.attachmentEnabled === true &&
      ctx.bracket.input.powerArmMm <= 1 &&
      ctx.bracket.output.movementType === 'bodily_translation' &&
      ctx.bracket.output.stressZone === 'optimal',
  },
  {
    id: 'exam_bracket_perio_50_bodily',
    module: 'bracket',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Periodontal Compromised Translation (50% Bone)',
        patient: 'Safe Parallel Move with Half Bone Support',
      },
      fr: {
        academic: 'Translation sur parodonte réduit (50 % d’os)',
        patient: 'Déplacement parallèle avec moitié d’os',
      },
    },
    vignette: {
      en: {
        academic:
          'In Perio Compromised mode (50% bone height), 160 cN creates severe hyalinization and uncontrolled tipping because PDL surface area is halved and C_res shifted apically. Achieve Bodily Translation inside the Optimal PDL stress zone (15–80 cN/cm²) at ≤ 50% bone.',
        patient:
          'With only half the jawbone remaining, heavy pressure chokes the ligament. Dramatically lighten the Push Force and raise leverage/twist until you reach Bodily Translation in the green Optimal zone.',
      },
      fr: {
        academic:
          'À 50 % d’os en mode Parodonte réduit, 160 cN provoquent une hyalinisation sévère et une version incontrôlée. Obtenez une Translation pure en zone de contrainte Optimale (15–80 cN/cm²) tout en gardant ≤ 50 % d’os.',
        patient:
          'Avec moitié moins d’os, une poussée forte écrase le ligament. Allégez nettement la force et augmentez le levier/couple pour obtenir une Translation pure en zone verte.',
      },
    },
    hint: {
      en: {
        academic:
          'Lower Force to ~30–40 cN (PDL area is ~0.52 cm²) and supply M/F ≈ 13.9 mm using Power-Arm + Counter-Moment.',
        patient:
          'Drop Push Force to around 30–40 cN and combine Lever Hook + Twist Control to balance the lower jawbone fulcrum.',
      },
      fr: {
        academic:
          'Réduisez la force vers 30–40 cN (surface LAD ≈ 0,52 cm²) et fournissez M/F ≈ 13,9 mm via Bras de levier + Contre-moment.',
        patient:
          'Baissez la force vers 30–40 cN et associez crochet + couple pour compenser la perte osseuse.',
      },
    },
    explanation: {
      en: {
        academic:
          'Alveolar bone loss simultaneously reduces PDL area (requiring lighter forces ~30–40 cN) and shifts C_res apically, raising the M/F ratio required for bodily translation to ~13.9 mm.',
        patient:
          'Less bone means a smaller cushion and a deeper balance point—requiring a much gentler push paired with stronger leverage.',
      },
      fr: {
        academic:
          'La résorption osseuse réduit la surface du LAD (imposant des forces très légères ~30–40 cN) et déplace C_res apicalement, portant le rapport M/F nécessaire à ~13,9 mm.',
        patient:
          'Moins d’os signifie moins de surface portante et un centre d’équilibre plus profond : force très douce et levier renforcé.',
      },
    },
    startingToothFdi: '11',
    startingInput: {
      applianceMode: 'bracket',
      forceCN: 160,
      angleDeg: 0,
      powerArmMm: 0,
      counterMomentCNmm: 0,
      boneHeightPct: 50,
      perioState: 'perio',
    },
    evaluate: (ctx) =>
      ctx.bracket.input.perioState === 'perio' &&
      ctx.bracket.input.boneHeightPct <= 50 &&
      ctx.bracket.output.movementType === 'bodily_translation' &&
      ctx.bracket.output.stressZone === 'optimal',
  },

  /* ============================================================================
   * MODULE 2: JAW LIVE (6 CASES: 3 STUDENT, 3 RESIDENT)
   * ============================================================================ */
  {
    id: 'exam_jaw_pure_hinge_18mm',
    module: 'jaw',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Pure Terminal Hinge Envelope (16–20.5 mm)',
        patient: 'Open Using Only the Hinge Turn',
      },
      fr: {
        academic: 'Enveloppe de rotation charnière pure (16–20,5 mm)',
        patient: 'Ouvrir uniquement par effet charnière',
      },
    },
    vignette: {
      en: {
        academic:
          'Starting from a wide 24° coupled opening, close the mandible into the terminal hinge range so Interincisal Opening lies between 16.0 and 20.5 mm while maintaining ≥ 99.9% pure Hinge rotation (zero condylar slide).',
        patient:
          'Starting from a wide open mouth, close slowly until the opening is 16–20.5 mm and the joint shows 100% Hinge Turn with zero forward sliding.',
      },
      fr: {
        academic:
          'Depuis une ouverture de 24°, refermez la mandibule dans la plage charnière pour obtenir une ouverture inter-incisive entre 16,0 et 20,5 mm avec ≥ 99,9 % de rotation pure (sans translation).',
        patient:
          'Depuis une grande ouverture, refermez jusqu’à 16–20,5 mm tout en gardant 100 % de rotation charnière sans glissement.',
      },
    },
    hint: {
      en: {
        academic:
          'Pure hinge rotation occurs up to 12°; set Rotation between 9.5° and 12.0° in coupled healthy mode.',
        patient:
          'Dial Mouth Opening Angle down to around 10°–12° so sliding drops to 0%.',
      },
      fr: {
        academic:
          'La rotation pure s’étend jusqu’à 12° ; réglez l’angle entre 9,5° et 12,0° en mode couplé sain.',
        patient:
          'Ramenez l’angle d’ouverture autour de 10°–12° pour annuler le glissement.',
      },
    },
    explanation: {
      en: {
        academic:
          'The lower TMJ compartment (condyle–disc) executes pure rotation up to ~12° (~20.4 mm interincisal) around the terminal hinge axis before translation engages.',
        patient:
          'During the first ~20 mm of opening, the jaw turns cleanly like a hinge before the joint ball begins sliding forward.',
      },
      fr: {
        academic:
          'Le compartiment inférieur (condyle-disque) réalise une rotation pure jusqu’à ~12° (~20,4 mm) avant que le compartiment supérieur n’engage la translation.',
        patient:
          'Sur les premiers ~20 mm d’ouverture, la mâchoire pivote comme une charnière avant de glisser.',
      },
    },
    startingInput: {
      rotationDeg: 24,
      coupleTranslation: true,
      protrusionMm: 0,
      discState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.jaw.input.discState === 'healthy' &&
      ctx.jaw.input.coupleTranslation === true &&
      ctx.jaw.output.hingePct >= 99.9 &&
      ctx.jaw.output.interincisalOpeningMm >= 16 &&
      ctx.jaw.output.interincisalOpeningMm <= 20.5,
  },
  {
    id: 'exam_jaw_protrusive_edge',
    module: 'jaw',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Pure Mandibular Protrusion (Edge-to-Edge)',
        patient: 'Slide the Lower Jaw Forward',
      },
      fr: {
        academic: 'Propulsion mandibulaire pure',
        patient: 'Avancer la mâchoire du bas',
      },
    },
    vignette: {
      en: {
        academic:
          'From rest (ICP), glide the mandible forward along the articular eminence with minimal rotation (≤ 5°) until condylar forward excursion reaches at least 4.5 mm (Phase = Protrusion).',
        patient:
          'Without opening wide, slide the lower jaw straight forward until the joint ball advances at least 4.5 mm down the slope.',
      },
      fr: {
        academic:
          'Depuis l’ICM, faites glisser la mandibule vers l’avant avec une rotation minimale (≤ 5°) jusqu’à une avancée condylienne d’au moins 4,5 mm (phase Propulsion).',
        patient:
          'Sans ouvrir grand la bouche, avancez la mâchoire inférieure d’au moins 4,5 mm le long de la pente articulaire.',
      },
    },
    hint: {
      en: {
        academic:
          'Increase Forward Jut (Protrusion) to ≥ 4.5 mm while keeping Opening Angle ≤ 5°.',
        patient:
          'Move the Forward Jut slider past 4.5 mm while keeping Mouth Opening near 0°.',
      },
      fr: {
        academic:
          'Augmentez la Propulsion à ≥ 4,5 mm en gardant l’angle d’ouverture ≤ 5°.',
        patient:
          'Poussez le curseur Avancée au-delà de 4,5 mm tout en gardant l’ouverture proche de 0°.',
      },
    },
    explanation: {
      en: {
        academic:
          'Contraction of the inferior lateral pterygoid muscles translates both condyle–disc assemblies forward and downward along the posterior slope of the articular eminence.',
        patient:
          'The jaw-sliding muscles pull the joint ball forward down its bony ramp, shifting the lower front teeth ahead of the upper teeth.',
      },
      fr: {
        academic:
          'La contraction des muscles ptérygoïdiens latéraux translate l’ensemble condyle-disque en avant et en bas le long du versant postérieur de l’éminence.',
        patient:
          'Les muscles propulseurs font glisser la tête articulaire vers l’avant sur sa rampe osseuse.',
      },
    },
    startingInput: {
      rotationDeg: 0,
      coupleTranslation: true,
      protrusionMm: 0,
      lateralPterygoidPct: 10,
      discState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.jaw.output.phaseLabel === 'protrusion' &&
      ctx.jaw.output.condylePosMm.x <= -4.5 &&
      ctx.jaw.output.effectiveRotationDeg <= 5,
  },
  {
    id: 'exam_jaw_ddwr_click_zone',
    module: 'jaw',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Pinpoint the DDwR Reciprocal Click Zone',
        patient: 'Find the Exact Joint Click Point',
      },
      fr: {
        academic: 'Localiser la zone du claquement (DDR)',
        patient: 'Trouver le point exact du clic articulaire',
      },
    },
    vignette: {
      en: {
        academic:
          'In Disc Displacement with Reduction (DDwR) mode, open the mandible slowly into the exact 20–23 mm interincisal Click Zone where the condyle snaps over the thickened posterior disc band.',
        patient:
          'With a Clicking Joint, open slowly until you hit the exact Click Zone (20–23 mm) where the cushion begins snapping back into place.',
      },
      fr: {
        academic:
          'En mode Déplacement discal réductible (DDR), ouvrez lentement la mandibule jusque dans la zone de claquement (20–23 mm) où le condyle franchit la bande postérieure.',
        patient:
          'En mode Articulation qui claque, ouvrez doucement jusqu’à atteindre la zone exacte du clic (20–23 mm).',
      },
    },
    hint: {
      en: {
        academic:
          'Set Opening Angle around 12°–13.5° so Interincisal Opening lands strictly between 20.0 and 23.0 mm.',
        patient:
          'Adjust Mouth Opening gently around 12°–13.5° until the Click Zone indicator lights up.',
      },
      fr: {
        academic:
          'Réglez l’angle d’ouverture autour de 12°–13,5° pour placer l’ouverture entre 20,0 et 23,0 mm.',
        patient:
          'Réglez doucement l’ouverture vers 12°–13,5° jusqu’à ce que le témoin de clic s’allume.',
      },
    },
    explanation: {
      en: {
        academic:
          'At 20–23 mm opening, early condylar translation drives the condylar head across the posterior band of the anteriorly displaced disc, producing the characteristic audible click.',
        patient:
          'Around 20–23 mm, the sliding joint ball bumps over the edge of its forward-slipped cushion, making the clicking sound.',
      },
      fr: {
        academic:
          'Entre 20 et 23 mm, le début de translation propulse le condyle par-dessus le bourrelet postérieur du disque luxé, produisant le bruit de claquement.',
        patient:
          'Vers 20–23 mm, la tête articulaire passe sur le bord du coussinet déplacé, provoquant le clic.',
      },
    },
    startingInput: {
      rotationDeg: 0,
      coupleTranslation: true,
      protrusionMm: 0,
      discState: 'ddwr',
    },
    evaluate: (ctx) =>
      ctx.jaw.input.discState === 'ddwr' && ctx.jaw.output.isClickZone === true,
  },
  {
    id: 'exam_jaw_functional_opening_40mm',
    module: 'jaw',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Physiological Maximum Functional Opening (40–50 mm)',
        patient: 'Reach Normal Full Mouth Opening',
      },
      fr: {
        academic: 'Ouverture fonctionnelle physiologique (40–50 mm)',
        patient: 'Atteindre l’ouverture normale complète',
      },
    },
    vignette: {
      en: {
        academic:
          'With a Healthy Disc and coupled kinematics, open the mandible to the normal adult functional envelope (40–50 mm interincisal opening) with at least 15% condylar slide contribution.',
        patient:
          'With a Healthy Joint, open the mouth to a normal full adult range (40–50 mm) where both hinge and forward slide work together (≥ 15% slide).',
      },
      fr: {
        academic:
          'Avec un disque sain et cinématique couplée, ouvrez la mandibule dans la norme adulte (40–50 mm d’ouverture inter-incisive) avec au moins 15 % de contribution en translation.',
        patient:
          'Avec une articulation saine, ouvrez la bouche dans la plage normale adulte (40–50 mm) avec au moins 15 % de glissement.',
      },
    },
    hint: {
      en: {
        academic:
          'Open the mandible to ~22°–25° in coupled mode (protrusion near 0) to reach 40–50 mm MIO.',
        patient:
          'Drag the chin handle or Mouth Opening slider to roughly 22°–25°.',
      },
      fr: {
        academic:
          'Ouvrez vers 22°–25° en mode couplé pour atteindre 40–50 mm d’ouverture inter-incisive.',
        patient:
          'Tirez le menton ou le curseur d’ouverture vers 22°–25°.',
      },
    },
    explanation: {
      en: {
        academic:
          'Normal unassisted adult opening (40–50 mm) combines ~22°–25° of lower-compartment rotation with ~6–8 mm of upper-compartment eminence translation.',
        patient:
          'A healthy wide opening relies on both hinge turning (~83%) and smooth forward gliding (~17%).',
      },
      fr: {
        academic:
          'Une ouverture physiologique adulte (40–50 mm) associe ~22°–25° de rotation inférieure et ~6–8 mm de translation supérieure sur l’éminence.',
        patient:
          'Une ouverture complète normale combine rotation charnière (~83 %) et glissement fluide (~17 %).',
      },
    },
    startingInput: {
      rotationDeg: 8,
      coupleTranslation: true,
      protrusionMm: 0,
      discState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.jaw.input.discState === 'healthy' &&
      ctx.jaw.input.coupleTranslation === true &&
      ctx.jaw.output.interincisalOpeningMm >= 40 &&
      ctx.jaw.output.interincisalOpeningMm <= 50 &&
      ctx.jaw.output.slidePct >= 15,
  },
  {
    id: 'exam_jaw_ddwr_protrusive_splint',
    module: 'jaw',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Anterior Repositioning Strategy for DDwR',
        patient: 'Stabilize a Clicking Joint by Advancing',
      },
      fr: {
        academic: 'Stratégie d’antépulsion discale en DDR',
        patient: 'Stabiliser le coussinet en avançant la mâchoire',
      },
    },
    vignette: {
      en: {
        academic:
          'In DDwR mode at 10° opening, the disc remains displaced. Simulate an anterior repositioning splint: add Protrusion (≥ 3.0 mm) while keeping rotation ≤ 15° until the condyle recaptures the disc (Is Disc Recaptured = true).',
        patient:
          'With a Clicking Joint at low opening, slide the lower jaw forward (≥ 3.0 mm) while keeping opening ≤ 15° until the cushion snaps safely back over the joint ball.',
      },
      fr: {
        academic:
          'En mode DDR à 10°, le disque reste luxé. Simulez une gouttière d’antépulsion : ajoutez ≥ 3,0 mm de Propulsion en gardant la rotation ≤ 15° jusqu’à obtenir la Recapture discale.',
        patient:
          'Avec un clic à faible ouverture, avancez la mâchoire (≥ 3,0 mm) tout en gardant l’ouverture ≤ 15° jusqu’à remettre le coussinet en place.',
      },
    },
    hint: {
      en: {
        academic:
          'Set Opening Angle around 13°–15° and increase Protrusion to ≥ 3.5 mm so total condyle translation pushes MIO above 23 mm.',
        patient:
          'Keep Opening Angle near 13°–14° and increase Forward Jut past 3.5 mm until the disc turns recaptured.',
      },
      fr: {
        academic:
          'Réglez l’ouverture vers 13°–15° et augmentez la Propulsion ≥ 3,5 mm pour porter l’ouverture totale au-delà de 23 mm.',
        patient:
          'Gardez l’ouverture vers 13°–14° et avancez la mâchoire au-delà de 3,5 mm jusqu’à la recapture.',
      },
    },
    explanation: {
      en: {
        academic:
          'Protrusive splints seat the condyle forward beneath the intermediate zone of an anteriorly displaced disc, maintaining condyle–disc harmony with minimal vertical opening.',
        patient:
          'Advancing the lower jaw keeps the joint ball resting under its cushion so clicking stops.',
      },
      fr: {
        academic:
          'Les orthèses d’antépulsion positionnent le condyle sous la zone intermédiaire du disque, maintenant la coaptation condylo-discale à faible ouverture.',
        patient:
          'Avancer la mâchoire maintient la tête articulaire sous son coussinet et supprime le claquement.',
      },
    },
    startingInput: {
      rotationDeg: 10,
      coupleTranslation: true,
      protrusionMm: 0,
      discState: 'ddwr',
    },
    evaluate: (ctx) =>
      ctx.jaw.input.discState === 'ddwr' &&
      ctx.jaw.input.protrusionMm >= 3 &&
      ctx.jaw.output.effectiveRotationDeg <= 15 &&
      ctx.jaw.output.isDiscRecaptured === true,
  },
  {
    id: 'exam_jaw_uncoupled_subluxation_test',
    module: 'jaw',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Uncoupled Translation to Articular Eminence Crest',
        patient: 'Isolate Forward Sliding to the Slope Peak',
      },
      fr: {
        academic: 'Translation isolée jusqu’au sommet de l’éminence',
        patient: 'Isoler le glissement jusqu’au sommet de la pente',
      },
    },
    vignette: {
      en: {
        academic:
          'Disable physiological hinge-translation coupling (Couple Translation = OFF) in a Healthy joint. Isolate pure translation (Rotation ≤ 4°) to move the condyle ≥ 12.0 mm forward to the eminence crest (Condyle Y ≥ 7.3 mm).',
        patient:
          'Turn OFF automatic hinge-slide linking, keep the mouth nearly closed (≤ 4°), and slide the joint ball forward at least 12 mm right onto the crest of the bone slope.',
      },
      fr: {
        academic:
          'Désactivez le couplage physiologique (Couplage = OFF) sur une ATM saine. Isolez la translation pure (Rotation ≤ 4°) pour amener le condyle à ≥ 12,0 mm sur la crête de l’éminence (Y ≥ 7,3 mm).',
        patient:
          'Désactivez le couplage automatique, gardez la bouche presque fermée (≤ 4°) et glissez la tête articulaire d’au moins 12 mm jusqu’au sommet de la pente.',
      },
    },
    hint: {
      en: {
        academic:
          'Toggle Couple Translation OFF, keep Opening Angle at 0°–4°, and slide Manual Translation between 12 and 15 mm.',
        patient:
          'Switch off Linked Sliding, leave Angle near 0°, and drag the Slide slider to 12–15 mm.',
      },
      fr: {
        academic:
          'Coupez le Couplage, laissez la Rotation entre 0° et 4° et montez la Translation manuelle entre 12 et 15 mm.',
        patient:
          'Désactivez le couplage, gardez l’angle vers 0° et poussez le glissement entre 12 et 15 mm.',
      },
    },
    explanation: {
      en: {
        academic:
          'At 13 mm forward translation, the condyle reaches the apex of the 7.5 mm sigmoid articular eminence—illustrating upper-compartment kinematics independent of lower-compartment hinge rotation.',
        patient:
          'Uncoupling the two compartments shows how far forward the joint ball can glide along the upper track even when the hinge stays closed.',
      },
      fr: {
        academic:
          'À 13 mm de translation, le condyle atteint le sommet des 7,5 mm de l’éminence articulaire, illustrant l’indépendance mécanique du compartiment supérieur.',
        patient:
          'Séparer les deux mouvements montre le glissement pur dans le compartiment supérieur même sans ouverture angulaire.',
      },
    },
    startingInput: {
      rotationDeg: 0,
      translationMm: 0,
      coupleTranslation: true,
      protrusionMm: 0,
      discState: 'healthy',
    },
    evaluate: (ctx) =>
      ctx.jaw.input.discState === 'healthy' &&
      ctx.jaw.input.coupleTranslation === false &&
      ctx.jaw.output.effectiveRotationDeg <= 4 &&
      ctx.jaw.output.effectiveTranslationMm >= 12 &&
      ctx.jaw.output.condylePosMm.y >= 7.3,
  },

  /* ============================================================================
   * MODULE 3: OCCLUSION LIVE (6 CASES: 3 STUDENT, 3 RESIDENT — SAGITTAL + FRONTAL)
   * ============================================================================ */
  {
    id: 'exam_occ_sagittal_christensen',
    module: 'occlusion',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Open Christensen’s Protrusive Wedge (Sagittal)',
        patient: 'Protect Back Teeth During Forward Slide',
      },
      fr: {
        academic: 'Ouvrir le coin de Christensen en propulsion (Sagittal)',
        patient: 'Protéger les molaires lors de l’avancée',
      },
    },
    vignette: {
      en: {
        academic:
          'In Sagittal view (Canine-Guided, Protrusion ≥ 75%), steep 30° molar cusps and a 3.0 mm Curve of Spee create posterior collision. Tune Incisal Guidance, Cusp Inclination, and Curve of Spee to achieve ≥ +0.90 mm posterior disclusion (Optimal).',
        patient:
          'In Side View (≥ 75% forward slide), steep back-tooth bumps are colliding. Strengthen Front Tooth Guidance or flatten the Back Tooth Slope until a protective gap ≥ 0.90 mm opens cleanly.',
      },
      fr: {
        academic:
          'En vue Sagittale (Protection canine, Propulsion ≥ 75 %), des cuspides à 30° et une courbe de Spee de 3,0 mm créent une interférence. Ajustez pente incisive, cuspides et courbe pour ouvrir un écart ≥ +0,90 mm (Optimal).',
        patient:
          'En vue de profil (≥ 75 % d’avancée), les molaires se touchent trop fort. Renforcez le guidage antérieur ou adoucissez les molaires pour ouvrir un espace ≥ 0,90 mm.',
      },
    },
    hint: {
      en: {
        academic:
          'Increase Incisal Guidance above 25° and reduce Cusp Inclination below 18° and Curve of Spee ≤ 1.5 mm.',
        patient:
          'Steepen Front Tooth Guidance above 25° and soften Back Tooth Slope below 18°.',
      },
      fr: {
        academic:
          'Montez la Pente incisive > 25°, abaissez les Cuspides < 18° et la Courbe de Spee ≤ 1,5 mm.',
        patient:
          'Augmentez le guidage avant > 25° et adoucissez la pente molaire < 18°.',
      },
    },
    explanation: {
      en: {
        academic:
          'When guiding determinants (CG + IG) exceed compensating determinants (CH + OP + CS), the mandible drops faster than molar cusp height rises, opening Christensen’s space.',
        patient:
          'Steeper front teeth and gentler back-tooth slopes let the molars separate immediately as the jaw glides forward.',
      },
      fr: {
        academic:
          'Quand les déterminants directeurs (CG + IG) dominent les déterminants compensateurs (CH + OP + CS), le coin de Christensen s’ouvre et protège les molaires.',
        patient:
          'Des dents avant plus pentues que les molaires séparent immédiatement les dents du fond.',
      },
    },
    startingPlane: 'sagittal',
    startingInput: {
      scheme: 'canine_guided',
      protrusionPct: 80,
      condylarGuidanceDeg: 28,
      incisalGuidanceDeg: 14,
      cuspInclinationDeg: 30,
      occlusalPlaneDeg: 10,
      curveOfSpeeMm: 3.0,
    },
    evaluate: (ctx) =>
      ctx.occlusion.plane === 'sagittal' &&
      ctx.occlusion.input.scheme === 'canine_guided' &&
      ctx.occlusion.input.protrusionPct >= 75 &&
      ctx.occlusion.output.balanceStatus === 'optimal' &&
      ctx.occlusion.output.posteriorClearanceMm >= 0.9,
  },
  {
    id: 'exam_occ_sagittal_group_function',
    module: 'occlusion',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Calibrate Group Function Clearance Window',
        patient: 'Balance Shared Bite Contact (Sagittal)',
      },
      fr: {
        academic: 'Calibrer la fenêtre de fonction de groupe',
        patient: 'Régler le contact partagé (Sagittal)',
      },
    },
    vignette: {
      en: {
        academic:
          'In Sagittal Group Function (Protrusion ≥ 70%), excessive 42° incisal guidance opens a > 3 mm disclusion gap. Adjust Incisal Guidance and Cusp/Curve factors to bring Posterior Clearance inside the Group Function Optimal band (0.20–1.20 mm).',
        patient:
          'In Shared Contact mode (≥ 70% forward slide), the back gap is too wide. Moderate the Front Guidance and raise Back Tooth Slope until status turns Optimal (0.20–1.20 mm gap).',
      },
      fr: {
        academic:
          'En Fonction de groupe sagittale (Propulsion ≥ 70 %), une pente incisive de 42° ouvre un écart excessif (> 3 mm). Ajustez Pente incisive et facteurs compensateurs pour ramener l’écart dans la plage Optimale (0,20–1,20 mm).',
        patient:
          'En mode Contact partagé, l’espace arrière est trop large. Modérez le guidage avant et relevez la pente molaire pour atteindre la zone Optimale (0,20–1,20 mm).',
      },
    },
    hint: {
      en: {
        academic:
          'Lower Incisal Guidance to ~18°–24° and raise Cusp Inclination toward ~20°–25° with Curve of Spee ~1.5 mm.',
        patient:
          'Bring Front Tooth Guidance down toward 20° and Back Tooth Slope up toward 22°.',
      },
      fr: {
        academic:
          'Ramenez la Pente incisive vers 18°–24° et montez les Cuspides vers 20°–25° (Spee ~1,5 mm).',
        patient:
          'Baissez le guidage avant vers 20° et remontez la pente des molaires vers 22°.',
      },
    },
    explanation: {
      en: {
        academic:
          'Group function requires controlled minimal posterior clearance (0.20–1.20 mm) so loads are distributed without posterior fulcrum interference or excessive anterior stress.',
        patient:
          'Balanced slopes keep front and back teeth working harmoniously without prying or leaving too big a gap.',
      },
      fr: {
        academic:
          'La fonction de groupe vise une désocclusion modérée (0,20–1,20 mm) répartissant les contraintes sans interférence de pivot ni surcharge antérieure.',
        patient:
          'Des pentes accordées répartissent l’effort sans collision ni écart excessif.',
      },
    },
    startingPlane: 'sagittal',
    startingInput: {
      scheme: 'group_function',
      protrusionPct: 80,
      condylarGuidanceDeg: 40,
      incisalGuidanceDeg: 42,
      cuspInclinationDeg: 10,
      occlusalPlaneDeg: 0,
      curveOfSpeeMm: 0.5,
    },
    evaluate: (ctx) =>
      ctx.occlusion.plane === 'sagittal' &&
      ctx.occlusion.input.scheme === 'group_function' &&
      ctx.occlusion.input.protrusionPct >= 70 &&
      ctx.occlusion.output.balanceStatus === 'optimal',
  },
  {
    id: 'exam_occ_frontal_canine_disclusion',
    module: 'occlusion',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Frontal Canine-Guided Lateral Disclusion',
        patient: 'Protect Molars During Side-to-Side Slide',
      },
      fr: {
        academic: 'Désocclusion canine en latéralité (Frontal)',
        patient: 'Protéger les molaires en mouvement latéral',
      },
    },
    vignette: {
      en: {
        academic:
          'In Frontal view (Lateral Excursion ≥ 3.0 mm, Canine-Guided), a flat 28° canine ramp and 31° cusps trigger a balancing interference. Tune Canine Slope, Cusp Inclination, and Condylar Guidance to achieve Optimal Canine Guidance with ≥ 0.50 mm working molar clearance.',
        patient:
          'In Front View (≥ 3.0 mm sideways slide), the opposite-side molars collide. Make the Canine Guidance Slope steeper and flatten the Molar Cusps until Canine Guidance turns Optimal (≥ 0.50 mm clearance).',
      },
      fr: {
        academic:
          'En vue Frontale (Excursion ≥ 3,0 mm, Protection canine), une pente canine à 28° et des cuspides à 31° créent une interférence non-travaillante. Réglez pente canine, cuspides et CG pour obtenir un Guidage canin Optimal (jeu molaire travaillant ≥ 0,50 mm).',
        patient:
          'En vue de face (≥ 3,0 mm de glissement latéral), les molaires du côté opposé s’entrechoquent. Accentuez la pente canine et adoucissez les cuspides pour obtenir un Guidage canin Optimal.',
      },
    },
    hint: {
      en: {
        academic:
          'Increase Canine Guidance Slope toward 48°–55° and reduce Cusp Inclination below 20°.',
        patient:
          'Raise the Canine Slope slider past 48° and lower the Molar Cusp Slope below 20°.',
      },
      fr: {
        academic:
          'Augmentez la Pente canine vers 48°–55° et baissez les Cuspides sous 20°.',
        patient:
          'Montez la pente canine au-delà de 48° et baissez la pente des cuspides sous 20°.',
      },
    },
    explanation: {
      en: {
        academic:
          'A steep canine palatal incline immediately lowers the mandible during laterotrusion, discluding both working and non-working posterior cusps.',
        patient:
          'The eye tooth acts like a protective ramp, lifting the back teeth apart as soon as you slide your jaw sideways.',
      },
      fr: {
        academic:
          'Une pente canine prononcée abaisse immédiatement la mandibule en latéralité, désengrenant les cuspides molaires travaillantes et non-travaillantes.',
        patient:
          'La canine sert de rampe protectrice qui écarte instantanément les molaires dès le début du mouvement latéral.',
      },
    },
    startingPlane: 'frontal',
    startingLateralInput: {
      lateralExcursionMm: 3.5,
      canineGuidanceSlopeDeg: 28,
      bennettAngleDeg: 20,
      cuspInclinationDeg: 31,
      condylarGuidanceDeg: 24,
      scheme: 'canine_guided',
    },
    evaluate: (ctx) =>
      ctx.occlusion.plane === 'frontal' &&
      ctx.occlusion.lateralInput.lateralExcursionMm >= 3.0 &&
      ctx.occlusion.lateralOutput.workingContactPattern === 'canine_guidance' &&
      ctx.occlusion.lateralOutput.balanceStatus === 'optimal' &&
      ctx.occlusion.lateralOutput.workingMolarClearanceMm >= 0.5,
  },
  {
    id: 'exam_occ_sagittal_steep_condylar_denture',
    module: 'occlusion',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Steep 46° Condylar Balance (Complete Denture)',
        patient: 'Balance Full Dentures on a Steep 46° Joint',
      },
      fr: {
        academic: 'Équilibre bilatéral à pente condylienne forte (46°)',
        patient: 'Équilibrer une prothèse complète (pente à 46°)',
      },
    },
    vignette: {
      en: {
        academic:
          'Complete denture patient with steep Condylar Guidance (≥ 45°), flat Incisal Guidance (≤ 15°), and Protrusion ≥ 80% in Bilateral Balanced mode. Adjust Cusp Inclination, Occlusal Plane, and Curve of Spee to restore Optimal bilateral contact (|clearance| ≤ 0.35 mm).',
        patient:
          'For a full denture with a steep 45°+ joint slope and ≥ 80% forward slide, keep Front Guidance gentle (≤ 15°) and tune Back Tooth Slope, Bite Tilt, and Arch Curve until Balance turns Optimal.',
      },
      fr: {
        academic:
          'Patient porteur de prothèse complète avec pente condylienne forte (CG ≥ 45°), faible pente incisive (IG ≤ 15°) et Propulsion ≥ 80 % en Équilibre bilatéral. Ajustez CH, OP et CS pour retrouver un statut Optimal (|écart| ≤ 0,35 mm).',
        patient:
          'Pour une prothèse complète avec une forte pente articulaire (≥ 45°), gardez le guidage avant doux (≤ 15°) et ajustez molaires et courbure jusqu’au statut Optimal.',
      },
    },
    hint: {
      en: {
        academic:
          'Target 0.55·CG + 0.45·IG ≈ CH + 0.7·OP + 4.5·CS (with CG=46, IG=12, guiding sum ≈ 30.7°; e.g. CH=19°, OP=8°, CS=1.5 mm).',
        patient:
          'Raise Molar Cusp Slope toward 18–22°, Bite Tilt toward 8°, and Arch Curve toward 1.5–2 mm.',
      },
      fr: {
        academic:
          'Équilibrez 0,55·CG + 0,45·IG ≈ CH + 0,7·OP + 4,5·CS (avec CG=46, IG=12, somme ≈ 30,7° ; ex. CH=19°, OP=8°, CS=1,5 mm).',
        patient:
          'Montez la pente molaire vers 18–22°, le plan vers 8° et la courbe vers 1,5–2 mm.',
      },
    },
    explanation: {
      en: {
        academic:
          'Per Thielemann’s formula / Hanau’s Quint, steep condylar guidance with minimal incisal guidance requires compensating increases in cusp angle, occlusal plane tilt, and Curve of Spee to prevent denture dislodgement.',
        patient:
          'Steeper molar slopes and arch curvature offset the steep jaw-joint drop so the denture stays seated evenly.',
      },
      fr: {
        academic:
          'Selon l’équation de Thielemann et le Quint de Hanau, une forte pente condylienne avec faible guidage incisif exige d’augmenter CH, OP et CS pour stabiliser la prothèse.',
        patient:
          'Des molaires plus inclinées et une courbe adaptée compensent la descente articulaire pour empêcher la prothèse de basculer.',
      },
    },
    startingPlane: 'sagittal',
    startingInput: {
      scheme: 'bilateral_balanced',
      protrusionPct: 85,
      condylarGuidanceDeg: 46,
      incisalGuidanceDeg: 12,
      cuspInclinationDeg: 8,
      occlusalPlaneDeg: 2,
      curveOfSpeeMm: 0.5,
    },
    evaluate: (ctx) =>
      ctx.occlusion.plane === 'sagittal' &&
      ctx.occlusion.input.scheme === 'bilateral_balanced' &&
      ctx.occlusion.input.condylarGuidanceDeg >= 45 &&
      ctx.occlusion.input.incisalGuidanceDeg <= 15 &&
      ctx.occlusion.input.protrusionPct >= 80 &&
      ctx.occlusion.output.balanceStatus === 'optimal',
  },
  {
    id: 'exam_occ_frontal_balancing_bennett',
    module: 'occlusion',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Eliminate High-Bennett Balancing Interference',
        patient: 'Stop Opposite-Side Molar Collision on Wide Side Shift',
      },
      fr: {
        academic: 'Corriger une interférence non-travaillante (Bennett élevé)',
        patient: 'Supprimer le choc molaire opposé (angle de Bennett fort)',
      },
    },
    vignette: {
      en: {
        academic:
          'A wide Bennett angle (≥ 20°) at ≥ 3.5 mm lateral excursion increases effective balancing cusp slope (θ_bal = CH + 0.45·β), causing a coral balancing collision that lifts the working canine out of contact. Eliminate the interference (workingCanineGap = 0, nonWorkingClearance ≥ 0.40 mm) while keeping Bennett ≥ 20° and Excursion ≥ 3.5 mm.',
        patient:
          'With a wide side-shift angle (≥ 20°) and ≥ 3.5 mm lateral slide, the non-working molars crash and pry the working canine apart. Keep the side-shift ≥ 20° and adjust guidance/cusps so the collision disappears and working canine contact returns.',
      },
      fr: {
        academic:
          'Un angle de Bennett élevé (≥ 20°) à ≥ 3,5 mm d’excursion augmente la pente cuspidienne effective non-travaillante (θ_bal = CH + 0,45·β) et crée un pivot corail ouvrant un jour canin. Supprimez l’interférence (jour canin = 0, jeu non-travaillant ≥ 0,40 mm) en conservant Bennett ≥ 20° et Excursion ≥ 3,5 mm.',
        patient:
          'Avec un fort angle de décalage latéral (≥ 20°), les molaires opposées heurtent et soulèvent la canine. Gardez Bennett ≥ 20° et ajustez pentes et cuspides pour supprimer la collision.',
      },
    },
    hint: {
      en: {
        academic:
          'Keep Bennett ≥ 20° and Excursion ≥ 3.5 mm; lower Cusp Inclination below 18° and raise Canine Guidance ≥ 48° and Condylar Guidance ≥ 32°.',
        patient:
          'Keep Side-Shift ≥ 20°; flatten Molar Cusps below 18° and steepen Canine Slope past 48°.',
      },
      fr: {
        academic:
          'Gardez Bennett ≥ 20° et Excursion ≥ 3,5 mm ; baissez les Cuspides < 18°, montez Pente canine ≥ 48° et CG ≥ 32°.',
        patient:
          'Gardez le décalage ≥ 20° ; adoucissez les cuspides sous 18° et montez la pente canine ≥ 48°.',
      },
    },
    explanation: {
      en: {
        academic:
          'Larger Bennett angles flatten the mediotrusive condyle’s path relative to the occlusal plane and increase the effective cusp angle θ_bal = CH + 0.45·β, demanding shallower posterior cusps or steeper canine guidance.',
        patient:
          'Greater sideways jaw play makes opposite-side back teeth clash unless molar bumps are gentler and front guidance is steeper.',
      },
      fr: {
        academic:
          'Un angle de Bennett élevé augmente l’inclinaison effective non-travaillante θ_bal = CH + 0,45·β, imposant des cuspides plus plates ou un guidage canin plus marqué.',
        patient:
          'Plus le jeu latéral est large, plus les molaires opposées risquent de frotter si leurs reliefs sont trop hauts.',
      },
    },
    startingPlane: 'frontal',
    startingLateralInput: {
      lateralExcursionMm: 4.0,
      bennettAngleDeg: 22,
      canineGuidanceSlopeDeg: 32,
      cuspInclinationDeg: 30,
      condylarGuidanceDeg: 24,
      scheme: 'canine_guided',
    },
    evaluate: (ctx) =>
      ctx.occlusion.plane === 'frontal' &&
      ctx.occlusion.lateralInput.bennettAngleDeg >= 20 &&
      ctx.occlusion.lateralInput.lateralExcursionMm >= 3.5 &&
      !ctx.occlusion.lateralOutput.hasBalancingInterference &&
      ctx.occlusion.lateralOutput.workingCanineGapMm === 0 &&
      ctx.occlusion.lateralOutput.nonWorkingClearanceMm >= 0.4,
  },
  {
    id: 'exam_occ_frontal_group_function',
    module: 'occlusion',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Controlled Frontal Group Function (Zero Balancing Conflict)',
        patient: 'Share Side-Bite Load Safely Across Working Teeth',
      },
      fr: {
        academic: 'Fonction de groupe frontale contrôlée sans interférence',
        patient: 'Partager la charge latérale sans conflit opposé',
      },
    },
    vignette: {
      en: {
        academic:
          'For a canine with compromised bone support, switch to Group Function at ≥ 2.5 mm lateral excursion so working canine and molars share lateral contact (0.00–0.15 mm working molar clearance) while keeping the non-working side cleanly discluded (Optimal).',
        patient:
          'Switch to Shared Contact (Group Function) at ≥ 2.5 mm sideways slide and tune the slopes so working teeth share contact evenly while opposite-side back teeth stay safely separated (Optimal).',
      },
      fr: {
        academic:
          'Pour soulager une canine parodontalement affaiblie, passez en Fonction de groupe à ≥ 2,5 mm d’excursion afin de partager le contact travaillant (jeu molaire 0,00–0,15 mm) tout en désengrenant le côté non-travaillant (Optimal).',
        patient:
          'Passez en Contact partagé à ≥ 2,5 mm de glissement latéral et réglez les pentes pour partager la charge du côté actif sans contact du côté opposé (Optimal).',
      },
    },
    hint: {
      en: {
        academic:
          'Select Group Function, ensure Canine Slope ≥ Cusp Inclination (e.g. 38° vs 22°), and keep Condylar Guidance ≥ 34° with moderate Bennett (~12°–15°).',
        patient:
          'Choose Group Function, set Canine Slope steeper than Molar Cusps, and raise Joint Slope past 34°.',
      },
      fr: {
        academic:
          'Choisissez Fonction de groupe, gardez Pente canine ≥ Cuspides (ex. 38° vs 22°), CG ≥ 34° et Bennett modéré (~12°–15°).',
        patient:
          'Sélectionnez Fonction de groupe, gardez la pente canine supérieure aux cuspides et la pente articulaire ≥ 34°.',
      },
    },
    explanation: {
      en: {
        academic:
          'Controlled group function distributes laterotrusive shear across multiple working-side premolars and molars while preserving non-working disclusion (≥ 0.35 mm).',
        patient:
          'Sharing the sideways load across several teeth protects a weakened eye tooth while still keeping the opposite side clear.',
      },
      fr: {
        academic:
          'La fonction de groupe contrôlée répartit l’effort latéral sur plusieurs dents travaillantes tout en maintenant une désocclusion non-travaillante (≥ 0,35 mm).',
        patient:
          'Répartir l’appui sur plusieurs dents protège une canine fragilisée tout en évitant les collisions opposées.',
      },
    },
    startingPlane: 'frontal',
    startingLateralInput: {
      lateralExcursionMm: 3.0,
      canineGuidanceSlopeDeg: 26,
      bennettAngleDeg: 18,
      cuspInclinationDeg: 32,
      condylarGuidanceDeg: 25,
      scheme: 'canine_guided',
    },
    evaluate: (ctx) =>
      ctx.occlusion.plane === 'frontal' &&
      ctx.occlusion.lateralInput.scheme === 'group_function' &&
      ctx.occlusion.lateralInput.lateralExcursionMm >= 2.5 &&
      ctx.occlusion.lateralOutput.workingContactPattern === 'group_function' &&
      ctx.occlusion.lateralOutput.balanceStatus === 'optimal' &&
      ctx.occlusion.lateralOutput.workingMolarClearanceMm >= 0 &&
      ctx.occlusion.lateralOutput.workingMolarClearanceMm <= 0.15,
  },

  /* ============================================================================
   * MODULE 4: ATLAS (6 CASES: 3 STUDENT, 3 RESIDENT)
   * ============================================================================ */
  {
    id: 'exam_atlas_angle_key_36',
    module: 'atlas',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Locate Permanent Tooth #19 / ┌6 (Key of Occlusion)',
        patient: 'Find the Lower Left Main Chewing Molar (#19)',
      },
      fr: {
        academic: 'Identifier la 36 / #19 / ┌6 (Clé d’Angle)',
        patient: 'Trouver la grosse molaire inférieure gauche (36)',
      },
    },
    vignette: {
      en: {
        academic:
          'Select the Permanent Mandibular Left First Molar—the 5-cusp "Key of Occlusion" erupting at age 6–7 (Universal #19, Palmer ┌6).',
        patient:
          'Click on the Permanent Lower Left First Grinding Tooth (code 36 / #19 / ┌6) with 5 chewing cusps.',
      },
      fr: {
        academic:
          'Sélectionnez la première molaire mandibulaire gauche permanente — clé de l’occlusion d’Angle à 5 cuspides (ADA #19, Palmer ┌6).',
        patient:
          'Cliquez sur la première grosse molaire du bas à gauche (code 36 / #19 / ┌6) à 5 cuspides.',
      },
    },
    hint: {
      en: {
        academic:
          'Remember clinical chart orientation: Patient Left is on the right half of the stage, Mandibular is the lower arch (Quadrant 3).',
        patient:
          'Look at the lower arch on the right side of the screen (Patient Left), 6th tooth from the midline.',
      },
      fr: {
        academic:
          'En vue clinique, le côté gauche du patient est à droite de l’écran, arcade inférieure (Quadrant 3).',
        patient:
          'Regardez l’arcade du bas du côté droit de l’écran (Gauche patient), 6e dent depuis le milieu.',
      },
    },
    explanation: {
      en: {
        academic:
          'FDI 36 (Universal #19, Palmer ┌6) is the mandibular left first molar: 2 roots (mesial and distal), 3–4 canals, and 5 cusps (MB, DB, D, ML, DL).',
        patient:
          'Tooth 36 (#19) is the first permanent molar on the lower left, carrying heavy chewing loads with two deep roots and five bumps.',
      },
      fr: {
        academic:
          'La 36 (ADA #19, Palmer ┌6) est la 1re molaire mandibulaire gauche : 2 racines, 3–4 canaux et 5 cuspides (MV, DV, D, ML, DL).',
        patient:
          'La dent 36 (#19) est la première molaire définitive en bas à gauche, dotée de 2 racines et 5 cuspides.',
      },
    },
    startingDentition: 'permanent',
    startingToothFdi: '11',
    evaluate: (ctx) =>
      ctx.atlas.dentitionMode === 'permanent' && ctx.atlas.selectedToothFdi === '36',
  },
  {
    id: 'exam_atlas_longest_root_canine',
    module: 'atlas',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Longest Root in the Arch (Maxillary Right)',
        patient: 'Find the Upper Right Eye Tooth (Longest Root)',
      },
      fr: {
        academic: 'Dent à la racine la plus longue (Maxillaire droit)',
        patient: 'Trouver la canine supérieure droite (racine la plus longue)',
      },
    },
    vignette: {
      en: {
        academic:
          'Select the Permanent Maxillary Right tooth possessing the longest root in the human dentition (17.0 mm) and serving as the primary cornerstone of lateral canine guidance.',
        patient:
          'Find the Permanent Upper Right Eye Tooth (Canine)—it has the deepest 17 mm root in the mouth and protects back teeth during sideways chewing.',
      },
      fr: {
        academic:
          'Sélectionnez la dent permanente maxillaire droite possédant la racine la plus longue de l’arcade (17,0 mm) et assurant le guidage canin en latéralité.',
        patient:
          'Trouvez la canine supérieure droite définitive : c’est la dent à la racine la plus longue (17 mm).',
      },
    },
    hint: {
      en: {
        academic:
          'Maxillary Right is Quadrant 1 (upper-left quadrant on screen); canines occupy position 3 (FDI 13, Universal #6).',
        patient:
          'Look at the upper arch on the left side of the screen (Patient Right), 3rd tooth from the center.',
      },
      fr: {
        academic:
          'Le maxillaire droit correspond au Quadrant 1 (en haut à gauche de l’écran), position 3 (FDI 13, ADA #6).',
        patient:
          'Regardez en haut à gauche de l’écran (Côté droit du patient), 3e dent depuis la ligne médiane.',
      },
    },
    explanation: {
      en: {
        academic:
          'FDI 13 (Universal #6, Palmer 3┘) features a 17.0 mm single root and broad periodontal anchorage ideally suited to resist lateral excursive forces.',
        patient:
          'The upper right canine (13) has the longest root in the mouth, anchoring it securely to guide sideways jaw motion.',
      },
      fr: {
        academic:
          'La 13 (ADA #6, Palmer 3┘) possède une racine unique de 17,0 mm et un ancrage parodontal adapté aux contraintes de latéralité.',
        patient:
          'La canine supérieure droite (13) possède une racine très longue qui la rend idéale pour guider la mâchoire.',
      },
    },
    startingDentition: 'permanent',
    startingToothFdi: '11',
    evaluate: (ctx) =>
      ctx.atlas.dentitionMode === 'permanent' && ctx.atlas.selectedToothFdi === '13',
  },
  {
    id: 'exam_atlas_primary_universal_a',
    module: 'atlas',
    level: 'student',
    points: 100,
    recommendedTimeSec: 60,
    title: {
      en: {
        academic: 'Primary Dentition: Locate Universal "A" (FDI 55)',
        patient: 'Find Baby Tooth "A" in the Primary Arch',
      },
      fr: {
        academic: 'Denture temporaire : localiser ADA « A » (FDI 55)',
        patient: 'Trouver la dent de lait « A » (55)',
      },
    },
    vignette: {
      en: {
        academic:
          'Switch the Atlas to Primary (Deciduous) Dentition and select Universal tooth "A" (Palmer E┘)—the maxillary right primary second molar that establishes the terminal plane.',
        patient:
          'Switch to the Baby Teeth map and click tooth "A" (upper right back baby molar, code 55 / E┘).',
      },
      fr: {
        academic:
          'Passez l’Atlas en denture Temporaire (lactéale) et sélectionnez la dent ADA « A » (Palmer E┘), la 2e molaire temporaire maxillaire droite.',
        patient:
          'Passez sur la carte des Dents de lait et cliquez sur la dent « A » (molaire du fond en haut à droite, 55 / E┘).',
      },
    },
    hint: {
      en: {
        academic:
          'Switch Dentition to Primary, then select the furthest posterior tooth in Quadrant 5 (Upper Right: FDI 55).',
        patient:
          'Toggle Dentition to Baby/Primary, then pick the last back tooth on the upper left of the screen.',
      },
      fr: {
        academic:
          'Basculez en Denture Temporaire, puis cliquez sur la dent la plus postérieure du Quadrant 5 (FDI 55).',
        patient:
          'Choisissez Dents de lait, puis cliquez sur la dernière dent du fond en haut à gauche de l’écran.',
      },
    },
    explanation: {
      en: {
        academic:
          'In ADA Universal primary lettering, A–J run right-to-left across the upper arch (55→51, 61→65), making 55 = A (Palmer E┘).',
        patient:
          'Baby teeth use letters A through T starting at the upper right back molar (A = 55).',
      },
      fr: {
        academic:
          'En notation ADA temporaire, les lettres A à J parcourent l’arcade maxillaire de droite à gauche (55→65), faisant de la 55 la dent A (E┘).',
        patient:
          'Les dents de lait utilisent les lettres A à T en commençant par la dernière molaire en haut à droite (A = 55).',
      },
    },
    startingDentition: 'permanent',
    startingToothFdi: '11',
    evaluate: (ctx) =>
      ctx.atlas.dentitionMode === 'primary' && ctx.atlas.selectedToothFdi === '55',
  },
  {
    id: 'exam_atlas_oblique_ridge_26',
    module: 'atlas',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Maxillary Left Oblique Ridge & Trifurcation (└6)',
        patient: 'Find the Upper Left 3-Rooted Molar (#14)',
      },
      fr: {
        academic: 'Crête oblique et trifurcation maxillaire gauche (└6)',
        patient: 'Trouver la molaire à 3 racines en haut à gauche (26)',
      },
    },
    vignette: {
      en: {
        academic:
          'Identify the Permanent Maxillary Left tooth exhibiting 3 roots (MB, DB, Palatal), 4 major cusps bridged by a prominent MP–DB oblique ridge, and 4 occlusal fossae (Palmer └6).',
        patient:
          'In the Permanent map, select the Upper Left First Grinding Tooth (Universal #14 / Palmer └6) that sits on 3 roots.',
      },
      fr: {
        academic:
          'Identifiez la dent permanente maxillaire gauche à 3 racines (MV, DV, Palatine), 4 cuspides reliées par une crête oblique (MP–DV) et 4 fosses occlusales (Palmer └6).',
        patient:
          'Sur l’arcade permanente, sélectionnez la première grosse molaire en haut à gauche (ADA #14 / Palmer └6) à 3 racines.',
      },
    },
    hint: {
      en: {
        academic:
          'Watch the side! Maxillary Left is Quadrant 2 (upper-right on screen): FDI 26 (Universal #14), not 16.',
        patient:
          'Make sure you choose the upper arch on the Patient Left side (right side of screen), 6th tooth.',
      },
      fr: {
        academic:
          'Attention au côté ! Le maxillaire gauche est le Quadrant 2 (en haut à droite de l’écran) : FDI 26, et non 16.',
        patient:
          'Vérifiez bien le côté gauche du patient (à droite de l’écran), en haut, 6e dent.',
      },
    },
    explanation: {
      en: {
        academic:
          'FDI 26 (Universal #14, Palmer └6) has a rhomboidal occlusal table with a diagnostic oblique ridge uniting the mesiopalatal and distobuccal cusps and a classic 3-root trifurcation.',
        patient:
          'The upper left first molar (26) uses three separate roots for broad tripod stability under heavy biting pressure.',
      },
      fr: {
        academic:
          'La 26 (ADA #14, Palmer └6) présente une table occlusale losangique barrée d’une crête oblique unissant les cuspides MP et DV, et une trifurcation à 3 racines.',
        patient:
          'La première molaire supérieure gauche (26) s’ancre sur trois racines en trépied.',
      },
    },
    startingDentition: 'permanent',
    startingToothFdi: '16',
    evaluate: (ctx) =>
      ctx.atlas.dentitionMode === 'permanent' && ctx.atlas.selectedToothFdi === '26',
  },
  {
    id: 'exam_atlas_primary_zuckerkandl_74',
    module: 'atlas',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Primary Mandibular Left First Molar (Tubercle of Zuckerkandl)',
        patient: 'Locate Baby Tooth "L" (Lower Left First Molar)',
      },
      fr: {
        academic: '1re molaire temporaire mandibulaire gauche (Zuckerkandl)',
        patient: 'Trouver la dent de lait « L » (74)',
      },
    },
    vignette: {
      en: {
        academic:
          'In Primary Dentition, select the Mandibular Left First Molar (Universal L, Palmer ┌D)—unique in dental anatomy for its pronounced mesiobuccal cervical ridge (Tubercle of Zuckerkandl) and transverse MB–ML ridge.',
        patient:
          'In the Primary map, click the Lower Left First Baby Molar (code 74 / Universal L / Palmer ┌D) sitting directly ahead of the last baby molar.',
      },
      fr: {
        academic:
          'En denture temporaire, sélectionnez la première molaire mandibulaire gauche (ADA L, Palmer ┌D), reconnaissable à son tubercule cervical de Zuckerkandl et sa crête transversale MV–ML.',
        patient:
          'Sur la carte des dents de lait, cliquez sur la première molaire inférieure gauche (74 / L / ┌D).',
      },
    },
    hint: {
      en: {
        academic:
          'Quadrant 7 is Mandibular Left (lower-right on screen); position 4 is the primary first molar (FDI 74, Universal L).',
        patient:
          'Look on the lower right of the screen (Patient Left) in Primary mode, 4th tooth from the midline.',
      },
      fr: {
        academic:
          'Le Quadrant 7 est mandibulaire gauche (en bas à droite de l’écran) ; la position 4 correspond à la 74 (ADA L).',
        patient:
          'En mode Dents de lait, regardez en bas à droite de l’écran (Gauche patient), 4e dent.',
      },
    },
    explanation: {
      en: {
        academic:
          'Unlike permanent 1st premolars, primary 1st molars (74/84) have 4 cusps, 2 widely flared roots enclosing the developing premolar crypt, and a distinct mesiobuccal cervical bulge.',
        patient:
          'The first lower baby molar has wide-set roots that cradle the permanent tooth bud growing underneath.',
      },
      fr: {
        academic:
          'La 74 possède 4 cuspides, 2 racines divergentes abritant le germe de la prémolaire et un relief cervical mésio-vestibulaire marqué (tubercule de Zuckerkandl).',
        patient:
          'Cette molaire de lait possède des racines écartées qui protègent le germe de la dent définitive en dessous.',
      },
    },
    startingDentition: 'primary',
    startingToothFdi: '51',
    evaluate: (ctx) =>
      ctx.atlas.dentitionMode === 'primary' && ctx.atlas.selectedToothFdi === '74',
  },
  {
    id: 'exam_atlas_y_pattern_35',
    module: 'atlas',
    level: 'resident',
    points: 150,
    recommendedTimeSec: 90,
    title: {
      en: {
        academic: 'Three-Cusp Y-Pattern Second Premolar (┌5)',
        patient: 'Locate the Lower Left Second Small Back Tooth (#20)',
      },
      fr: {
        academic: 'Prémolaire à 3 cuspides en Y (FDI 35 / ┌5)',
        patient: 'Trouver la deuxième prémolaire inférieure gauche (35)',
      },
    },
    vignette: {
      en: {
        academic:
          'In Permanent Dentition, locate the Mandibular Left Second Premolar (Universal #20, Palmer ┌5)—distinctive for its classic Y-shaped occlusal groove pattern separating 3 cusps (B, ML, DL).',
        patient:
          'In the Permanent map, select the Lower Left Second Small Back Tooth (code 35 / #20 / ┌5) featuring 3 cusps.',
      },
      fr: {
        academic:
          'En denture permanente, identifiez la deuxième prémolaire mandibulaire gauche (ADA #20, Palmer ┌5), caractérisée par son sillon en Y séparant 3 cuspides (V, ML, DL).',
        patient:
          'Sur la carte permanente, cliquez sur la deuxième petite molaire en bas à gauche (35 / #20 / ┌5).',
      },
    },
    hint: {
      en: {
        academic:
          'Mandibular Left is Quadrant 3 (lower-right on screen); position 5 is FDI 35 (Universal #20).',
        patient:
          'Look on the lower right side of the screen (Patient Left), 5th tooth from the midline.',
      },
      fr: {
        academic:
          'Le mandibulaire gauche est le Quadrant 3 (en bas à droite de l’écran) ; la position 5 est la 35 (ADA #20).',
        patient:
          'Regardez en bas à droite de l’écran (Gauche patient), 5e dent depuis le milieu.',
      },
    },
    explanation: {
      en: {
        academic:
          'FDI 35 (Universal #20) is the only premolar whose most common occlusal anatomy has 3 cusps (1 buccal, 2 lingual) forming a Y-groove and central pit.',
        patient:
          'This lower second premolar typically has three bumps instead of two, helping transition smoothly into the larger grinding molars.',
      },
      fr: {
        academic:
          'La 35 (ADA #20) est la prémolaire typiquement tricuspidée (1 vestibulaire, 2 linguales) avec un sillon occlusal en Y et une fossette centrale.',
        patient:
          'Cette deuxième prémolaire comporte souvent trois cuspides au lieu de deux pour assurer la transition vers les molaires.',
      },
    },
    startingDentition: 'permanent',
    startingToothFdi: '44',
    evaluate: (ctx) =>
      ctx.atlas.dentitionMode === 'permanent' && ctx.atlas.selectedToothFdi === '35',
  },
];
