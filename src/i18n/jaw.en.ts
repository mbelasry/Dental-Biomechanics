import type { DualTerm } from '../engine/types';

export const jawEn = {
  title: {
    academic: 'TMJ Kinematics & Articular Disc Dynamics',
    patient: 'How Your Jaw Joint Opens & Slides',
  } satisfies DualTerm,
  badge: {
    academic: 'Sagittal Condylar View',
    patient: 'Jaw Joint Motion',
  } satisfies DualTerm,
  controls: {
    rotation: {
      academic: 'Opening Angle',
      patient: 'Mouth Opening Angle',
    } satisfies DualTerm,
    coupleTranslation: {
      academic: 'Couple Condylar Translation',
      patient: 'Auto-Slide Joint Forward',
    } satisfies DualTerm,
    coupleOn: {
      academic: 'Coupled',
      patient: 'Auto',
    } satisfies DualTerm,
    coupleOff: {
      academic: 'Manual',
      patient: 'Manual',
    } satisfies DualTerm,
    translation: {
      academic: 'Condylar Translation',
      patient: 'Joint Forward Slide',
    } satisfies DualTerm,
    protrusion: {
      academic: 'Protrusion / Retrusion',
      patient: 'Forward / Back Shift',
    } satisfies DualTerm,
    musclesSection: {
      academic: 'Masticatory Muscle Activation',
      patient: 'Jaw Muscle Effort',
    } satisfies DualTerm,
    masseter: {
      academic: 'Masseter',
      patient: 'Cheek Clench Muscle',
    } satisfies DualTerm,
    temporalis: {
      academic: 'Temporalis',
      patient: 'Temple Muscle',
    } satisfies DualTerm,
    lateralPterygoid: {
      academic: 'Lateral Pterygoid',
      patient: 'Forward Slide Muscle',
    } satisfies DualTerm,
    discState: {
      academic: 'Articular Disc State',
      patient: 'Joint Cushion Status',
    } satisfies DualTerm,
    healthy: {
      academic: 'Healthy Disc',
      patient: 'Healthy Joint',
    } satisfies DualTerm,
    ddwr: {
      academic: 'Click (DDwR)',
      patient: 'Clicking Joint',
    } satisfies DualTerm,
    closedLock: {
      academic: 'Closed Lock',
      patient: 'Locked Joint',
    } satisfies DualTerm,
  },
  readouts: {
    opening: {
      academic: 'Interincisal Opening',
      patient: 'Mouth Opening',
    } satisfies DualTerm,
    hingeShare: {
      academic: 'Hinge / Slide Split',
      patient: 'Turn / Slide Split',
    } satisfies DualTerm,
    discStatus: {
      academic: 'Disc Status',
      patient: 'Cushion Status',
    } satisfies DualTerm,
    posseltPhase: {
      academic: 'Posselt Phase',
      patient: 'Motion Phase',
    } satisfies DualTerm,
  },
  discStatusBadges: {
    healthy: {
      academic: 'Centered',
      patient: 'Centered',
    } satisfies DualTerm,
    displaced: {
      academic: 'Ant. Displaced',
      patient: 'Slipped Forward',
    } satisfies DualTerm,
    click: {
      academic: 'CLICK — Recapture',
      patient: 'CLICK — Snaps Back',
    } satisfies DualTerm,
    recaptured: {
      academic: 'Recaptured',
      patient: 'Back in Place',
    } satisfies DualTerm,
    locked: {
      academic: 'Locked (Ant.)',
      patient: 'Stuck Forward',
    } satisfies DualTerm,
  },
  phaseLabels: {
    rest: {
      academic: 'ICP Rest',
      patient: 'Closed Rest',
    } satisfies DualTerm,
    hinge: {
      academic: 'Pure Hinge',
      patient: 'Hinge Turn',
    } satisfies DualTerm,
    translation: {
      academic: 'Translation',
      patient: 'Turn + Slide',
    } satisfies DualTerm,
    protrusion: {
      academic: 'Protrusion',
      patient: 'Forward Slide',
    } satisfies DualTerm,
    locked: {
      academic: 'Locked ≤ 16°',
      patient: 'Locked Joint',
    } satisfies DualTerm,
  },
  stage: {
    clickCallout: {
      academic: 'CLICK — Disc Recaptured',
      patient: 'CLICK — Cushion Snaps Back',
    } satisfies DualTerm,
    dragChinHint: {
      academic: 'Drag chin to open / close',
      patient: 'Drag chin up or down',
    } satisfies DualTerm,
    dragCondyleHint: {
      academic: 'Drag condyle along eminence',
      patient: 'Drag joint ball along slope',
    } satisfies DualTerm,
    posseltTitle: {
      academic: "Posselt's Envelope",
      patient: 'Jaw Motion Map',
    } satisfies DualTerm,
    posseltLegend: {
      icp: 'ICP',
      cr: 'CR',
      hingeEnd: 'H',
      maxOpen: 'MO',
      maxProtrusion: 'MP',
    },
    legend: {
      discHealthy: {
        academic: 'Healthy disc',
        patient: 'Healthy cushion',
      } satisfies DualTerm,
      discDisplaced: {
        academic: 'Displaced / Click',
        patient: 'Slipped / Click',
      } satisfies DualTerm,
      discLocked: {
        academic: 'Closed lock',
        patient: 'Locked cushion',
      } satisfies DualTerm,
      muscles: {
        academic: 'Muscle vectors',
        patient: 'Muscle pull',
      } satisfies DualTerm,
    },
    pinDeltas: {
      opening: {
        academic: 'Δ Open',
        patient: 'Δ Open',
      } satisfies DualTerm,
      translation: {
        academic: 'Δ Trans.',
        patient: 'Δ Slide',
      } satisfies DualTerm,
      refALabel: 'Ref A',
    },
  },
  labels: {
    glenoidFossa: {
      academic: 'Glenoid fossa',
      patient: 'Joint socket',
    } satisfies DualTerm,
    articularEminence: {
      academic: 'Articular eminence',
      patient: 'Joint slope',
    } satisfies DualTerm,
    condyle: {
      academic: 'Mandibular condyle',
      patient: 'Jaw joint ball',
    } satisfies DualTerm,
    articularDisc: {
      academic: 'Articular disc',
      patient: 'Joint cushion',
    } satisfies DualTerm,
    retrodiscalZone: {
      academic: 'Bilaminar zone',
      patient: 'Rear ligament',
    } satisfies DualTerm,
    masseter: {
      academic: 'Masseter',
      patient: 'Cheek muscle',
    } satisfies DualTerm,
    temporalis: {
      academic: 'Temporalis',
      patient: 'Temple muscle',
    } satisfies DualTerm,
    lateralPterygoid: {
      academic: 'Lat. pterygoid',
      patient: 'Slide muscle',
    } satisfies DualTerm,
    lowerIncisor: {
      academic: 'Mandibular incisor',
      patient: 'Lower front tooth',
    } satisfies DualTerm,
  },
  camera: {
    title: {
      academic: 'Live Webcam Tracking',
      patient: 'Live Camera Mirror',
    } satisfies DualTerm,
    privacyBadge: {
      academic: 'On-Device Only',
      patient: 'On-Device Only',
    } satisfies DualTerm,
    enable: {
      academic: 'Enable Camera',
      patient: 'Enable Camera',
    } satisfies DualTerm,
    stop: {
      academic: 'Stop Camera',
      patient: 'Stop Camera',
    } satisfies DualTerm,
    calibrate: {
      academic: 'Calibrate Closed',
      patient: 'Set Closed Rest',
    } satisfies DualTerm,
    calibrated: {
      academic: 'Calibrated',
      patient: 'Calibrated',
    } satisfies DualTerm,
    loading: {
      academic: 'Loading on-device face tracker…',
      patient: 'Starting private face tracker…',
    } satisfies DualTerm,
    errorPermission: {
      academic: 'Camera permission was denied. Allow webcam access in browser settings or use sliders.',
      patient: 'Camera permission denied. Allow access in your browser or drag the jaw directly.',
    } satisfies DualTerm,
    errorNoCamera: {
      academic: 'No webcam detected on this device. Use the stage handle or sliders instead.',
      patient: 'No camera found on this device. You can drag the jaw or use the sliders instead.',
    } satisfies DualTerm,
    errorLoad: {
      academic: 'Could not load on-device MediaPipe assets (offline or blocked CDN).',
      patient: 'Unable to load the face tracker offline. Sliders and stage drag still work.',
    } satisfies DualTerm,
    errorGeneric: {
      academic: 'Unable to start webcam tracking.',
      patient: 'Could not start camera tracking.',
    } satisfies DualTerm,
    apertureLabel: {
      academic: 'Aperture',
      patient: 'Opening',
    } satisfies DualTerm,
  },
  pearl: {
    academic:
      'Normal opening begins with pure condylar hinge rotation (0–12°) in the inferior joint space before translational sliding down the articular eminence predominates.',
    patient:
      'Opening your mouth starts as a simple hinge turn, then the jaw joint glides smoothly forward on a cushion disc to let you open wide.',
  } satisfies DualTerm,
  pearls: {
    locked: {
      academic:
        'Closed Lock (DDwoR): the anteriorly displaced, folded disc blocks condylar translation above 3.0 mm and caps rotation at 16°, keeping hinge share > 85% and limiting opening below 29 mm.',
      patient:
        'Locked Joint: the joint cushion is stuck in front of the ball, stopping it from sliding forward down the slope. Your jaw can only hinge partly open.',
    } satisfies DualTerm,
    clickZone: {
      academic:
        'Click Zone (20–23 mm): the condylar head snaps past the thickened posterior band of the anteriorly displaced disc, producing an audible click as the disc recaptures.',
      patient:
        'Clicking Point (20–23 mm): as the jaw slides forward, the joint ball pops back onto its slipped cushion, creating the classic TMJ click.',
    } satisfies DualTerm,
    recaptured: {
      academic:
        'Disc Recaptured (> 23 mm): once the condyle seats back under the biconcave intermediate zone, full translational slide along the eminence is restored.',
      patient:
        'Cushion Back in Place: now that the ball has popped back onto its cushion, the jaw can glide smoothly to full opening.',
    } satisfies DualTerm,
    ddwrPreClick: {
      academic:
        'Anterior Disc Displacement with Reduction (DDwR): below 20 mm opening, the disc sits 38° anterior to the condyle; continue opening past 20 mm to trigger recapture.',
      patient:
        'Before the Click: the joint cushion is resting slightly in front of the ball. Open past 20 mm to watch it snap back into place.',
    } satisfies DualTerm,
    pureHinge: {
      academic:
        'Phase 1 Pure Hinge (0–12°): rotation occurs purely in the lower (condyle–disc) compartment around the terminal hinge axis with 0 mm translation.',
      patient:
        'Early Hinge Phase: during the first 12° of opening, the jaw turns like a door hinge without sliding forward yet.',
    } satisfies DualTerm,
    translation: {
      academic:
        'Phase 2 Coupled Translation (> 12°): the lateral pterygoid pulls the condyle–disc complex anteriorly and inferiorly down the sigmoidal articular eminence to reach full opening.',
      patient:
        'Wide Opening Slide: past 12°, your forward slide muscle pulls the ball and cushion down the joint slope so you can open wide.',
    } satisfies DualTerm,
    protrusion: {
      academic:
        'Anterior Protrusion: the condyles translate forward along the eminence with minimal rotation, tracing the superior border of Posselt’s envelope.',
      patient:
        'Forward Jaw Slide: jutting the chin forward slides the joint ball down the slope while keeping the teeth nearly closed.',
    } satisfies DualTerm,
    uncoupled: {
      academic:
        'Manual Translation Mode: condylar slide is decoupled from rotation, allowing independent exploration of how eminence translation shifts the incisal path.',
      patient:
        'Manual Slide Mode: you can move the joint slide separately from mouth opening to see how each motion contributes.',
    } satisfies DualTerm,
  },
  patientSummary: {
    healthy:
      'Your jaw joint cushion sits smoothly between the bones as you open and close. First the joint turns like a gentle hinge, then it glides forward so you can open comfortably wide.',
    ddwr:
      'The joint cushion rests slightly ahead of the ball when your teeth are together. As you open wider past 20 mm, the ball slides forward and gently meets the cushion again.',
    clickZone:
      'Right here around 20–23 mm of opening, the joint ball steps back onto its cushion, causing a brief click. Once seated, your jaw can continue opening smoothly.',
    recaptured:
      'Your joint cushion has snapped back into its centered position above the ball. From this point onward, your jaw glides forward smoothly to full opening.',
    closedLock:
      'The cushion is currently tucked in front of the joint ball and blocks the forward glide. Because only the hinge motion remains free, opening is temporarily limited until the joint relaxes or is guided.',
  },
  formulas: {
    openingLabel: 'Interincisal Opening',
    translationLabel: 'Two-Phase Condylar Translation',
    hingeShareLabel: 'Hinge / Slide Share',
    phase1Note: 'Phase 1 hinge',
    manualNote: 'Manual',
  },
  viewer3d: {
    simulatedNotice: {
      academic: '3D Kinematic Simulation · Hinge-to-Translation & Disc Model',
      patient: 'Simulated 3D jaw motion · Joint cushion & slide model',
    } satisfies DualTerm,
    maxillaLayer: {
      academic: 'Maxilla & Cranial Base',
      patient: 'Upper Jaw Bone',
    } satisfies DualTerm,
    mandibleLayer: {
      academic: 'Articulated Mandible',
      patient: 'Lower Jaw Bone',
    } satisfies DualTerm,
    discLayer: {
      academic: 'Articular Discs (Procedural)',
      patient: 'Joint Cushions',
    } satisfies DualTerm,
    pathLayer: {
      academic: 'Condylar Path & Eminence',
      patient: 'Joint Glide Path',
    } satisfies DualTerm,
    labels: {
      condyle: {
        academic: 'Condyle',
        patient: 'Joint Ball',
      } satisfies DualTerm,
      disc: {
        academic: 'Disc',
        patient: 'Cushion',
      } satisfies DualTerm,
      eminence: {
        academic: 'Eminence',
        patient: 'Joint Slope',
      } satisfies DualTerm,
    },
  },
};

export type JawI18n = typeof jawEn;
