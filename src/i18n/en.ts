import type { DualTerm, ModuleId } from '../engine/types';
import { bracketEn } from './bracket.en';
import { jawEn } from './jaw.en';
import { occlusionEn } from './occlusion.en';
import { atlasEn } from './atlas.en';

export interface LandingModuleShowcaseItem {
  id: ModuleId;
  tabLabel: string;
  badge: string;
  title: DualTerm;
  bullets: DualTerm[];
  cta: string;
  image: string;
  imageAlt: string;
}

export interface LandingDictionary {
  nav: {
    platform: string;
    modules: string;
    about: string;
    contact: string;
    openPlatform: string;
  };
  hero: {
    eyebrow: string;
    headlineStart: string;
    headlineAccent: string;
    headlineEnd: string;
    supportingCopy: DualTerm;
    primaryCta: string;
    secondaryCta: string;
    supportingLine: string;
    posterImage: '/images/landing/hero-dental-arch.jpeg';
    posterAlt: string;
    modes: {
      studio: string;
      interactive3d: string;
      resetView: string;
      loading3d: string;
    };
    specimen: {
      caption: string;
      dragHint: string;
      pauseMotion: string;
      resumeMotion: string;
      open3d: string;
      hotspots: Array<{
        id: ModuleId;
        x: number;
        y: number;
        align: 'left' | 'right';
        code: string;
        label: DualTerm;
        moduleLabel: string;
      }>;
    };
    metrics: Array<{
      index: string;
      value: string;
      sub: string;
    }>;
  };
  platform: {
    eyebrow: string;
    title: string;
    tablistLabel: string;
    modules: Record<ModuleId, LandingModuleShowcaseItem>;
    capabilities: Array<{
      eyebrow: string;
      title: string;
      body: string;
      icon: 'vector' | 'layers';
    }>;
  };
  editorialGrid: {
    eyebrow: string;
    title: string;
    lead: string;
    exploreCta: string;
    bottomNote: string;
    launchStudioCta: string;
    cards: Array<{
      key: string;
      targetModule: ModuleId;
      span: 'lg:col-span-7' | 'lg:col-span-5' | 'lg:col-span-6';
      heightClass: string;
      meta: string;
      title: string;
      body: DualTerm;
      image: string;
      imageAlt: string;
    }>;
  };
  audience: {
    eyebrow: string;
    title: string;
    lead: string;
    columns: Array<{
      index: string;
      title: string;
      bullets: string[];
      cta: string;
      targetModule: ModuleId;
    }>;
  };
  guidance: {
    eyebrow: string;
    title: string;
    body: string;
    cta: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    lead: string;
    cta: string;
    contactHeading: string;
    contactBody: string;
    items: Array<{ q: string; a: string }>;
  };
  finalCta: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    body: string;
    cta: string;
  };
  footer: {
    tagline: string;
    modulesHeading: string;
    platformHeading: string;
    aboutHeading: string;
    contactHeading: string;
    contactEmail: string;
    contactLinkedinUrl: string;
    contactLinkedinLabel: string;
    links: {
      visualization3d: string;
      forceEngine: string;
      forEducators: string;
      faq: string;
      assetCredits: string;
    };
    disclaimer: string;
    copyright: string;
    signature: string;
  };
}

