import type { DualTerm } from '../engine/types';
import { bracketEn } from './bracket.en';
import { jawEn } from './jaw.en';
import { occlusionEn } from './occlusion.en';
import { atlasEn } from './atlas.en';

export const en = {
  shell: {
    brand: 'dental.biomech',
    modules: {
      bracket: {
        label: 'Bracket Live',
        subtitle: {
          academic: 'Orthodontic Mechanics',
          patient: 'Braces & Bone',
        } satisfies DualTerm,
      },
      jaw: {
        label: 'Jaw Live',
        subtitle: {
          academic: 'TMJ Kinematics',
          patient: 'Jaw Joint',
        } satisfies DualTerm,
      },
      occlusion: {
        label: 'Occlusion Live',
        subtitle: {
          academic: "Hanau's Quint",
          patient: 'Bite Balance',
        } satisfies DualTerm,
      },
      atlas: {
        label: 'Atlas Live',
        subtitle: {
          academic: '32-Tooth Nomenclature',
          patient: 'Tooth Map',
        } satisfies DualTerm,
      },
    },
    home: {
      eyebrow: 'Interactive Dental Biomechanics',
      headline: {
        academic: 'Tactile 3D & 2D specimens for dental biomechanics & clinical intuition.',
        patient: 'Understand how teeth move, how your jaw glides, and how your bite balances.',
      } satisfies DualTerm,
      lead: {
        academic:
          'Four precision sagittal and occlusal models built for dental students, residents, lecturers, and chairside communication. Drag vectors directly, inspect radiographs, and switch numbering standards — 100% locally in your browser.',
        patient:
          'Explore clear, interactive cross-sections of teeth, jaw joints, and biting mechanics. Zoom in like a map, switch views, and see cause-and-effect in real time — completely private on your device.',
      } satisfies DualTerm,
      specs: ['100% Client-Side', '3D CC BY / SA & 2D Views', 'Pure Biomechanics Engine', 'FDI · Universal · Palmer'],
      openSpecimen: 'Open Specimen',
      returnHome: 'Return to Home',
      cards: {
        bracket: {
          meta: '01 · ORTHODONTICS',
          summary: {
            academic: 'Force systems, apical C_res migration with bone loss, M/F ratio, C_rot, and colorblind-safe PDL stress profiles.',
            patient: 'See how braces move teeth, why bone height matters, and how pressure is balanced around the root.',
          } satisfies DualTerm,
        },
        jaw: {
          meta: '02 · TMJ KINEMATICS',
          summary: {
            academic: 'Two-phase hinge & condylar translation, DDwR click recapture, Closed Lock limits, Posselt envelope, and optional on-device webcam.',
            patient: 'Watch how the jaw hinge and cushion disc work during opening, clicking, or locking — even with your camera.',
          } satisfies DualTerm,
        },
        occlusion: {
          meta: '03 · PROSTHODONTICS',
          summary: {
            academic: "Hanau's Quint articulator, protrusive sweep, Christensen's phenomenon wedge, and posterior interference detection.",
            patient: 'See how front and back teeth guide your bite forward and prevent clashing back cusps.',
          } satisfies DualTerm,
        },
        atlas: {
          meta: '04 · DENTAL ATLAS',
          summary: {
            academic: 'Google-Maps-style 32-tooth permanent odontogram with live FDI, Universal (ADA), and Palmer conversion plus root morphology.',
            patient: 'Zoom into all 32 upper and lower teeth, learn their numbers and shapes, and inspect each tooth up close.',
          } satisfies DualTerm,
        },
      },
      footerAbout: {
        eyebrow: 'About This Atlas',
        title: {
          academic: 'Built for spatial clarity in dental education and chairside communication.',
          patient: 'Designed to make dental mechanics clear, visual, and intuitive.',
        } satisfies DualTerm,
        columns: [
          {
            heading: {
              academic: 'Target Audience',
              patient: 'Who It Is For',
            } satisfies DualTerm,
            body: {
              academic:
                'Dental students (years 3–6), orthodontic & prosthodontic residents, university lecturers projecting live cases, and clinicians explaining mechanics chairside.',
              patient:
                'Patients wanting to understand their treatment, students revising anatomy, and dentists explaining jaw or tooth movement clearly.',
            } satisfies DualTerm,
          },
          {
            heading: {
              academic: 'Deterministic Physics',
              patient: 'Live Cause & Effect',
            } satisfies DualTerm,
            body: {
              academic:
                'Every C_res shift, M/F ratio, TMJ hinge-to-translation transition, and Christensen wedge is computed deterministically in real time with zero pre-baked animations.',
              patient:
                'Every force arrow, jaw opening, and bite sweep recalculates immediately as you drag, so you can explore “what if” scenarios freely.',
            } satisfies DualTerm,
          },
          {
            heading: {
              academic: 'Zero-Friction & Local',
              patient: 'Private on Your Device',
            } satisfies DualTerm,
            body: {
              academic:
                'No login, no server, and no external telemetry. Optional webcam tracking in Jaw Live runs 100% on-device via WebAssembly.',
              patient:
                'No account required and nothing is uploaded. Even the optional camera mode stays strictly inside your browser.',
            } satisfies DualTerm,
          },
        ],
      },
      credits: {
        eyebrow: 'Open Anatomical Assets',
        title: 'Verified CC BY & CC BY-SA 3D Dental Models',
        bodyPartsAttribution:
          'BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI.',
        attribution:
          '3D tooth models © University of Dundee, School of Dentistry — licensed under Creative Commons Attribution (CC BY).',
        mandibleAttribution:
          'Mandible: NIH 3D entry 3DPX-016800 — licensed under CC BY 4.0.',
        licenseNote:
          'Bundled 3D assets use open Creative Commons licenses (CC BY-SA 2.1 Japan for BodyParts3D single-donor dentition & jaws; CC BY 4.0 for University of Dundee teeth and NIH 3D mandible). Zero CC BY-NC, CC BY-NC-SA, or NoAI assets.',
        viewCredits: 'View Asset Credits & License Registry',
      },
    },
    viewport: {
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      zoomReset: '100%',
      resetView: 'Fit view',
      panHint: 'Drag background to pan · Scroll to zoom',
      gestureHint: 'Drag amber handles to simulate · Scroll to zoom · Drag background to pan',
      dismissHint: 'Dismiss hint',
      styleLabel: 'View Style',
      layersLabel: 'Layers',
      viewModes: {
        label: 'Display Mode',
        modes: {
          '3d': '3D Anatomy',
          '2d': '2D Diagram',
          combined: 'Combined',
        },
        shortModes: {
          '3d': '3D',
          '2d': '2D',
          combined: 'Split',
        },
        webglUnavailable: 'WebGL unavailable — using 2D diagram fallback',
      },
      styles: {
        specimen: 'Specimen',
        radiograph: 'X-Ray',
        blueprint: 'Blueprint',
        focus: 'Vectors',
      },
      layers: {
        labels: 'Labels & Leaders',
        bone: 'Alveolar Bone',
        softTissue: 'Pulp / Soft Tissue',
        vectors: 'Vectors & Stress',
        grid: 'Millimeter Grid',
        reset: 'Show All',
      },
      bookmarks: {
        bracket: {
          full: 'Full Tooth',
          bracket: 'Bracket',
          apex: 'Apex & PDL',
        },
        jaw: {
          full: 'Full Jaw',
          tmj: 'TMJ Disc',
          incisors: 'Incisors',
        },
        occlusion: {
          full: 'Articulator',
          condyle: 'Condyle',
          molars: 'Molar Wedge',
        },
      },
    },
    viewer3d: {
      loading: 'Loading 3D anatomical specimen…',
      creditBadge: 'BodyParts3D (CC BY-SA 2.1 JP) · Univ. of Dundee (CC BY)',
      creditShort: 'BodyParts3D · Dundee',
      creditFull:
        'BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI. Complementary tooth models © University of Dundee, School of Dentistry — CC BY 4.0.',
      webglFallbackToast: 'WebGL unavailable — switched to 2D diagram',
      cameraPresetsLabel: 'Camera presets',
      cameraPresets: {
        frontal: 'Frontal',
        lateral: 'Lateral',
        occlusal: 'Occlusal',
        lingual: 'Lingual',
        reset: 'Reset',
      },
      toolsLabel: '3D Layers',
      simulatedBadge: 'Simulated',
    },
    terminology: {
      academic: 'Academic',
      patient: 'Patient',
      ariaLabel: 'Terminology mode',
    },
    language: {
      en: 'EN',
      fr: 'FR',
      ariaLabel: 'Language selector',
    },
    actions: {
      challenge: 'Quiz',
      share: 'Copy Link',
      qrCode: 'QR Code',
      sharePatient: 'Share Patient View',
      copied: 'Link Copied',
      toastCopied: 'Scenario link copied',
      toastExported: 'PNG snapshot exported',
      exportPng: 'Export PNG',
      fullscreen: 'Fullscreen stage',
      exitFullscreen: 'Exit fullscreen',
      reset: 'Reset',
      resetSlider: 'Reset to default',
      shortcuts: 'Keyboard shortcuts',
      close: 'Close',
    },
    shareQrModal: {
      title: 'Share Clinical Scenario',
      subtitle: 'Scan with a mobile device to open this exact specimen state instantly.',
      patientModeToggle: 'Open in Patient Mode',
      openInPatientBadge: 'Patient View',
      copyUrl: 'Copy URL',
      copied: 'Copied',
      downloadSvg: 'Download SVG',
      close: 'Close QR modal',
      privacyNote: '100% locally generated in your browser — zero server uploads.',
    },
    stage: {
      scaleLabel: '10 mm',
      presetsEmpty: 'Default State',
      pinReference: 'Pin Ref',
      unpinReference: 'Clear Ref',
      referencePinned: 'Reference A pinned',
    },
    challenges: {
      bannerTitle: {
        academic: 'Intuition Challenges',
        patient: 'Try It Yourself',
      } satisfies DualTerm,
      tabQuick: 'Quick Challenges (9)',
      tabExam: 'Clinical Cases (24)',
      moduleProgress: 'Module',
      totalProgress: 'Total',
      loadStart: 'Load Starting State',
      statusPass: 'Passed',
      statusInProgress: 'In Progress',
      close: 'Close challenges',
      exam: {
        student: 'Student',
        resident: 'Resident',
        timerStart: 'Start Timer',
        timerStop: 'Stop',
        hint: 'Hint',
        showHint: 'Show Hint',
        explanation: 'Clinical Rationale',
        streak: 'Streak',
        bestStreak: 'Best',
        score: 'Score',
        resetProgress: 'Reset Progress',
        nextCase: 'Next',
        prevCase: 'Prev',
        caseLabel: 'Case',
        completedLabel: 'Solved',
        loadCase: 'Load Case',
        allModulesProgress: 'All Cases',
      },
    },
    pedagogy: {
      clinicalInsight: {
        academic: 'Clinical Insight',
        patient: 'What This Means',
      } satisfies DualTerm,
      liveEquations: 'Live Equations',
      advancedSettings: 'Advanced Controls',
      patientSummaryLabel: 'Plain-Language Summary',
    },
    shortcutsModal: {
      title: 'Keyboard Shortcuts',
      subtitle: 'Quick navigation & precision control',
      items: [
        { keys: '1 – 4', desc: 'Switch module (Bracket, Jaw, Occlusion, Atlas)' },
        { keys: 'H', desc: 'Return to Home gallery' },
        { keys: '+ / −', desc: 'Zoom in / out on specimen' },
        { keys: '0', desc: 'Fit / Reset camera view' },
        { keys: 'F', desc: 'Toggle fullscreen stage' },
        { keys: 'R', desc: 'Reset active module parameters' },
        { keys: 'Shift + Arrow', desc: 'Fine-tune focused slider (0.1 step)' },
        { keys: '?', desc: 'Toggle this shortcuts guide' },
      ],
    },
    disclaimer:
      'Dental Biomechanics Live — Interactive teaching model for biomechanical intuition — not a clinical diagnostic or measuring device. Runs 100% locally in your browser.',
  },
  bracket: bracketEn,
  jaw: jawEn,
  occlusion: occlusionEn,
  atlas: atlasEn,
};

export type AppDictionary = typeof en;
