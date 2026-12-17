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
  },
};

export type OcclusionI18n = typeof occlusionEn;