const landingEn: LandingDictionary = {
  nav: {
    platform: 'Platform',
    modules: 'Modules',
    about: 'About',
    contact: 'Contact',
    openPlatform: 'Open Platform ↗',
  },
  hero: {
    eyebrow: '3D DENTAL SCIENCE & SIMULATION',
    headlineStart: 'See dental ',
    headlineAccent: 'anatomy & motion',
    headlineEnd: ' in 3D',
    supportingCopy: {
      academic:
        'Explore dental morphology, orthodontic force vectors, TMJ kinematics, and occlusal articulation in one scientific visualization environment.',
      patient:
        'Explore realistic dental anatomy, how teeth respond to gentle forces, how your jaw glides, and how your bite balances in one interactive space.',
    },
    primaryCta: 'Explore the Platform →',
    secondaryCta: 'Discover Modules',
    supportingLine: 'EXPLORE · VISUALIZE · UNDERSTAND',
    posterImage: '/images/landing/hero-dental-arch.jpeg',
    posterAlt: '3D human maxillary and mandibular dental arches on a warm porcelain studio surface',
    modes: {
      studio: 'Studio View',
      interactive3d: 'Interactive 3D',
      resetView: 'Reset view',
      loading3d: 'Loading 3D specimen…',
    },
    specimen: {
      caption: 'DentaMotion study specimen',
      dragHint: 'Tilt or drag to inspect',
      pauseMotion: 'Pause ambient motion',
      resumeMotion: 'Resume ambient motion',
      open3d: 'DentaAtlas 3D',
      hotspots: [
        {
          id: 'atlas',
          x: 37,
          y: 52,
          align: 'left',
          code: '01 · CROWNS',
          label: {
            academic: 'Enamel & maxillary morphology',
            patient: 'Tooth shape & enamel',
          },
          moduleLabel: 'DentaAtlas',
        },
        {
          id: 'bracket',
          x: 52,
          y: 78,
          align: 'left',
          code: '02 · BONE SUPPORT',
          label: {
            academic: 'Alveolar bone & roots',
            patient: 'Supporting bone & roots',
          },
          moduleLabel: 'OrthoMotion',
        },
        {
          id: 'jaw',
          x: 84,
          y: 36,
          align: 'right',
          code: '03 · TMJ',
          label: {
            academic: 'Mandibular condyle',
            patient: 'Jaw joint hinge',
          },
          moduleLabel: 'JawMotion',
        },
      ],
    },
    metrics: [
      {
        index: '01 · MORPHOLOGY',
        value: '52 Anatomical Teeth',
        sub: '32 permanent & 20 primary teeth',
      },
      {
        index: '02 · ARCHITECTURE',
        value: '4 Specialized Modules',
        sub: 'Anatomy, ortho, TMJ & occlusion',
      },
      {
        index: '03 · MECHANICS',
        value: 'Force Vectors & Kinematics',
        sub: 'Interactive 2D & 3D educational models',
      },
      {
        index: '04 · ACCESS',
        value: '100% Browser-Based',
        sub: 'Client-side, zero account needed',
      },
    ],
  },
  platform: {
    eyebrow: 'UNIFIED PLATFORM',
    title: 'Everything you need, in one platform',
    tablistLabel: 'Platform modules',
    modules: {
      atlas: {
        id: 'atlas',
        tabLabel: 'DentaAtlas',
        badge: 'DENTAATLAS · ANATOMY',
        title: {
          academic: 'Explore dental morphology & nomenclature in 3D',
          patient: 'Explore every tooth inside and out',
        },
        bullets: [
          {
            academic: 'Inspect 32 permanent and 20 primary teeth with enamel, dentin, pulp, and root anatomy',
            patient: 'Explore all 32 adult and 20 baby teeth, from outer enamel down to the roots',
          },
          {
            academic: 'Switch seamlessly between FDI (ISO 3950), Universal (ADA), and Palmer notations',
            patient: 'Understand tooth numbering systems clearly across upper and lower arches',
          },
          {
            academic: 'Explore cusps, fossae, root canals, and eruption ages in 3D or odontogram views',
            patient: 'Inspect chewing bumps, root shapes, and when each tooth grows in',
          },
          {
            academic: 'Cross-section internal tooth layers and launch compatible teeth in OrthoMotion',
            patient: 'Look inside a single tooth and test orthodontic forces on matching teeth',
          },
        ],
        cta: 'Open DentaAtlas →',
        image: '/images/landing/dentaatlas-preview.jpeg',
        imageAlt: 'DentaAtlas anatomical tooth cross-section showing enamel, dentin, pulp, and roots',
      },
      bracket: {
        id: 'bracket',
        tabLabel: 'OrthoMotion',
        badge: 'ORTHOMOTION · BIOMECHANICS',
        title: {
          academic: 'Visualize orthodontic force vectors & moments',
          patient: 'See how braces & aligners guide tooth movement',
        },
        bullets: [
          {
            academic: 'Simulate bracket, TAD/mini-implant, and clear aligner force systems',
            patient: 'See how braces, mini-implants, and aligners apply directional force',
          },
          {
            academic: 'Observe Center of Resistance (C_res) apical shift with alveolar bone loss',
            patient: 'Understand why gum and bone height change how a tooth responds to pressure',
          },
          {
            academic: 'Compare tipping, bodily translation, and root torque via moment-to-force (M/F) ratios',
            patient: 'Watch how force and rotation balance between tilting and sliding a tooth',
          },
          {
            academic: 'Visualize educational PDL compression and tension profiles in 2D and 3D',
            patient: 'See where gentle pressure and stretch appear around the root',
          },
        ],
        cta: 'Open OrthoMotion →',
        image: '/images/landing/orthomotion-preview.jpeg',
        imageAlt: 'OrthoMotion orthodontic bracket and biomechanical force vector model',
      },
      jaw: {
        id: 'jaw',
        tabLabel: 'JawMotion',
        badge: 'JAWMOTION · KINEMATICS',
        title: {
          academic: 'Analyze TMJ & mandibular movement paths',
          patient: 'Watch how your jaw joint hinges and slides',
        },
        bullets: [
          {
            academic: 'Observe two-phase condylar hinge rotation and translation along the articular eminence',
            patient: 'Watch how the jaw joint rotates first and then slides forward as you open',
          },
          {
            academic: 'Compare Healthy disc, Disc Displacement with Reduction (DDwR), and Closed Lock states',
            patient: 'Explore normal disc gliding, joint clicking, and limited opening',
          },
          {
            academic: 'Track mandibular motion on Posselt’s sagittal envelope of motion',
            patient: 'Follow the full range of jaw opening and forward movement',
          },
          {
            academic: 'Optionally drive opening in real time with on-device webcam tracking',
            patient: 'Optionally test jaw opening with your own camera — strictly on your device',
          },
        ],
        cta: 'Open JawMotion →',
        image: '/images/landing/jawmotion-preview.jpeg',
        imageAlt: 'JawMotion temporomandibular joint condyle and articular disc anatomy',
      },
      occlusion: {
        id: 'occlusion',
        tabLabel: 'OccluSim',
        badge: 'OCCLUSIM · OCCLUSION',
        title: {
          academic: 'Study occlusal guidance & articulation',
          patient: 'Understand how upper and lower teeth balance',
        },
        bullets: [
          {
            academic: 'Adjust Hanau’s Quint determinants on a virtual semi-adjustable articulator',
            patient: 'See how front teeth, back cusps, and jaw joint angles balance together',
          },
          {
            academic: 'Sweep protrusion and lateral excursions in sagittal and frontal views',
            patient: 'Slide the lower jaw forward and sideways to observe tooth guidance',
          },
          {
            academic: 'Compare Canine-Guided, Group Function, and Bilateral Balanced occlusal schemes',
            patient: 'Compare how different bite patterns protect back teeth during movement',
          },
          {
            academic: 'Visualize Christensen’s posterior clearance wedge and interference alerts',
            patient: 'Spot when back teeth separate cleanly or clash during gliding',
          },
        ],
        cta: 'Open OccluSim →',
        image: '/images/landing/occlusim-preview.jpeg',
        imageAlt: 'OccluSim opposing maxillary and mandibular arches showing occlusal articulation',
      },
    },
    capabilities: [
      {
        eyebrow: 'FORCE ENGINE',
        title: 'Deterministic biomechanical vectors',
        body: 'Adjust force magnitude, angulation, power arms, and bone height to observe tipping, torque, and bodily translation.',
        icon: 'vector',
      },
      {
        eyebrow: 'CROSS-SECTION & LAYERS',
        title: 'Internal morphology & tissue layers',
        body: 'Inspect enamel, dentin, pulp, alveolar bone, and articular disc relationships across synchronized 2D and 3D views.',
        icon: 'layers',
      },
    ],
  },
  editorialGrid: {
    eyebrow: 'SCIENTIFIC VISUALIZATION ENVIRONMENT',
    title: 'Dental anatomy & biomechanics modules',
    lead: 'From individual tooth morphology to mandibular kinematics: every core domain rendered for educational clarity.',
    exploreCta: 'EXPLORE →',
    bottomNote: 'ALL MODULES INCLUDED IN THE PLATFORM',
    launchStudioCta: 'Launch Interactive Studio →',
    cards: [
      {
        key: 'dentaatlas',
        targetModule: 'atlas',
        span: 'lg:col-span-7',
        heightClass: 'h-72',
        meta: 'MODULE 01 · MORPHOLOGY',
        title: 'DentaAtlas',
        body: {
          academic: '52 permanent and primary teeth, root morphology, and cross-sections in interactive 3D and odontogram views.',
          patient: 'Explore adult and baby teeth, tooth numbers, and root anatomy in 3D.',
        },
        image: '/images/landing/dentaatlas-preview.jpeg',
        imageAlt: 'DentaAtlas tooth cross-section, roots, and pulp chamber',
      },
      {
        key: 'orthomotion',
        targetModule: 'bracket',
        span: 'lg:col-span-5',
        heightClass: 'h-72',
        meta: 'MODULE 02 · BIOMECHANICS',
        title: 'OrthoMotion',
        body: {
          academic: 'Bracket, TAD, and aligner force vectors, Center of Resistance, M/F ratio, and torque.',
          patient: 'See how orthodontic force vectors tilt, slide, or rotate a tooth.',
        },
        image: '/images/landing/orthomotion-preview.jpeg',
        imageAlt: 'OrthoMotion brackets and orthodontic force vectors',
      },
      {
        key: 'jawmotion',
        targetModule: 'jaw',
        span: 'lg:col-span-5',
        heightClass: 'h-64',
        meta: 'MODULE 03 · KINEMATICS',
        title: 'JawMotion',
        body: {
          academic: 'TMJ condylar rotation, translation, disc reduction dynamics, and Posselt’s envelope.',
          patient: 'Follow how the jaw hinge and disc move during opening and closing.',
        },
        image: '/images/landing/jawmotion-preview.jpeg',
        imageAlt: 'JawMotion TMJ condyle and articular disc',
      },
      {
        key: 'occlusim',
        targetModule: 'occlusion',
        span: 'lg:col-span-7',
        heightClass: 'h-64',
        meta: 'MODULE 04 · OCCLUSION',
        title: 'OccluSim',
        body: {
          academic: 'Hanau’s Quint determinants, protrusive & lateral excursions, and posterior interference visualization.',
          patient: 'See how front and back teeth guide and protect your bite during movement.',
        },
        image: '/images/landing/occlusim-preview.jpeg',
        imageAlt: 'OccluSim opposing dental arch contacts and articulation',
      },
      {
        key: 'alveolarBone',
        targetModule: 'bracket',
        span: 'lg:col-span-6',
        heightClass: 'h-56',
        meta: 'ANATOMY SHOWCASE · ALVEOLAR BONE',
        title: 'Trabecular Bone & PDL Support',
        body: {
          academic: 'Cortical plate, trabecular bone loss mechanics, and periodontal ligament stress distribution.',
          patient: 'See how supporting bone height shapes how force travels along a tooth root.',
        },
        image: '/images/landing/alveolar-bone-preview.jpeg',
        imageAlt: 'Alveolar bone and trabecular bone cross-section supporting tooth roots',
      },
      {
        key: 'forceEngine',
        targetModule: 'occlusion',
        span: 'lg:col-span-6',
        heightClass: 'h-56',
        meta: 'TECHNOLOGY · FORCE VECTORS',
        title: 'Biomechanical Force Engine',
        body: {
          academic: 'Pure deterministic kinematics, mandibular loading axes, and synchronized 2D/3D overlays.',
          patient: 'Interactive cause-and-effect physics updated immediately as you explore.',
        },
        image: '/images/landing/force-vectors-preview.jpeg',
        imageAlt: 'Mandible and molar with biomechanical force vector overlays',
      },
    ],
  },
  audience: {
    eyebrow: 'DESIGNED FOR DENTAL SCIENCE EDUCATION',
    title: 'Built for dental students, educators, and clinicians',
    lead: 'Learn, teach, or demonstrate biomechanical principles with clarity.',
    columns: [
      {
        index: '01 · LEARN',
        title: 'Dental Students',
        bullets: [
          'Explore teeth, roots, and TMJ in interactive 3D and 2D',
          'Understand orthodontic force vectors and M/F ratios visually',
          'Practice with 24 clinical cases and 9 quick intuition challenges',
        ],
        cta: 'For dental students →',
        targetModule: 'atlas',
      },
      {
        index: '02 · TEACH',
        title: 'Dental Educators',
        bullets: [
          'Demonstrate live biomechanics directly in lectures',
          'Isolate tooth layers, bone levels, and movement phases',
          'Share exact scenario states via QR code or URL link',
        ],
        cta: 'For educators →',
        targetModule: 'bracket',
      },
      {
        index: '03 · PRACTICE',
        title: 'Clinicians & Researchers',
        bullets: [
          'Explain occlusion and TMJ motion clearly in Patient Mode',
          'Visualize orthodontic mechanics chairside with zero setup',
          'Reference 3D tooth & arch morphology across nomenclatures',
        ],
        cta: 'For professionals →',
        targetModule: 'occlusion',
      },
    ],
  },
  guidance: {
    eyebrow: 'SCIENTIFIC SIMULATION SUITE',
    title: 'Not sure which module to start with?',
    body: 'Begin with DentaAtlas for morphology or jump straight into OrthoMotion force vectors.',
    cta: 'Compare All 4 Modules →',
  },
  faq: {
    eyebrow: 'DOCUMENTATION',
    title: 'FAQ',
    lead: 'Key details about DentaMotion’s 3D anatomical models, simulation engine, and educational focus.',
    cta: 'Explore Platform',
    contactHeading: 'DIRECT CONTACT',
    contactBody: 'Academic questions, clinical feedback, or research collaboration.',
    items: [
      {
        q: 'What dental modules does DentaMotion include?',
        a: 'DentaMotion unifies four specialized modules: DentaAtlas for dental anatomy and nomenclature (52 permanent and primary teeth), OrthoMotion for orthodontic biomechanics, JawMotion for TMJ and mandibular kinematics, and OccluSim for dental occlusion and articulation.',
      },
      {
        q: 'How does OrthoMotion visualize biomechanical forces?',
        a: 'OrthoMotion computes deterministic force vectors, moments, Center of Resistance shifts, and educational PDL stress profiles directly from your parameters so students and clinicians can observe tipping, translation, and root torque.',
      },
      {
        q: 'Who is DentaMotion designed for?',
        a: 'It is built for dental students, university educators, researchers, and dental professionals seeking an interactive 3D and 2D educational complement to static textbooks, including a plain-language Patient Mode for chairside explanations.',
      },
      {
        q: 'Does it run directly in the browser without uploading data?',
        a: 'Yes. DentaMotion runs 100% locally in modern desktop and mobile browsers with zero login or server uploads. Even the optional webcam jaw-opening mode in JawMotion executes strictly on-device.',
      },
    ],
  },
  finalCta: {
    eyebrow: 'DENTAMOTION PLATFORM',
    titleStart: 'Explore a new dimension of ',
    titleAccent: 'dental science.',
    body: 'Anatomy, orthodontic biomechanics, TMJ kinematics, and occlusion in one unified 3D environment.',
    cta: 'Explore DentaMotion ↗',
  },
  footer: {
    tagline: '3D Dental Science & Simulation Platform. See Anatomy. Understand Motion.',
    modulesHeading: 'MODULES',
    platformHeading: 'PLATFORM',
    aboutHeading: 'ABOUT',
    contactHeading: 'CONTACT',
    contactEmail: 'MadBelasry@gmail.com',
    contactLinkedinUrl: 'https://www.linkedin.com/in/mbelasry',
    contactLinkedinLabel: 'LinkedIn · mbelasry',
    links: {
      visualization3d: '3D Visualization',
      forceEngine: 'Force Engine',
      forEducators: 'For Educators',
      faq: 'FAQ',
      assetCredits: '3D Asset Credits (CC BY / SA)',
    },
    disclaimer:
      'DentaMotion is an educational and visualization platform. It is not intended to provide a medical diagnosis or replace professional clinical judgment.',
    copyright: '© 2026 DENTAMOTION. ALL RIGHTS RESERVED.',
    signature: 'SEE ANATOMY. UNDERSTAND MOTION.',
  },
};

