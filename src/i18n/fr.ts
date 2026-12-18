import type { AppDictionary, LandingDictionary } from './en';
import { bracketFr } from './bracket.fr';
import { jawFr } from './jaw.fr';
import { occlusionFr } from './occlusion.fr';
import { atlasFr } from './atlas.fr';

const landingFr: LandingDictionary = {
  nav: {
    platform: 'Plateforme',
    modules: 'Modules',
    about: 'À propos',
    contact: 'Contact',
    openPlatform: 'Ouvrir la plateforme ↗',
  },
  hero: {
    eyebrow: 'SCIENCE DENTAIRE 3D & SIMULATION',
    headlineStart: 'Explorer l’anatomie et ',
    headlineAccent: 'le mouvement dentaire',
    headlineEnd: ' en 3D',
    supportingCopy: {
      academic:
        'Explorez la morphologie dentaire, les vecteurs de force orthodontiques, la cinématique de l’ATM et l’articulation occlusale dans un environnement scientifique unifié.',
      patient:
        'Explorez l’anatomie dentaire, la façon dont les dents répondent aux forces, le glissement de la mâchoire et l’équilibre occlusal dans un espace interactif clair.',
    },
    primaryCta: 'Explorer la plateforme →',
    secondaryCta: 'Découvrir les modules',
    supportingLine: 'EXPLORER · VISUALISER · COMPRENDRE',
    posterImage: '/images/landing/hero-dental-arch.jpeg',
    posterAlt: 'Arcades dentaires humaines maxillaire et mandibulaire en 3D sur fond porcelaine',
    modes: {
      studio: 'Vue Studio',
      interactive3d: '3D Interactif',
      resetView: 'Réinitialiser',
      loading3d: 'Chargement 3D…',
    },
    specimen: {
      caption: 'Spécimen d’étude DentaMotion',
      dragHint: 'Incliner ou glisser pour inspecter',
      pauseMotion: 'Mettre l’animation en pause',
      resumeMotion: 'Reprendre l’animation',
      open3d: 'DentaAtlas 3D',
      hotspots: [
        {
          id: 'atlas',
          x: 37,
          y: 52,
          align: 'left',
          code: '01 · COURONNES',
          label: {
            academic: 'Émail & morphologie maxillaire',
            patient: 'Forme des dents & émail',
          },
          moduleLabel: 'DentaAtlas',
        },
        {
          id: 'bracket',
          x: 52,
          y: 78,
          align: 'left',
          code: '02 · SUPPORT OSSEUX',
          label: {
            academic: 'Os alvéolaire & racines',
            patient: 'Os & racines dentaires',
          },
          moduleLabel: 'OrthoMotion',
        },
        {
          id: 'jaw',
          x: 84,
          y: 36,
          align: 'right',
          code: '03 · ATM',
          label: {
            academic: 'Condyle mandibulaire',
            patient: 'Articulation mâchoire',
          },
          moduleLabel: 'JawMotion',
        },
      ],
    },
    metrics: [
      {
        index: '01 · MORPHOLOGIE',
        value: '52 dents anatomiques',
        sub: '32 permanentes & 20 temporaires',
      },
      {
        index: '02 · ARCHITECTURE',
        value: '4 modules spécialisés',
        sub: 'Anatomie, ortho, ATM & occlusion',
      },
      {
        index: '03 · MÉCANIQUE',
        value: 'Vecteurs & cinématique',
        sub: 'Modèles pédagogiques 2D & 3D',
      },
      {
        index: '04 · ACCÈS',
        value: '100 % navigateur',
        sub: 'Calcul local, sans compte requis',
      },
    ],
  },
  platform: {
    eyebrow: 'PLATEFORME UNIFIÉE',
    title: 'Tout l’essentiel, réuni dans une seule plateforme',
    tablistLabel: 'Modules de la plateforme',
    modules: {
      atlas: {
        id: 'atlas',
        tabLabel: 'DentaAtlas',
        badge: 'DENTAATLAS · ANATOMIE',
        title: {
          academic: 'Explorer la morphologie & la nomenclature en 3D',
          patient: 'Explorer chaque dent de l’extérieur vers l’intérieur',
        },
        bullets: [
          {
            academic: 'Inspecter 32 dents permanentes et 20 temporaires : émail, dentine, pulpe et racines',
            patient: 'Découvrir les 32 dents adultes et 20 dents de lait, de l’émail jusqu’aux racines',
          },
          {
            academic: 'Basculer instantanément entre les notations FDI (ISO 3950), Universelle (ADA) et Palmer',
            patient: 'Comprendre la numérotation des dents du haut et du bas sans confusion',
          },
          {
            academic: 'Observer cuspides, fosses, canaux radiculaires et âges d’éruption en 3D ou odontogramme',
            patient: 'Visualiser les reliefs de mastication, la forme des racines et l’âge d’apparition',
          },
          {
            academic: 'Couper les couches internes et lancer les dents compatibles dans OrthoMotion',
            patient: 'Regarder à l’intérieur d’une dent et tester les forces sur les dents correspondantes',
          },
        ],
        cta: 'Ouvrir DentaAtlas →',
        image: '/images/landing/dentaatlas-preview.jpeg',
        imageAlt: 'Coupe anatomique DentaAtlas montrant émail, dentine, pulpe et racines',
      },
      bracket: {
        id: 'bracket',
        tabLabel: 'OrthoMotion',
        badge: 'ORTHOMOTION · BIOMÉCANIQUE',
        title: {
          academic: 'Visualiser les vecteurs de force & moments orthodontiques',
          patient: 'Voir comment bagues & aligneurs guident le déplacement dentaire',
        },
        bullets: [
          {
            academic: 'Simuler les systèmes de forces par bracket, minivis (TAD) et aligneur transparent',
            patient: 'Observer comment bagues, minivis et gouttières appliquent une force orientée',
          },
          {
            academic: 'Observer la migration apicale du Centre de Résistance (C_res) selon la hauteur osseuse',
            patient: 'Comprendre pourquoi la hauteur d’os influence la réaction d’une dent',
          },
          {
            academic: 'Comparer version, gression corporelle et torque radiculaire selon le rapport M/F',
            patient: 'Voir comment force et couple équilibrent l’inclinaison et le glissement',
          },
          {
            academic: 'Visualiser les profils pédagogiques de compression et tension du LPD en 2D et 3D',
            patient: 'Repérer les zones de pression et d’étirement autour de la racine',
          },
        ],
        cta: 'Ouvrir OrthoMotion →',
        image: '/images/landing/orthomotion-preview.jpeg',
        imageAlt: 'Modèle orthodontique OrthoMotion avec bracket et vecteurs de force',
      },
      jaw: {
        id: 'jaw',
        tabLabel: 'JawMotion',
        badge: 'JAWMOTION · CINÉMATIQUE',
        title: {
          academic: 'Analyser l’ATM & les trajectoires mandibulaires',
          patient: 'Observer comment l’articulation de la mâchoire pivote et glisse',
        },
        bullets: [
          {
            academic: 'Observer la rotation condylienne pure puis la translation le long de l’éminence articulaire',
            patient: 'Suivre d’abord la charnière puis le glissement vers l’avant à l’ouverture',
          },
          {
            academic: 'Comparer disque sain, luxation réductible (DDwR) et blocage fermé (Closed Lock)',
            patient: 'Explorer un disque normal, un claquement articulaire ou une ouverture limitée',
          },
          {
            academic: 'Suivre le point interincisif sur l’enveloppe sagittale de Posselt',
            patient: 'Visualiser toute l’amplitude d’ouverture et d’avancée de la mâchoire',
          },
          {
            academic: 'Piloter l’ouverture en direct par suivi webcam local sur l’appareil (optionnel)',
            patient: 'Tester l’ouverture de mâchoire avec votre caméra — strictement en local',
          },
        ],
        cta: 'Ouvrir JawMotion →',
        image: '/images/landing/jawmotion-preview.jpeg',
        imageAlt: 'Anatomie du condyle et du disque articulaire de l’ATM dans JawMotion',
      },
      occlusion: {
        id: 'occlusion',
        tabLabel: 'OccluSim',
        badge: 'OCCLUSIM · OCCLUSION',
        title: {
          academic: 'Étudier le guidage occlusal & l’articulation',
          patient: 'Comprendre l’équilibre entre dents du haut et du bas',
        },
        bullets: [
          {
            academic: 'Ajuster les cinq déterminants du quint de Hanau sur articulateur virtuel',
            patient: 'Voir comment dents antérieures, cuspides et articulation s’équilibrent ensemble',
          },
          {
            academic: 'Balayer la propulsion et les diductions latérales en vue sagittale et frontale',
            patient: 'Faire glisser la mâchoire vers l’avant et sur les côtés pour observer le guidage',
          },
          {
            academic: 'Comparer guidage canin, fonction de groupe et occlusion bilatérale équilibrée',
            patient: 'Comparer les schémas qui protègent les molaires lors des mouvements',
          },
          {
            academic: 'Visualiser la cale de Christensen et les alertes d’interférences postérieures',
            patient: 'Repérer quand les dents du fond se séparent proprement ou s’entrechoquent',
          },
        ],
        cta: 'Ouvrir OccluSim →',
        image: '/images/landing/occlusim-preview.jpeg',
        imageAlt: 'Arcades antagonistes OccluSim illustrant les contacts et le guidage occlusal',
      },
    },
    capabilities: [
      {
        eyebrow: 'MOTEUR DE FORCES',
        title: 'Vecteurs biomécaniques déterministes',
        body: 'Ajustez intensité, angulation, bras de levier et hauteur osseuse pour observer version, torque et gression.',
        icon: 'vector',
      },
      {
        eyebrow: 'COUPES & CALQUES',
        title: 'Morphologie interne & couches tissulaires',
        body: 'Inspectez émail, dentine, pulpe, os alvéolaire et disque articulaire en vues 2D et 3D synchronisées.',
        icon: 'layers',
      },
    ],
  },
  editorialGrid: {
    eyebrow: 'ENVIRONNEMENT DE VISUALISATION SCIENTIFIQUE',
    title: 'Modules d’anatomie dentaire & de biomécanique',
    lead: 'De la morphologie unitaire à la cinématique mandibulaire : chaque domaine représenté avec clarté pédagogique.',
    exploreCta: 'EXPLORER →',
    bottomNote: 'TOUS LES MODULES INCLUS DANS LA PLATEFORME',
    launchStudioCta: 'Lancer le studio interactif →',
    cards: [
      {
        key: 'dentaatlas',
        targetModule: 'atlas',
        span: 'lg:col-span-7',
        heightClass: 'h-72',
        meta: 'MODULE 01 · MORPHOLOGIE',
        title: 'DentaAtlas',
        body: {
          academic: '52 dents permanentes et temporaires, morphologie radiculaire et coupes en 3D et odontogramme.',
          patient: 'Explorez dents adultes et de lait, numérotation et anatomie des racines en 3D.',
        },
        image: '/images/landing/dentaatlas-preview.jpeg',
        imageAlt: 'Coupe anatomique DentaAtlas montrant couronne, racines et chambre pulpaire',
      },
      {
        key: 'orthomotion',
        targetModule: 'bracket',
        span: 'lg:col-span-5',
        heightClass: 'h-72',
        meta: 'MODULE 02 · BIOMÉCANIQUE',
        title: 'OrthoMotion',
        body: {
          academic: 'Vecteurs de force sur bracket, TAD et aligneur, Centre de Résistance, rapport M/F et torque.',
          patient: 'Visualisez comment les forces inclinent, déplacent ou redressent une dent.',
        },
        image: '/images/landing/orthomotion-preview.jpeg',
        imageAlt: 'Brackets OrthoMotion et vecteurs de force orthodontiques',
      },
      {
        key: 'jawmotion',
        targetModule: 'jaw',
        span: 'lg:col-span-5',
        heightClass: 'h-64',
        meta: 'MODULE 03 · CINÉMATIQUE',
        title: 'JawMotion',
        body: {
          academic: 'Rotation et translation condyliennes de l’ATM, dynamique discale et enveloppe de Posselt.',
          patient: 'Observez la charnière et le disque articulaire à l’ouverture et à la fermeture.',
        },
        image: '/images/landing/jawmotion-preview.jpeg',
        imageAlt: 'Condyle et disque articulaire de l’ATM dans JawMotion',
      },
      {
        key: 'occlusim',
        targetModule: 'occlusion',
        span: 'lg:col-span-7',
        heightClass: 'h-64',
        meta: 'MODULE 04 · OCCLUSION',
        title: 'OccluSim',
        body: {
          academic: 'Déterminants du quint de Hanau, propulsion, diductions et détection d’interférences postérieures.',
          patient: 'Voyez comment les dents guident et protègent l’occlusion lors des mouvements.',
        },
        image: '/images/landing/occlusim-preview.jpeg',
        imageAlt: 'Contacts et articulation des arcades dans OccluSim',
      },
      {
        key: 'alveolarBone',
        targetModule: 'bracket',
        span: 'lg:col-span-6',
        heightClass: 'h-56',
        meta: 'ZOOM ANATOMIQUE · OS ALVÉOLAIRE',
        title: 'Os trabéculaire & support parodontal',
        body: {
          academic: 'Corticale osseuse, mécanique de perte osseuse trabéculaire et répartition des contraintes du LPD.',
          patient: 'Comprenez comment l’os de soutien influence la transmission des forces sur la racine.',
        },
        image: '/images/landing/alveolar-bone-preview.jpeg',
        imageAlt: 'Coupe de l’os alvéolaire et trabéculaire autour des racines dentaires',
      },
      {
        key: 'forceEngine',
        targetModule: 'occlusion',
        span: 'lg:col-span-6',
        heightClass: 'h-56',
        meta: 'TECHNOLOGIE · VECTEURS DE FORCE',
        title: 'Moteur de forces biomécaniques',
        body: {
          academic: 'Cinématique déterministe pure, axes de charge mandibulaires et calques 2D/3D synchronisés.',
          patient: 'Physique de cause à effet recalculée instantanément au fil de votre exploration.',
        },
        image: '/images/landing/force-vectors-preview.jpeg',
        imageAlt: 'Mandibule et molaire avec anneaux et vecteurs de force biomécaniques',
      },
    ],
  },
  audience: {
    eyebrow: 'CONÇU POUR L’ENSEIGNEMENT DES SCIENCES DENTAIRES',
    title: 'Pensé pour étudiants, enseignants et praticiens',
    lead: 'Apprendre, enseigner ou expliquer les principes biomécaniques avec clarté.',
    columns: [
      {
        index: '01 · APPRENDRE',
        title: 'Étudiants en odontologie',
        bullets: [
          'Explorer dents, racines et ATM en 3D et 2D interactives',
          'Comprendre visuellement les vecteurs de force et le rapport M/F',
          'S’entraîner avec 24 cas cliniques et 9 défis d’intuition',
        ],
        cta: 'Pour les étudiants →',
        targetModule: 'atlas',
      },
      {
        index: '02 · ENSEIGNER',
        title: 'Enseignants & facultés',
        bullets: [
          'Démontrer la biomécanique en direct pendant les cours',
          'Isoler couches dentaires, niveaux osseux et phases articulaires',
          'Partager un scénario exact par QR code ou lien direct',
        ],
        cta: 'Pour les enseignants →',
        targetModule: 'bracket',
      },
      {
        index: '03 · PRATIQUER',
        title: 'Praticiens & chercheurs',
        bullets: [
          'Expliquer l’occlusion et l’ATM clairement en mode Patient',
          'Illustrer la mécanique orthodontique au fauteuil sans installation',
          'Présenter la morphologie dentaire et occlusale en 3D multi-notations',
        ],
        cta: 'Pour les praticiens →',
        targetModule: 'occlusion',
      },
    ],
  },
  guidance: {
    eyebrow: 'SUITE DE SIMULATION SCIENTIFIQUE',
    title: 'Vous hésitez sur le premier module à ouvrir ?',
    body: 'Commencez par DentaAtlas pour la morphologie ou ouvrez directement OrthoMotion pour les vecteurs de force.',
    cta: 'Comparer les 4 modules →',
  },
  faq: {
    eyebrow: 'DOCUMENTATION',
    title: 'FAQ',
    lead: 'Informations essentielles sur les modèles 3D DentaMotion, le moteur de simulation et son usage pédagogique.',
    cta: 'Explorer la plateforme',
    contactHeading: 'CONTACT DIRECT',
    contactBody: 'Échanges académiques, retours cliniques ou collaborations de recherche.',
    items: [
      {
        q: 'Quels modules dentaires sont inclus dans DentaMotion ?',
        a: 'DentaMotion réunit quatre modules spécialisés : DentaAtlas pour l’anatomie et la nomenclature (52 dents permanentes et temporaires), OrthoMotion pour la biomécanique orthodontique, JawMotion pour la cinématique de l’ATM et OccluSim pour l’occlusion et l’articulation.',
      },
      {
        q: 'Comment OrthoMotion visualise-t-il les forces biomécaniques ?',
        a: 'OrthoMotion calcule de manière déterministe les vecteurs de force, moments, déplacements du Centre de Résistance et profils pédagogiques du LPD à partir de vos réglages afin d’observer version, gression et torque.',
      },
      {
        q: 'À qui s’adresse DentaMotion ?',
        a: 'La plateforme est conçue pour les étudiants en odontologie, les enseignants universitaires, les chercheurs et les praticiens recherchant un complément 3D et 2D interactif aux manuels statiques, avec un mode Patient en langage clair pour le fauteuil.',
      },
      {
        q: 'Fonctionne-t-elle directement dans le navigateur sans envoi de données ?',
        a: 'Oui. DentaMotion fonctionne 100 % localement sur navigateur ordinateur et mobile, sans création de compte ni serveur distant. Même le suivi webcam optionnel de JawMotion reste strictement sur votre appareil.',
      },
    ],
  },
  finalCta: {
    eyebrow: 'PLATEFORME DENTAMOTION',
    titleStart: 'Explorez une nouvelle dimension des ',
    titleAccent: 'sciences dentaires.',
    body: 'Anatomie, biomécanique orthodontique, cinématique de l’ATM et occlusion dans un environnement 3D unifié.',
    cta: 'Explorer DentaMotion ↗',
  },
  footer: {
    tagline: 'Plateforme 3D de sciences dentaires et de simulation. See Anatomy. Understand Motion.',
    modulesHeading: 'MODULES',
    platformHeading: 'PLATEFORME',
    aboutHeading: 'À PROPOS',
    contactHeading: 'CONTACT',
    contactEmail: 'MadBelasry@gmail.com',
    contactLinkedinUrl: 'https://www.linkedin.com/in/mbelasry',
    contactLinkedinLabel: 'LinkedIn · mbelasry',
    links: {
      visualization3d: 'Visualisation 3D',
      forceEngine: 'Moteur de forces',
      forEducators: 'Pour les enseignants',
      faq: 'FAQ',
      assetCredits: 'Crédits 3D (CC BY / SA)',
    },
    disclaimer:
      'DentaMotion est une plateforme pédagogique et de visualisation. Elle ne vise pas à fournir un diagnostic médical ni à remplacer le jugement clinique professionnel.',
    copyright: '© 2026 DENTAMOTION. TOUS DROITS RÉSERVÉS.',
    signature: 'SEE ANATOMY. UNDERSTAND MOTION.',
  },
};

