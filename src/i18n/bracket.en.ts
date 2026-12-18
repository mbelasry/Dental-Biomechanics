import type { DualTerm } from '../engine/types';

export const bracketEn = {
  title: {
    academic: 'Orthodontic Force Systems & PDL Mechanics',
    patient: 'How Braces Move Teeth Safely',
  } satisfies DualTerm,
  badge: {
    academic: 'Sagittal Incisor Model',
    patient: 'Tooth Movement View',
  } satisfies DualTerm,
  toothSelectorLabel: {
    academic: 'Representative Tooth',
    patient: 'Tooth Type',
  } satisfies DualTerm,
  nomenclatureLabel: {
    academic: 'Numbering',
    patient: 'Tooth Code',
  } satisfies DualTerm,
  toothOptions: {
    '11': {
      academic: 'Central Incisor',
      patient: 'Front Central',
    } satisfies DualTerm,
    '12': {
      academic: 'Lateral Incisor',
      patient: 'Side Front',
    } satisfies DualTerm,
    '13': {
      academic: 'Canine',
      patient: 'Eye Tooth',
    } satisfies DualTerm,
    '14': {
      academic: '1st Premolar',
      patient: '1st Small Back',
    } satisfies DualTerm,
    '16': {
      academic: '1st Molar',
      patient: 'Grinding Molar',
    } satisfies DualTerm,
  },
  controls: {
    force: {
      academic: 'Force Magnitude',
      patient: 'Braces Push Force',
    } satisfies DualTerm,
    angle: {
      academic: 'Force Vector Angulation',
      patient: 'Push Angle',
    } satisfies DualTerm,
    powerArm: {
      academic: 'Power-Arm Height',
      patient: 'Lever Hook Extension',
    } satisfies DualTerm,
    counterMoment: {
      academic: 'Counter-Moment Couple',
      patient: 'Root Twist Control',
    } satisfies DualTerm,
    boneHeight: {
      academic: 'Alveolar Bone Height',
      patient: 'Jawbone Support',
    } satisfies DualTerm,
    perioState: {
      academic: 'Periodontal Status',
      patient: 'Gum & Bone Health',
    } satisfies DualTerm,
    healthy: {
      academic: 'Healthy Periodontium',
      patient: 'Healthy Bone',
    } satisfies DualTerm,
    perio: {
      academic: 'Perio Compromised',
      patient: 'Bone Loss',
    } satisfies DualTerm,
    applianceMode: {
      academic: 'Appliance System',
      patient: 'Appliance Type',
    } satisfies DualTerm,
    appliances: {
      bracket: {
        academic: 'Bracket',
        patient: 'Braces',
      } satisfies DualTerm,
      tad: {
        academic: 'TAD Miniscrew',
        patient: 'Mini-Screw',
      } satisfies DualTerm,
      aligner: {
        academic: 'Clear Aligner',
        patient: 'Clear Aligner',
      } satisfies DualTerm,
    },
    tadX: {
      academic: 'TAD Anchor X (Palatal)',
      patient: 'Mini-Screw Depth',
    } satisfies DualTerm,
    tadY: {
      academic: 'TAD Anchor Y (Apical)',
      patient: 'Mini-Screw Height',
    } satisfies DualTerm,
    attachmentLabel: {
      academic: 'Composite Attachment',
      patient: 'Tooth Grip Bump',
    } satisfies DualTerm,
    attachmentOn: {
      academic: 'With Attachment (η = 0.85)',
      patient: 'With Grip (85%)',
    } satisfies DualTerm,
    attachmentOff: {
      academic: 'No Attachment (η = 0.55)',
      patient: 'Smooth Tray (55%)',
    } satisfies DualTerm,
    coupleEfficiencyLabel: {
      academic: 'Couple efficiency',
      patient: 'Grip transfer',
    } satisfies DualTerm,
    tadDistance: {
      academic: 'TAD Span',
      patient: 'Elastic Span',
    } satisfies DualTerm,
    effectiveAngle: {
      academic: 'Effective θ',
      patient: 'Pull Angle',
    } satisfies DualTerm,
    angleDerivedByTad: {
      academic: 'Derived from cortical TAD anchor coordinates',
      patient: 'Guided directly by the mini-screw position',
    } satisfies DualTerm,
  },
  readouts: {
    mfRatio: {
      academic: 'Effective M/F Ratio',
      patient: 'Leverage Ratio',
    } satisfies DualTerm,
    movementType: {
      academic: 'Movement Type',
      patient: 'Tooth Motion',
    } satisfies DualTerm,
    cResShift: {
      academic: 'C_res Apical Shift',
      patient: 'Balance Point Shift',
    } satisfies DualTerm,
    peakStress: {
      academic: 'Peak PDL Stress',
      patient: 'Ligament Pressure',
    } satisfies DualTerm,
  },
  movements: {
    uncontrolled_tipping: {
      academic: 'Uncontrolled Tipping',
      patient: 'Crown Tips / Root Kicks',
    } satisfies DualTerm,
    controlled_tipping: {
      academic: 'Controlled Tipping',
      patient: 'Crown Pivots on Root Tip',
    } satisfies DualTerm,
    bodily_translation: {
      academic: 'Bodily Translation',
      patient: 'Even Parallel Shift',
    } satisfies DualTerm,
    root_torque: {
      academic: 'Root Torque',
      patient: 'Root Moves / Crown Anchored',
    } satisfies DualTerm,
  },
  shortMovements: {
    uncontrolled_tipping: {
      academic: 'Unctrl Tip',
      patient: 'Simple Tip',
    } satisfies DualTerm,
    controlled_tipping: {
      academic: 'Ctrl Tip',
      patient: 'Apex Pivot',
    } satisfies DualTerm,
    bodily_translation: {
      academic: 'Translation',
      patient: 'Parallel',
    } satisfies DualTerm,
    root_torque: {
      academic: 'Root Torque',
      patient: 'Root Move',
    } satisfies DualTerm,
  },
  stressZones: {
    light: {
      academic: 'Light',
      patient: 'Gentle',
    } satisfies DualTerm,
    optimal: {
      academic: 'Optimal',
      patient: 'Ideal',
    } satisfies DualTerm,
    caution: {
      academic: 'Caution',
      patient: 'Heavy',
    } satisfies DualTerm,
    hyalinization: {
      academic: 'Hyalinization',
      patient: 'Too Strong',
    } satisfies DualTerm,
  },
  stage: {
    compressionLegend: {
      academic: '− Compression',
      patient: '− Squeezing',
    } satisfies DualTerm,
    tensionLegend: {
      academic: '+ Tension',
      patient: '+ Stretching',
    } satisfies DualTerm,
    cRotLabel: {
      academic: 'C_rot',
      patient: 'Pivot',
    } satisfies DualTerm,
    cRotInfinity: {
      academic: '∞ (Translation)',
      patient: '∞ (Parallel)',
    } satisfies DualTerm,
    cRotBeyondApex: {
      academic: 'Apical to apex',
      patient: 'Below root tip',
    } satisfies DualTerm,
    cRotAboveCrown: {
      academic: 'Coronal to crown',
      patient: 'Above tooth top',
    } satisfies DualTerm,
    dragForceAria: {
      academic: 'Drag force vector handle to adjust magnitude and angulation',
      patient: 'Drag arrow handle to adjust push strength and angle',
    } satisfies DualTerm,
    dragHookAria: {
      academic: 'Drag power-arm hook vertically to adjust force height',
      patient: 'Drag lever hook up or down to change push height',
    } satisfies DualTerm,
    ghostPreview: {
      academic: 'Dashed: initial rest • Solid: predicted displacement',
      patient: 'Dashed: start position • Solid: expected movement',
    } satisfies DualTerm,
    dragTadAria: {
      academic: 'Drag cortical TAD miniscrew anchor to adjust line of action',
      patient: 'Drag mini-screw anchor to adjust pull direction',
    } satisfies DualTerm,
    tadBadge: {
      academic: 'TAD',
      patient: 'Screw',
    } satisfies DualTerm,
    deltaCRes: {
      academic: 'Δ C_res',
      patient: 'Δ Balance',
    } satisfies DualTerm,
    deltaMF: {
      academic: 'Δ M/F',
      patient: 'Δ Lever',
    } satisfies DualTerm,
    deltaPdl: {
      academic: 'Δ PDL',
      patient: 'Δ Pressure',
    } satisfies DualTerm,
  },
  leaders: {
    enamel: {
      academic: 'Enamel (Coronal)',
      patient: 'Tooth Enamel',
    } satisfies DualTerm,
    bracketSlot: {
      academic: 'Labial Bracket Slot',
      patient: 'Braces Bracket',
    } satisfies DualTerm,
    powerArm: {
      academic: 'Power Arm (d_arm)',
      patient: 'Lever Hook',
    } satisfies DualTerm,
    alveolarBone: {
      academic: 'Alveolar Process',
      patient: 'Supporting Jawbone',
    } satisfies DualTerm,
    pdl: {
      academic: 'Ligamentum periodontale',
      patient: 'Shock-Absorbing Ligament',
    } satisfies DualTerm,
    dentin: {
      academic: 'Dentinum',
      patient: 'Inner Dentin',
    } satisfies DualTerm,
    pulp: {
      academic: 'Cavitas pulparis',
      patient: 'Tooth Nerve (Pulp)',
    } satisfies DualTerm,
    alveolarCrest: {
      academic: 'Crista alveolaris',
      patient: 'Bone Rim Level',
    } satisfies DualTerm,
    cRes: {
      academic: 'Centrum resistentiae',
      patient: 'Balance Point',
    } satisfies DualTerm,
    cRot: {
      academic: 'Centrum rotationis',
      patient: 'Pivot Point',
    } satisfies DualTerm,
    alignerShell: {
      academic: 'Thermoformed Aligner',
      patient: 'Clear Aligner Tray',
    } satisfies DualTerm,
    alignerAttachment: {
      academic: 'Bevelled Attachment',
      patient: 'Grip Attachment',
    } satisfies DualTerm,
  },
  pearls: {
    movements: {
      uncontrolled_tipping: {
        academic:
          'A single force coronal to C_res produces uncontrolled tipping (low M/F ratio): the crown moves palatally while the apex kicks labially, concentrating high stress at the alveolar crest and apex.',
        patient:
          'Pushing near the middle of the tooth makes the crown lean backward while the root tip swings the opposite way, focusing pressure at the bone rim and root tip.',
      } satisfies DualTerm,
      controlled_tipping: {
        academic:
          'Adding counter-moment or extending the power arm brings C_rot near the root apex, tipping the crown lingually with minimal apical displacement.',
        patient:
          'Adding twist control or lengthening the hook keeps the root tip nearly still while the visible part of the tooth leans into place.',
      } satisfies DualTerm,
      bodily_translation: {
        academic:
          'When the effective M/F ratio matches the bracket-to-C_res distance, net moment vanishes (C_rot → ∞) and the tooth translates bodily with uniform PDL compression.',
        patient:
          'When the twist control balances the push height, the whole tooth glides sideways evenly without tilting, spreading pressure uniformly along the root.',
      } satisfies DualTerm,
      root_torque: {
        academic:
          'When applied counter-moment exceeds F_x · d_0 (ρ > 1.15), C_rot shifts coronally near the bracket/incisal edge, driving palatal root movement.',
        patient:
          'Strong twist control anchors the visible crown while tucking the hidden root deeper into alignment.',
      } satisfies DualTerm,
    },
    stress: {
      light: {
        academic:
          'Peak PDL compressive stress is light (< 15 cN/cm²), which is gentle but may sit below the threshold for sustained bone remodeling.',
        patient:
          'Ligament pressure is very gentle right now, which is safe for tissues though tooth movement may be slow.',
      } satisfies DualTerm,
      optimal: {
        academic:
          'Peak PDL stress lies within the optimal capillary-preserving band (15–80 cN/cm²), favoring efficient frontal resorption.',
        patient:
          'Ligament pressure is in the ideal zone—gentle enough to keep blood flow healthy while steadily guiding bone remodeling.',
      } satisfies DualTerm,
      caution: {
        academic:
          'Peak PDL stress is elevated (80–140 cN/cm²); consider lowering force magnitude or shifting toward bodily translation to widen the loaded area.',
        patient:
          'Pressure is getting heavy at the bone edge; easing the push or balancing the leverage helps protect the root.',
      } satisfies DualTerm,
      hyalinization: {
        academic:
          'Peak compressive stress exceeds 140 cN/cm², risking localized PDL ischemia, sterile necrosis (hyalinization), and root resorption.',
        patient:
          'Pressure is too high on a small area of ligament, which can temporarily stall tooth movement and irritate the root surface.',
      } satisfies DualTerm,
    },
    boneLoss: {
      healthy: {
        academic:
          'Full alveolar support keeps C_res near +5.87 mm apical to the CEJ, requiring roughly 10.4 mm of M/F ratio for bodily translation.',
        patient:
          'With full jawbone support, the tooth’s balance point sits high on the root, making movement predictable.',
      } satisfies DualTerm,
      compromised: {
        academic:
          'Reduced alveolar bone height shifts C_res apically, elongating the bracket-to-C_res lever arm and shrinking PDL area—requiring lighter forces and higher M/F ratios.',
        patient:
          'With reduced jawbone support, the balance point drops lower on the root, so the same braces push acts like a longer lever and creates higher pressure.',
      } satisfies DualTerm,
    },
  },
  equations: {
    cRes: 'Center of Resistance (y_Cres)',
    mfRatio: 'Effective M/F Ratio',
    netMoment: 'Net Moment at C_res',
    peakPdl: 'Peak PDL Compressive Stress',
  },
  patientSummary: {
    appliances: {
      bracket: 'Your tooth is guided gently by a classic bracket on the front surface.',
      tad: 'A tiny temporary mini-screw anchors the pull directly toward the bone so the tooth shifts evenly.',
      aligner: 'A snug clear tray hugs your tooth to guide it steadily into alignment.',
    },
    stress: {
      light: 'Ligament pressure is very gentle and comfortable, keeping surrounding tissues calm.',
      optimal: 'Ligament pressure is right in the safe, steady zone for healthy bone remodeling.',
      caution: 'Pressure near the bone edge is moderately strong—lightening the force keeps your root comfortable.',
      hyalinization: 'Pressure is currently too intense on a small spot; lowering the push protects your tooth and bone.',
    },
    boneLossNote: 'Because jawbone support is lower here, lighter forces help keep the root well protected.',
  },
  viewer3d: {
    simulatedNotice: {
      academic: 'Illustrative 3D displacement — educational model, not a clinical prediction',
      patient: 'Illustrative 3D view — shows general movement direction, not a medical prediction',
    } satisfies DualTerm,
    applianceLayer: {
      academic: 'Appliance & Archwire',
      patient: 'Braces / Aligner',
    } satisfies DualTerm,
    boneLayer: {
      academic: 'Alveolar Bone Cutaway',
      patient: 'Supporting Jawbone',
    } satisfies DualTerm,
    gingivaLayer: {
      academic: 'Cervical Gingiva',
      patient: 'Gum Collar',
    } satisfies DualTerm,
    pdlLayer: {
      academic: 'PDL Stress Collar',
      patient: 'Ligament Pressure',
    } satisfies DualTerm,
    vectorsLayer: {
      academic: 'Force, Moment, C_res & C_rot',
      patient: 'Force & Balance Points',
    } satisfies DualTerm,
    togglePreview: {
      academic: 'Illustrative Movement Preview',
      patient: 'Movement Preview',
    } satisfies DualTerm,
    labels: {
      force: {
        academic: 'F',
        patient: 'Push F',
      } satisfies DualTerm,
      moment: {
        academic: 'M',
        patient: 'Twist M',
      } satisfies DualTerm,
      cRes: {
        academic: 'C_res',
        patient: 'Balance C_res',
      } satisfies DualTerm,
      cRot: {
        academic: 'C_rot',
        patient: 'Pivot C_rot',
      } satisfies DualTerm,
    },
  },
};

export type BracketI18n = typeof bracketEn;