export const en = {
  shell: {
    brand: 'DentaMotion',
    modules: {
      bracket: {
        label: 'OrthoMotion',
        subtitle: {
          academic: 'Orthodontic Mechanics',
          patient: 'Braces & Bone',
        } satisfies DualTerm,
      },
      jaw: {
        label: 'JawMotion',
        subtitle: {
          academic: 'TMJ Kinematics',
          patient: 'Jaw Joint',
        } satisfies DualTerm,
      },
      occlusion: {
        label: 'OccluSim',
        subtitle: {
          academic: "Hanau's Quint",
          patient: 'Bite Balance',
        } satisfies DualTerm,
      },
      atlas: {
        label: 'DentaAtlas',
        subtitle: {
          academic: '52-Tooth Nomenclature',
          patient: 'Tooth Map',
        } satisfies DualTerm,
      },
    },
    home: {
      eyebrow: '3D Dental Science & Simulation',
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
            academic: 'Interactive 52-tooth permanent & primary odontogram with live FDI, Universal (ADA), and Palmer conversion plus root morphology.',
            patient: 'Zoom into all 32 adult and 20 baby teeth, learn their numbers and shapes, and inspect each tooth up close.',
          } satisfies DualTerm,
        },
      },
      footerAbout: {
        eyebrow: 'About DentaMotion',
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
                'No login, no server, and no external telemetry. Optional webcam tracking in JawMotion runs 100% on-device via WebAssembly.',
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
    landing: landingEn,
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
        { keys: '1 – 4', desc: 'Switch module (OrthoMotion, JawMotion, OccluSim, DentaAtlas)' },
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
      'DentaMotion — Interactive teaching model for biomechanical intuition — not a clinical diagnostic or measuring device. Runs 100% locally in your browser.',
  },
  bracket: bracketEn,
  jaw: jawEn,
  occlusion: occlusionEn,
  atlas: atlasEn,
};

export type AppDictionary = typeof en;
