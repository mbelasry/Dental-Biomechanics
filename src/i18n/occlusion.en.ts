import type { DualTerm } from '../engine/types';

export const occlusionEn = {
  title: {
    academic: "Hanau's Quint & Prosthodontic Articulator",
    patient: 'How Your Teeth Guide Bite Motion',
  } satisfies DualTerm,
  badge: {
    academic: 'Sagittal Articulator',
    patient: 'Bite Guidance View',
  } satisfies DualTerm,
  badgeFrontal: {
    academic: 'Frontal Lateral Excursion',
    patient: 'Side-to-Side Bite View',
  } satisfies DualTerm,
  planeSwitch: {
    label: {
      academic: 'Anatomical Plane',
      patient: 'Jaw Movement View',
    } satisfies DualTerm,
    sagittal: {
      academic: 'Sagittal (Protrusive)',
      patient: 'Forward Slide',
    } satisfies DualTerm,
    frontal: {
      academic: 'Frontal (Lateral)',
      patient: 'Side-to-Side',
    } satisfies DualTerm,
    sagittalShort: {
      academic: 'Sagittal',
      patient: 'Forward',
    } satisfies DualTerm,
    frontalShort: {
      academic: 'Frontal',
      patient: 'Lateral',
    } satisfies DualTerm,
  },
  controls: {
    protrusionPct: {
      academic: 'Protrusive Excursion',
      patient: 'Forward Bite Slide',
    } satisfies DualTerm,
    condylarGuidance: {
      academic: 'Condylar Guidance',
      patient: 'Joint Slope',
    } satisfies DualTerm,
    incisalGuidance: {
      academic: 'Incisal Guidance',
      patient: 'Front Tooth Slope',
    } satisfies DualTerm,
    occlusalPlane: {
      academic: 'Occlusal Plane',
      patient: 'Bite Line Tilt',
    } satisfies DualTerm,
    cuspInclination: {
      academic: 'Cusp Inclination',
      patient: 'Molar Peak Angle',
    } satisfies DualTerm,
    curveOfSpee: {
      academic: 'Curve of Spee',
      patient: 'Arch Curve Depth',
    } satisfies DualTerm,
    lateralExcursion: {
      academic: 'Lateral Excursion',
      patient: 'Sideways Bite Slide',
    } satisfies DualTerm,
    canineGuidanceSlope: {
      academic: 'Canine Guidance Slope',
      patient: 'Eye Tooth Slope',
    } satisfies DualTerm,
    bennettAngle: {
      academic: 'Bennett Angle',
      patient: 'Joint Side-Shift Angle',
    } satisfies DualTerm,
    scheme: {
      academic: 'Occlusal Scheme',
      patient: 'Bite Guidance Pattern',
    } satisfies DualTerm,
    canineGuided: {
      academic: 'Canine-Guided',
      patient: 'Front-Guided',
    } satisfies DualTerm,
    groupFunction: {
      academic: 'Group Function',
      patient: 'Shared Side',
    } satisfies DualTerm,
    bilateralBalanced: {
      academic: 'Bilateral Balanced',
      patient: 'Evenly Balanced',
    } satisfies DualTerm,
  },
  readouts: {
    clearance: {
      academic: 'Posterior Clearance',
      patient: 'Back Tooth Gap',
    } satisfies DualTerm,
    hanauDelta: {
      academic: "Hanau's Quint Delta",
      patient: 'Guidance Balance',
    } satisfies DualTerm,
    balanceStatus: {
      academic: 'Scheme Status',
      patient: 'Bite Safety',
    } satisfies DualTerm,
    interferenceLift: {
      academic: 'Fulcrum Lift',
      patient: 'Collision Lift',
    } satisfies DualTerm,
    workingClearance: {
      academic: 'Working Molar Gap',
      patient: 'Chewing-Side Gap',
    } satisfies DualTerm,
    balancingClearance: {
      academic: 'Balancing Molar Gap',
      patient: 'Opposite-Side Gap',
    } satisfies DualTerm,
    workingPattern: {
      academic: 'Contact Pattern',
      patient: 'Guiding Contact',
    } satisfies DualTerm,
    balancingDepth: {
      academic: 'Balancing Collision',
      patient: 'Opposite-Side Clash',
    } satisfies DualTerm,
  },
  statusLabels: {
    optimalRest: {
      academic: 'ICP Rest',
      patient: 'Closed Rest',
    } satisfies DualTerm,
    optimalCanine: {
      academic: 'Optimal',
      patient: 'Safe Gap',
    } satisfies DualTerm,
    optimalGroup: {
      academic: 'Optimal',
      patient: 'Balanced',
    } satisfies DualTerm,
    optimalBalanced: {
      academic: 'Balanced',
      patient: 'Balanced',
    } satisfies DualTerm,
    canineSuboptimal: {
      academic: '< 0.8 mm Gap',
      patient: 'Too Narrow',
    } satisfies DualTerm,
    groupLow: {
      academic: '< 0.2 mm Gap',
      patient: 'Too Close',
    } satisfies DualTerm,
    groupHigh: {
      academic: '> 1.2 mm Gap',
      patient: 'Too Wide',
    } satisfies DualTerm,
    balancedGap: {
      academic: '> 0.35 mm Gap',
      patient: 'Tipping Gap',
    } satisfies DualTerm,
    interference: {
      academic: 'Interference',
      patient: 'Collision',
    } satisfies DualTerm,
    clearNoLift: {
      academic: 'Clear',
      patient: 'Clear',
    } satisfies DualTerm,
  },
  lateralPatterns: {
    rest: {
      academic: 'ICP Rest',
      patient: 'Centered Rest',
    } satisfies DualTerm,
    canine_guidance: {
      academic: 'Canine Guidance',
      patient: 'Eye Tooth Guide',
    } satisfies DualTerm,
    group_function: {
      academic: 'Group Function',
      patient: 'Shared Side',
    } satisfies DualTerm,
    balancing_interference: {
      academic: 'Balancing Clash',
      patient: 'Opposite Clash',
    } satisfies DualTerm,
  },
  stageLabels: {
    incisalGuidance: {
      academic: 'Incisal Guidance (IG)',
      patient: 'Front Tooth Slope',
    } satisfies DualTerm,
    occlusalPlane: {
      academic: 'Occlusal Plane (OP)',
      patient: 'Bite Line',
    } satisfies DualTerm,
    mandibularArch: {
      academic: 'Mandible (Drag ↔)',
      patient: 'Lower Jaw (Drag ↔)',
    } satisfies DualTerm,
    condylarGuidance: {
      academic: 'Condylar Guidance (CG)',
      patient: 'Joint Track',
    } satisfies DualTerm,
    cuspInclination: {
      academic: 'Cusp Inclination (CH)',
      patient: 'Molar Cusp Angle',
    } satisfies DualTerm,
    christensenWedge: {
      academic: "Christensen's Wedge",
      patient: 'Back Tooth Gap',
    } satisfies DualTerm,
    posteriorContact: {
      academic: 'Posterior Contact',
      patient: 'Molar Contact',
    } satisfies DualTerm,
    curveOfSpee: {
      academic: 'Curve of Spee (CS)',
      patient: 'Arch Curve',
    } satisfies DualTerm,
    interferenceBadge: {
      academic: 'Interference Contact',
      patient: 'Molar Collision',
    } satisfies DualTerm,
    legendClearance: {
      academic: 'Disclusion',
      patient: 'Gap',
    } satisfies DualTerm,
    legendInterference: {
      academic: 'Interference',
      patient: 'Collision',
    } satisfies DualTerm,
    playSweep: {
      academic: 'Play protrusive sweep',
      patient: 'Play bite slide',
    } satisfies DualTerm,
    pauseSweep: {
      academic: 'Pause protrusive sweep',
      patient: 'Pause bite slide',
    } satisfies DualTerm,
    playLateralSweep: {
      academic: 'Play lateral excursion',
      patient: 'Play side-to-side slide',
    } satisfies DualTerm,
    pauseLateralSweep: {
      academic: 'Pause lateral excursion',
      patient: 'Pause side-to-side slide',
    } satisfies DualTerm,
    workingSideTag: {
      academic: 'Working (R)',
      patient: 'Chewing Side',
    } satisfies DualTerm,
    balancingSideTag: {
      academic: 'Balancing (L)',
      patient: 'Opposite Side',
    } satisfies DualTerm,
    workingCondyle: {
      academic: 'Laterotrusive Condyle',
      patient: 'Chewing-Side Joint',
    } satisfies DualTerm,
    canineGuidanceLeader: {
      academic: 'Canine Guidance (13/43)',
      patient: 'Eye Tooth Ramp',
    } satisfies DualTerm,
    workingClearanceLeader: {
      academic: 'Working Molar (16/46)',
      patient: 'Chewing-Side Molar',
    } satisfies DualTerm,
    mandibularShiftLeader: {
      academic: 'Lateral Shift (Drag ↔)',
      patient: 'Lower Jaw (Drag ↔)',
    } satisfies DualTerm,
    balancingCondyle: {
      academic: 'Mediotrusive Condyle',
      patient: 'Opposite-Side Joint',
    } satisfies DualTerm,
    bennettAngleLeader: {
      academic: 'Bennett Angle (β)',
      patient: 'Joint Side Angle',
    } satisfies DualTerm,
    balancingClearanceLeader: {
      academic: 'Balancing Molar (26/36)',
      patient: 'Opposite-Side Molar',
    } satisfies DualTerm,
    balancingInterferenceBadge: {
      academic: 'Balancing Interference',
      patient: 'Opposite-Side Clash',
    } satisfies DualTerm,
    workingInterferenceBadge: {
      academic: 'Working Interference',
      patient: 'Chewing-Side Clash',
    } satisfies DualTerm,
    pinDeltaGap: {
      academic: 'Δ Gap',
      patient: 'Δ Space',
    } satisfies DualTerm,
    pinDeltaQuint: {
      academic: 'Δ Quint',
      patient: 'Δ Balance',
    } satisfies DualTerm,
    pinDeltaBal: {
      academic: 'Δ Bal.',
      patient: 'Δ Opp.',
    } satisfies DualTerm,
    pinDeltaExc: {
      academic: 'Δ Exc.',
      patient: 'Δ Slide',
    } satisfies DualTerm,
    bookmarksFrontal: {
      full: 'Full Frontal',
      working: 'Working Canine',
      balancing: 'Balancing Molar',
    },
  },
  patientSummary: {
    sagittalOptimal:
      'As your lower jaw slides forward, your front teeth and jaw joint smoothly separate the back molars so they do not grind. Drag the amber chin handle or slider to test how the protective gap opens.',
    sagittalInterference:
      'The back molars touch too early before the front teeth can guide them apart, acting like a seesaw on your bite. Increasing the front slope or flattening steep molar peaks restores a safe gap.',
    sagittalBalanced:
      'Your front and back teeth glide together evenly during forward motion. This shared contact helps keep full dentures seated and stable while chewing.',
    frontalOptimal:
      'When you chew to the right, your eye tooth gently lifts the opposite-side molars apart so they stay protected. Drag the chin handle sideways to watch both jaw joints and back teeth work together.',
    frontalInterference:
      'The opposite-side back molars collide during sideways chewing, lifting the eye tooth out of contact and straining the jaw joint. A steeper eye-tooth guide or gentler molar angle clears the clash.',
    frontalBalanced:
      'Both sides glide smoothly together without harsh collisions. Keep side-to-side forces gentle and evenly distributed across your teeth.',
  },
  formulas: {
    hanauDelta: 'Hanau Quint Balance (Δ)',
    posteriorClearance: 'Posterior Clearance',
    effectiveBalSlope: 'Effective Balancing Slope (θ_bal)',
    balancingClearance: 'Balancing Molar Clearance',
    workingClearance: 'Working Molar Clearance',
  },
  pearls: {
    quintSummary: {
      academic:
        "Thielemann's Quint balances anterior + condylar guidance against posterior cusp height, occlusal plane tilt, and Curve of Spee.",
      patient:
        'Five angles work together during a forward bite: the jaw joint slope and front teeth compete against the back molar shapes and arch curve.',
    } satisfies DualTerm,
    christensenActive: {
      academic:
        "Christensen's phenomenon opens a posterior wedge gap as guiding slopes exceed compensating factors.",
      patient:
        'Because your front teeth and joint slope downward faster than your molars tilt, a clean protective gap opens between the back teeth.',
    } satisfies DualTerm,
    interferenceActive: {
      academic:
        'Steep posterior cusps and Curve of Spee outpace anterior guidance, creating a posterior fulcrum that lifts the anterior guide.',
      patient:
        'The back molars collide before the front teeth can separate them, acting like a seesaw that pries the front bite open.',
    } satisfies DualTerm,
    schemeCanine: {
      academic:
        'Canine-Guided goal: immediate posterior disclusion (>= 0.8 mm) to shield molars from lateral/protrusive shear.',
      patient:
        'Front-Guided goal: keep at least 0.8 mm of space between back teeth during movement so molars do not grind.',
    } satisfies DualTerm,
    schemeGroup: {
      academic:
        'Group Function goal: controlled sharing with mild clearance (0.2–1.2 mm) avoiding both premature contact and excessive drop.',
      patient:
        'Shared Side goal: gentle, controlled separation (0.2–1.2 mm) without colliding or opening too wide.',
    } satisfies DualTerm,
    schemeBalanced: {
      academic:
        'Bilateral Balanced goal: maintain near-zero clearance (|gap| <= 0.35 mm) to prevent complete denture tipping.',
      patient:
        'Evenly Balanced goal: keep back and front teeth gliding together (within 0.35 mm) so full dentures stay seated.',
    } satisfies DualTerm,
    lateralSummary: {
      academic:
        'During right lateral excursion, the mediotrusive (left) condyle translates downward, forward, and medially along the Bennett angle (β), increasing effective balancing cusp inclination (θ_bal = CH + 0.45·β).',
      patient:
        'When your jaw moves sideways to chew, the opposite-side joint slides inward and downward. A wider inward joint angle makes opposite-side molar peaks sweep closer together.',
    } satisfies DualTerm,
    lateralHealthy: {
      academic:
        'Working canine guidance and mediotrusive condylar drop outpace θ_bal, discluding non-working molars cleanly without fulcrum leverage.',
      patient:
        'Your chewing-side eye tooth and jaw joint slope guide the back teeth cleanly apart, protecting molars from sideways grinding.',
    } satisfies DualTerm,
    lateralBalancingInterference: {
      academic:
        'Balancing-side interference (26/36): a steep Bennett angle and high cusp inclination create a non-working fulcrum that lifts the working canine out of contact—a classic trigger for myofascial pain and cusp fracture.',
      patient:
        'Opposite-side clash: the molars on the non-chewing side hit first and act like a fulcrum, lifting your eye tooth apart and overloading the jaw joint.',
    } satisfies DualTerm,
    lateralWorkingInterference: {
      academic:
        'Working-side molar cusps exceed the canine ramp slope, shifting load onto working posterior teeth.',
      patient:
        'Chewing-side back teeth catch before the eye tooth can lift them clear.',
    } satisfies DualTerm,
  },
  viewer3d: {
    simulatedContactsNotice: {
      academic: 'Simulated occlusal contacts & clearance zones — educational model only',
      patient: 'Simulated tooth contact guide — educational illustration only',
    } satisfies DualTerm,
    simulatedContactLegend: {
      academic: 'Simulated Guiding Contact',
      patient: 'Simulated Bite Contact',
    } satisfies DualTerm,
    christensenGapLegend: {
      academic: "Disclusion / Christensen's Gap",
      patient: 'Protective Tooth Gap',
    } satisfies DualTerm,
    interferenceLegend: {
      academic: 'Occlusal Interference',
      patient: 'Premature Clash',
    } satisfies DualTerm,
  },
};

export type OcclusionI18n = typeof occlusionEn;