export const fr = {
  shell: {
    brand: 'DentaMotion',
    modules: {
      bracket: {
        label: 'OrthoMotion',
        subtitle: {
          academic: 'Mécanique orthodontique',
          patient: 'Bagues & os',
        },
      },
      jaw: {
        label: 'JawMotion',
        subtitle: {
          academic: 'Cinématique ATM',
          patient: 'Articulation mâchoire',
        },
      },
      occlusion: {
        label: 'OccluSim',
        subtitle: {
          academic: 'Quint de Hanau',
          patient: 'Équilibre occlusal',
        },
      },
      atlas: {
        label: 'DentaAtlas',
        subtitle: {
          academic: 'Nomenclature 52 dents',
          patient: 'Carte dentaire',
        },
      },
    },
    home: {
      eyebrow: 'Science dentaire 3D & simulation',
      headline: {
        academic: 'Spécimens 3D & 2D tactiles pour la biomécanique dentaire et l’intuition clinique.',
        patient: 'Comprenez comment les dents bougent, comment la mâchoire glisse et comment votre occlusion s’équilibre.',
      },
      lead: {
        academic:
          'Quatre modèles sagittaux et occlusaux de précision pour étudiants, internes, enseignants et explications au fauteuil. Manipulez les vecteurs, passez en vue radio et comparez les nomenclatures — 100 % localement.',
        patient:
          'Explorez des coupes claires et interactives des dents, de l’articulation de la mâchoire et de l’occlusion. Zoomez comme sur une carte et observez chaque effet en temps réel — en toute confidentialité.',
      },
      specs: ['100 % local', 'Vues 3D CC BY / SA & 2D', 'Moteur biomécanique pur', 'FDI · Universel · Palmer'],
      openSpecimen: 'Ouvrir le spécimen',
      returnHome: 'Retour à l’accueil',
      cards: {
        bracket: {
          meta: '01 · ORTHODONTIE',
          summary: {
            academic: 'Systèmes de forces, migration apicale du C_res avec perte osseuse, rapport M/F, C_rot et contraintes du LPD.',
            patient: 'Voyez comment les bagues déplacent les dents et comment l’os répartit la pression autour de la racine.',
          },
        },
        jaw: {
          meta: '02 · CINÉMATIQUE ATM',
          summary: {
            academic: 'Rotation puis translation condylienne, claquement réductible, blocage fermé, enveloppe de Posselt et suivi webcam local.',
            patient: 'Observez la charnière de la mâchoire et son disque lors de l’ouverture, d’un clic ou d’un blocage.',
          },
        },
        occlusion: {
          meta: '03 · PROTHÈSE & OCCLUSION',
          summary: {
            academic: 'Quint de Hanau sur articulateur, propulsion, phénomène de Christensen et détection d’interférences postérieures.',
            patient: 'Comprenez comment les dents de devant guident la mâchoire et évitent les contacts parasites à l’arrière.',
          },
        },
        atlas: {
          meta: '04 · ATLAS DENTAIRE',
          summary: {
            academic: 'Odontogramme interactif 52 dents (32 permanentes + 20 temporaires) avec conversion FDI, Universel (ADA) et Palmer.',
            patient: 'Zoomez sur les 32 dents adultes et 20 dents de lait, découvrez leur numérotation et leurs racines.',
          },
        },
      },
      footerAbout: {
        eyebrow: 'À propos de DentaMotion',
        title: {
          academic: 'Conçu pour la clarté spatiale en formation dentaire et au fauteuil.',
          patient: 'Pensé pour rendre la mécanique dentaire claire, visuelle et intuitive.',
        },
        columns: [
          {
            heading: {
              academic: 'Public visé',
              patient: 'Pour qui ?',
            },
            body: {
              academic:
                'Étudiants en odontologie, internes en orthodontie et prothèse, enseignants projetant des cas en cours, et praticiens pour l’éducation thérapeutique au fauteuil.',
              patient:
                'Patients souhaitant comprendre leur traitement, étudiants en révision et praticiens expliquant simplement les mouvements dentaires ou articulaires.',
            },
          },
          {
            heading: {
              academic: 'Physique déterministe',
              patient: 'Effets en temps réel',
            },
            body: {
              academic:
                'Chaque migration du C_res, rapport M/F, transition rotation-translation de l’ATM et cale de Christensen est calculée en direct sans animation pré-enregistrée.',
              patient:
                'Chaque flèche de force, ouverture de mâchoire ou glissement occlusal se recalcule instantanément sous votre curseur.',
            },
          },
          {
            heading: {
              academic: '100 % local & sans compte',
              patient: 'Confidentiel sur votre appareil',
            },
            body: {
              academic:
                'Aucune inscription, aucun serveur et aucune télémétrie. Le suivi webcam optionnel de JawMotion s’exécute intégralement dans votre navigateur.',
              patient:
                'Aucun compte requis et aucune donnée envoyée. Même le mode caméra optionnel reste strictement local dans votre navigateur.',
            },
          },
        ],
      },
      credits: {
        eyebrow: 'Ressources anatomiques libres',
        title: 'Modèles dentaires 3D vérifiés CC BY & CC BY-SA',
        bodyPartsAttribution:
          'Denture & mâchoires 3D : BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI.',
        attribution:
          'Modèles dentaires 3D © University of Dundee, School of Dentistry — sous licence Creative Commons Attribution (CC BY 4.0).',
        mandibleAttribution:
          'Mandibule : entrée NIH 3D 3DPX-016800 — sous licence CC BY 4.0.',
        licenseNote:
          'Les modèles 3D embarqués utilisent des licences Creative Commons ouvertes (CC BY-SA 2.1 Japan pour la denture et les mâchoires BodyParts3D ; CC BY 4.0 pour les dents Univ. of Dundee et la mandibule NIH 3D). Aucun actif CC BY-NC, CC BY-NC-SA ou NoAI.',
        viewCredits: 'Voir le registre des licences et crédits',
      },
    },
    landing: landingFr,
    viewport: {
      zoomIn: 'Zoom avant',
      zoomOut: 'Zoom arrière',
      zoomReset: '100%',
      resetView: 'Réinitialiser la vue',
      panHint: 'Glisser le fond pour déplacer · Molette pour zoomer',
      gestureHint: 'Glissez les repères ambre · Molette pour zoomer · Glissez le fond pour déplacer',
      dismissHint: 'Masquer l’astuce',
      styleLabel: 'Style visuel',
      layersLabel: 'Calques',
      viewModes: {
        label: 'Mode d’affichage',
        modes: {
          '3d': 'Anatomie 3D',
          '2d': 'Schéma 2D',
          combined: 'Combiné',
        },
        shortModes: {
          '3d': '3D',
          '2d': '2D',
          combined: 'Mixte',
        },
        webglUnavailable: 'WebGL indisponible — bascule automatique vers le schéma 2D',
      },
      styles: {
        specimen: 'Spécimen',
        radiograph: 'Radio X',
        blueprint: 'Schéma',
        focus: 'Vecteurs',
      },
      layers: {
        labels: 'Légendes & repères',
        bone: 'Os alvéolaire',
        softTissue: 'Pulpe / Tissus mous',
        vectors: 'Vecteurs & contraintes',
        grid: 'Grille millimétrée',
        reset: 'Tout afficher',
      },
      bookmarks: {
        bracket: {
          full: 'Dent entière',
          bracket: 'Bracket',
          apex: 'Apex & LPD',
        },
        jaw: {
          full: 'Mâchoire',
          tmj: 'Disque ATM',
          incisors: 'Incisives',
        },
        occlusion: {
          full: 'Articulateur',
          condyle: 'Condyle',
          molars: 'Cale molaire',
        },
      },
    },
    viewer3d: {
      loading: 'Chargement du spécimen anatomique 3D…',
      creditBadge: 'BodyParts3D (CC BY-SA 2.1 JP) · Univ. de Dundee (CC BY)',
      creditShort: 'BodyParts3D · Dundee',
      creditFull:
        'BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI. Modèles complémentaires © University of Dundee, School of Dentistry — CC BY 4.0.',
      webglFallbackToast: 'WebGL indisponible — passage en schéma 2D',
      cameraPresetsLabel: 'Vues caméra',
      cameraPresets: {
        frontal: 'Frontal',
        lateral: 'Latéral',
        occlusal: 'Occlusal',
        lingual: 'Lingual',
        reset: 'Réinit.',
      },
      toolsLabel: 'Calques 3D',
      simulatedBadge: 'Simulé',
    },
    terminology: {
      academic: 'Académique',
      patient: 'Patient',
      ariaLabel: 'Mode terminologique',
    },
    language: {
      en: 'EN',
      fr: 'FR',
      ariaLabel: 'Sélecteur de langue',
    },
    actions: {
      challenge: 'Défi',
      share: 'Copier le lien',
      qrCode: 'Code QR',
      sharePatient: 'Partager vue patient',
      copied: 'Lien copié',
      toastCopied: 'Lien du scénario copié',
      toastExported: 'Capture PNG exportée',
      exportPng: 'Exporter PNG',
      fullscreen: 'Plein écran',
      exitFullscreen: 'Quitter le plein écran',
      reset: 'Réinitialiser',
      resetSlider: 'Rétablir la valeur par défaut',
      shortcuts: 'Raccourcis clavier',
      close: 'Fermer',
    },
    shareQrModal: {
      title: 'Partager le scénario clinique',
      subtitle: 'Scannez avec un smartphone ou une tablette pour ouvrir cet état exact instantanément.',
      patientModeToggle: 'Ouvrir en mode Patient',
      openInPatientBadge: 'Vue Patient',
      copyUrl: 'Copier l’URL',
      copied: 'Copié',
      downloadSvg: 'Télécharger SVG',
      close: 'Fermer la fenêtre QR',
      privacyNote: 'Généré 100 % localement dans votre navigateur — aucun envoi serveur.',
    },
    stage: {
      scaleLabel: '10 mm',
      presetsEmpty: 'État par défaut',
      pinReference: 'Épingler réf.',
      unpinReference: 'Retirer réf.',
      referencePinned: 'Référence A épinglée',
    },
    challenges: {
      bannerTitle: {
        academic: 'Défis cliniques',
        patient: 'Testez par vous-même',
      },
      tabQuick: 'Défis rapides (9)',
      tabExam: 'Cas cliniques (24)',
      moduleProgress: 'Module',
      totalProgress: 'Total',
      loadStart: 'Charger l’état initial',
      statusPass: 'Réussi',
      statusInProgress: 'En cours',
      close: 'Fermer les défis',
      exam: {
        student: 'Étudiant',
        resident: 'Interne',
        timerStart: 'Lancer chrono',
        timerStop: 'Arrêter',
        hint: 'Indice',
        showHint: 'Afficher l’indice',
        explanation: 'Explication clinique',
        streak: 'Série',
        bestStreak: 'Record',
        score: 'Score',
        resetProgress: 'Réinitialiser',
        nextCase: 'Suivant',
        prevCase: 'Préc.',
        caseLabel: 'Cas',
        completedLabel: 'Validé',
        loadCase: 'Charger le cas',
        allModulesProgress: 'Total cas',
      },
    },
    pedagogy: {
      clinicalInsight: {
        academic: 'Éclairage clinique',
        patient: 'Ce que cela signifie',
      },
      liveEquations: 'Équations en direct',
      advancedSettings: 'Réglages avancés',
      patientSummaryLabel: 'Résumé simplifié',
    },
    shortcutsModal: {
      title: 'Raccourcis clavier',
      subtitle: 'Navigation rapide et contrôle de précision',
      items: [
        { keys: '1 – 4', desc: 'Changer de module (OrthoMotion, JawMotion, OccluSim, DentaAtlas)' },
        { keys: 'H', desc: 'Retour à l’accueil' },
        { keys: '+ / −', desc: 'Zoom avant / arrière sur le spécimen' },
        { keys: '0', desc: 'Recentrer / réinitialiser la caméra' },
        { keys: 'F', desc: 'Plein écran du visualisateur' },
        { keys: 'R', desc: 'Réinitialiser le module actif' },
        { keys: 'Maj + Flèche', desc: 'Réglage fin sur un curseur (pas de 0,1)' },
        { keys: '?', desc: 'Afficher / masquer ce mémo' },
      ],
    },
    disclaimer:
      'DentaMotion — Modèle pédagogique interactif pour l’intuition biomécanique — ne constitue pas un dispositif médical de diagnostic ou de mesure. Fonctionne 100 % localement dans votre navigateur.',
  },
  bracket: bracketFr,
  jaw: jawFr,
  occlusion: occlusionFr,
  atlas: atlasFr,
} satisfies AppDictionary;
