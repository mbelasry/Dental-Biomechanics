import type { DualTerm, Locale, TerminologyMode } from '../engine/types';

export type DentitionMode = 'permanent' | 'primary';
export type NomenclatureSystem = 'fdi' | 'universal' | 'palmer';
export type ToothArch = 'maxillary' | 'mandibular';
export type ToothSide = 'right' | 'left';
export type ToothQuadrant = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ToothClass = 'incisor' | 'canine' | 'premolar' | 'molar';

export interface ToothRecord {
  dentition: DentitionMode;
  fdi: string; // '11'..'48' (permanent) or '51'..'85' (primary)
  universal: number | string; // 1..32 (permanent) or 'A'..'T' (primary)
  palmer: string; // e.g. '1┘', '└1', '┌6', '6┐', 'A┘', '└E'
  quadrant: ToothQuadrant;
  position: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; // 1=central incisor .. 8=third molar (1..5 for primary)
  arch: ToothArch;
  side: ToothSide;
  toothClass: ToothClass;
  latinName: string;
  name: Record<Locale, DualTerm>;
  functionNote: Record<Locale, DualTerm>;
  crownLengthMm: number;
  rootLengthMm: number;
  rootCount: number;
  typicalCanals: string;
  eruptionYears: string;
  bracketCompatible: boolean;
  cuspCount: number;
  cuspNames: Record<Locale, string[]>;
  occlusalRidges: Record<Locale, string[]>;
  fossaCount: number;
}

export interface PermanentToothRecord extends ToothRecord {
  dentition: 'permanent';
  universal: number;
  quadrant: 1 | 2 | 3 | 4;
}

export interface PrimaryToothRecord extends ToothRecord {
  dentition: 'primary';
  universal: string;
  quadrant: 5 | 6 | 7 | 8;
  position: 1 | 2 | 3 | 4 | 5;
}

interface OcclusalMorphologySpec {
  cuspCount: number;
  cuspNames: Record<Locale, string[]>;
  occlusalRidges: Record<Locale, string[]>;
  fossaCount: number;
}

interface ToothMorphologyTemplate {
  position: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  toothClass: ToothClass;
  latinBase: string;
  enAcademic: string;
  enPatient: string;
  frAcademic: string;
  frPatient: string;
  fnEn: DualTerm;
  fnFr: DualTerm;
  maxCrownMm: number;
  maxRootMm: number;
  maxRoots: number;
  maxCanals: string;
  maxEruption: string;
  maxOcclusal: OcclusalMorphologySpec;
  mandCrownMm: number;
  mandRootMm: number;
  mandRoots: number;
  mandCanals: string;
  mandEruption: string;
  mandOcclusal: OcclusalMorphologySpec;
  bracketCompatible: boolean;
}

const INCISOR_OCCLUSAL: OcclusalMorphologySpec = {
  cuspCount: 0,
  cuspNames: { en: [], fr: [] },
  occlusalRidges: {
    en: ['Incisal ridge', 'Mesial marginal ridge', 'Distal marginal ridge', 'Lingual cingulum'],
    fr: ['Bord incisal', 'Crête marginale mésiale', 'Crête marginale distale', 'Cingulum lingual'],
  },
  fossaCount: 1,
};

const CANINE_OCCLUSAL: OcclusalMorphologySpec = {
  cuspCount: 1,
  cuspNames: {
    en: ['Labial cusp (C)'],
    fr: ['Cuspide vestibulaire (C)'],
  },
  occlusalRidges: {
    en: ['Labial ridge', 'Lingual ridge', 'Mesial marginal ridge', 'Distal marginal ridge'],
    fr: ['Arête vestibulaire', 'Crête linguale', 'Crête marginale mésiale', 'Crête marginale distale'],
  },
  fossaCount: 2,
};

const PERMANENT_TEMPLATES: ToothMorphologyTemplate[] = [
  {
    position: 1,
    toothClass: 'incisor',
    latinBase: 'Dens incisivus centralis',
    enAcademic: 'Central Incisor',
    enPatient: 'Front Central Tooth',
    frAcademic: 'Incisive centrale',
    frPatient: 'Dent de devant centrale',
    fnEn: {
      academic: 'Incisal shearing, anterior guidance determinant, and labial aesthetic support.',
      patient: 'Cuts food cleanly and guides the lower jaw during forward bite.',
    },
    fnFr: {
      academic: 'Cisaillement incisal, déterminant du guidage antérieur et soutien labial.',
      patient: 'Coupe les aliments et guide la mâchoire vers l’avant.',
    },
    maxCrownMm: 10.5,
    maxRootMm: 13.0,
    maxRoots: 1,
    maxCanals: '1',
    maxEruption: '7–8',
    maxOcclusal: INCISOR_OCCLUSAL,
    mandCrownMm: 9.0,
    mandRootMm: 12.5,
    mandRoots: 1,
    mandCanals: '1–2',
    mandEruption: '6–7',
    mandOcclusal: INCISOR_OCCLUSAL,
    bracketCompatible: true,
  },
  {
    position: 2,
    toothClass: 'incisor',
    latinBase: 'Dens incisivus lateralis',
    enAcademic: 'Lateral Incisor',
    enPatient: 'Side Front Tooth',
    frAcademic: 'Incisive latérale',
    frPatient: 'Petite dent de devant',
    fnEn: {
      academic: 'Assists incisal cutting and contributes to anterior protrusive guidance.',
      patient: 'Helps bite into food alongside the front central tooth.',
    },
    fnFr: {
      academic: 'Complète la coupe incisale et participe au guidage antérieur.',
      patient: 'Aide à croquer les aliments à côté de la dent centrale.',
    },
    maxCrownMm: 9.0,
    maxRootMm: 13.0,
    maxRoots: 1,
    maxCanals: '1',
    maxEruption: '8–9',
    maxOcclusal: INCISOR_OCCLUSAL,
    mandCrownMm: 9.5,
    mandRootMm: 14.0,
    mandRoots: 1,
    mandCanals: '1–2',
    mandEruption: '7–8',
    mandOcclusal: INCISOR_OCCLUSAL,
    bracketCompatible: true,
  },
  {
    position: 3,
    toothClass: 'canine',
    latinBase: 'Dens caninus',
    enAcademic: 'Canine',
    enPatient: 'Eye Tooth (Canine)',
    frAcademic: 'Canine',
    frPatient: 'Canine',
    fnEn: {
      academic: 'Longest root in the arch; primary cornerstone for canine-guided lateral disclusion.',
      patient: 'Deepest-rooted tooth; protects back teeth by guiding side-to-side jaw motion.',
    },
    fnFr: {
      academic: 'Racine la plus longue de l’arcade ; pilier du guidage canin en latéralité.',
      patient: 'Dent à la racine la plus longue ; protège les dents du fond lors des mouvements latéraux.',
    },
    maxCrownMm: 10.0,
    maxRootMm: 17.0,
    maxRoots: 1,
    maxCanals: '1',
    maxEruption: '11–12',
    maxOcclusal: CANINE_OCCLUSAL,
    mandCrownMm: 11.0,
    mandRootMm: 16.0,
    mandRoots: 1,
    mandCanals: '1–2',
    mandEruption: '9–10',
    mandOcclusal: CANINE_OCCLUSAL,
    bracketCompatible: true,
  },
  {
    position: 4,
    toothClass: 'premolar',
    latinBase: 'Dens premolaris primus',
    enAcademic: 'First Premolar',
    enPatient: 'First Small Back Tooth',
    frAcademic: 'Première prémolaire',
    frPatient: 'Première petite molaire',
    fnEn: {
      academic: 'Transitional tearing/crushing cusp geometry; commonly involved in group function.',
      patient: 'Transitions between cutting and grinding food.',
    },
    fnFr: {
      academic: 'Morphologie bicuspide de transition ; participe souvent à la fonction de groupe.',
      patient: 'Fait la transition entre la coupe et le broyage des aliments.',
    },
    maxCrownMm: 8.5,
    maxRootMm: 14.0,
    maxRoots: 2,
    maxCanals: '2',
    maxEruption: '10–11',
    maxOcclusal: {
      cuspCount: 2,
      cuspNames: {
        en: ['Buccal (B)', 'Palatal (P)'],
        fr: ['Vestibulaire (V)', 'Palatine (P)'],
      },
      occlusalRidges: {
        en: [
          'Buccal triangular ridge',
          'Palatal triangular ridge',
          'Mesial marginal ridge',
          'Distal marginal ridge',
        ],
        fr: [
          'Crête triangulaire vestibulaire',
          'Crête triangulaire palatine',
          'Crête marginale mésiale',
          'Crête marginale distale',
        ],
      },
      fossaCount: 2,
    },
    mandCrownMm: 8.5,
    mandRootMm: 14.0,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '10–12',
    mandOcclusal: {
      cuspCount: 2,
      cuspNames: {
        en: ['Buccal (B)', 'Lingual (L)'],
        fr: ['Vestibulaire (V)', 'Linguale (L)'],
      },
      occlusalRidges: {
        en: [
          'Transverse ridge',
          'Buccal triangular ridge',
          'Mesial marginal ridge',
          'Distal marginal ridge',
        ],
        fr: [
          'Crête transversale',
          'Crête triangulaire vestibulaire',
          'Crête marginale mésiale',
          'Crête marginale distale',
        ],
      },
      fossaCount: 2,
    },
    bracketCompatible: true,
  },
  {
    position: 5,
    toothClass: 'premolar',
    latinBase: 'Dens premolaris secundus',
    enAcademic: 'Second Premolar',
    enPatient: 'Second Small Back Tooth',
    frAcademic: 'Deuxième prémolaire',
    frPatient: 'Deuxième petite molaire',
    fnEn: {
      academic: 'Distributes vertical occlusal loads and stabilizes posterior arch continuity.',
      patient: 'Helps crush food and supports vertical bite stability.',
    },
    fnFr: {
      academic: 'Répartit les charges occlusales verticales et stabilise l’arcade postérieure.',
      patient: 'Aide à écraser les aliments et maintient la hauteur de l’occlusion.',
    },
    maxCrownMm: 8.5,
    maxRootMm: 14.0,
    maxRoots: 1,
    maxCanals: '1–2',
    maxEruption: '10–12',
    maxOcclusal: {
      cuspCount: 2,
      cuspNames: {
        en: ['Buccal (B)', 'Palatal (P)'],
        fr: ['Vestibulaire (V)', 'Palatine (P)'],
      },
      occlusalRidges: {
        en: [
          'Buccal triangular ridge',
          'Palatal triangular ridge',
          'Mesial marginal ridge',
          'Distal marginal ridge',
        ],
        fr: [
          'Crête triangulaire vestibulaire',
          'Crête triangulaire palatine',
          'Crête marginale mésiale',
          'Crête marginale distale',
        ],
      },
      fossaCount: 2,
    },
    mandCrownMm: 8.0,
    mandRootMm: 14.5,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '11–12',
    mandOcclusal: {
      cuspCount: 3,
      cuspNames: {
        en: ['Buccal (B)', 'Mesiolingual (ML)', 'Distolingual (DL)'],
        fr: ['Vestibulaire (V)', 'Mésio-linguale (ML)', 'Disto-linguale (DL)'],
      },
      occlusalRidges: {
        en: [
          'Buccal triangular ridge',
          'Mesiolingual triangular ridge',
          'Mesial marginal ridge',
          'Distal marginal ridge',
        ],
        fr: [
          'Crête triangulaire vestibulaire',
          'Crête triangulaire mésio-linguale',
          'Crête marginale mésiale',
          'Crête marginale distale',
        ],
      },
      fossaCount: 2,
    },
    bracketCompatible: true,
  },
  {
    position: 6,
    toothClass: 'molar',
    latinBase: 'Dens molaris primus',
    enAcademic: 'First Molar',
    enPatient: 'First Large Grinding Tooth',
    frAcademic: 'Première molaire',
    frPatient: 'Première grosse molaire',
    fnEn: {
      academic: 'Key of occlusion (Angle Class); broad multi-rooted anchorage absorbing heavy masticatory forces.',
      patient: 'Main chewing tooth with multiple roots that absorbs heavy biting pressure.',
    },
    fnFr: {
      academic: 'Clé de l’occlusion (classe d’Angle) ; ancrage pluriradiculaire absorbant les fortes forces.',
      patient: 'Dent principale de mastication à plusieurs racines supportant la pression.',
    },
    maxCrownMm: 7.5,
    maxRootMm: 12.5,
    maxRoots: 3,
    maxCanals: '3–4',
    maxEruption: '6–7',
    maxOcclusal: {
      cuspCount: 4,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiopalatal (MP)', 'Distopalatal (DP)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-palatine (MP)', 'Disto-palatine (DP)'],
      },
      occlusalRidges: {
        en: [
          'Oblique ridge (MP–DB)',
          'Transverse ridge',
          'Mesial marginal ridge',
          'Distal marginal ridge',
        ],
        fr: [
          'Crête oblique (MP–DV)',
          'Crête transversale',
          'Crête marginale mésiale',
          'Crête marginale distale',
        ],
      },
      fossaCount: 4,
    },
    mandCrownMm: 7.5,
    mandRootMm: 14.0,
    mandRoots: 2,
    mandCanals: '3–4',
    mandEruption: '6–7',
    mandOcclusal: {
      cuspCount: 5,
      cuspNames: {
        en: [
          'Mesiobuccal (MB)',
          'Distobuccal (DB)',
          'Distal (D)',
          'Mesiolingual (ML)',
          'Distolingual (DL)',
        ],
        fr: [
          'Mésio-vestibulaire (MV)',
          'Disto-vestibulaire (DV)',
          'Distale (D)',
          'Mésio-linguale (ML)',
          'Disto-linguale (DL)',
        ],
      },
      occlusalRidges: {
        en: ['Mesial marginal ridge', 'Distal marginal ridge', 'Triangular cusp ridges'],
        fr: ['Crête marginale mésiale', 'Crête marginale distale', 'Crêtes triangulaires'],
      },
      fossaCount: 3,
    },
    bracketCompatible: true,
  },
  {
    position: 7,
    toothClass: 'molar',
    latinBase: 'Dens molaris secundus',
    enAcademic: 'Second Molar',
    enPatient: 'Second Large Grinding Tooth',
    frAcademic: 'Deuxième molaire',
    frPatient: 'Deuxième grosse molaire',
    fnEn: {
      academic: 'Reinforces posterior vertical dimension and defines the distal Curve of Spee slope.',
      patient: 'Back grinding tooth that supports chewing balance near the jaw joint.',
    },
    fnFr: {
      academic: 'Renforce la dimension verticale postérieure et la pente distale de la courbe de Spee.',
      patient: 'Dent de broyage arrière soutenant l’équilibre près de l’articulation.',
    },
    maxCrownMm: 7.0,
    maxRootMm: 11.5,
    maxRoots: 3,
    maxCanals: '3',
    maxEruption: '12–13',
    maxOcclusal: {
      cuspCount: 4,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiopalatal (MP)', 'Distopalatal (DP)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-palatine (MP)', 'Disto-palatine (DP)'],
      },
      occlusalRidges: {
        en: ['Oblique ridge (MP–DB)', 'Mesial marginal ridge', 'Distal marginal ridge'],
        fr: ['Crête oblique (MP–DV)', 'Crête marginale mésiale', 'Crête marginale distale'],
      },
      fossaCount: 4,
    },
    mandCrownMm: 7.0,
    mandRootMm: 13.0,
    mandRoots: 2,
    mandCanals: '3',
    mandEruption: '11–13',
    mandOcclusal: {
      cuspCount: 4,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiolingual (ML)', 'Distolingual (DL)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-linguale (ML)', 'Disto-linguale (DL)'],
      },
      occlusalRidges: {
        en: ['Mesial marginal ridge', 'Distal marginal ridge', 'Cruciform triangular ridges'],
        fr: ['Crête marginale mésiale', 'Crête marginale distale', 'Crêtes triangulaires cruciformes'],
      },
      fossaCount: 3,
    },
    bracketCompatible: true,
  },
  {
    position: 8,
    toothClass: 'molar',
    latinBase: 'Dens molaris tertius',
    enAcademic: 'Third Molar',
    enPatient: 'Wisdom Tooth',
    frAcademic: 'Troisième molaire',
    frPatient: 'Dent de sagesse',
    fnEn: {
      academic: 'Most variable root morphology; frequently impacted or prone to protrusive posterior interferences.',
      patient: 'Last back tooth; often lacks space and can interfere with jaw gliding.',
    },
    fnFr: {
      academic: 'Morphologie radiculaire très variable ; sujette aux inclusions ou interférences postérieures.',
      patient: 'Dernière dent du fond ; manque souvent de place et peut gêner le glissement.',
    },
    maxCrownMm: 6.5,
    maxRootMm: 11.0,
    maxRoots: 3,
    maxCanals: '1–3',
    maxEruption: '17–21',
    maxOcclusal: {
      cuspCount: 3,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiopalatal (MP)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-palatine (MP)'],
      },
      occlusalRidges: {
        en: ['Oblique ridge (MP–DB)', 'Mesial marginal ridge', 'Distal marginal ridge'],
        fr: ['Crête oblique (MP–DV)', 'Crête marginale mésiale', 'Crête marginale distale'],
      },
      fossaCount: 3,
    },
    mandCrownMm: 7.0,
    mandRootMm: 11.0,
    mandRoots: 2,
    mandCanals: '2–3',
    mandEruption: '17–21',
    mandOcclusal: {
      cuspCount: 4,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiolingual (ML)', 'Distolingual (DL)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-linguale (ML)', 'Disto-linguale (DL)'],
      },
      occlusalRidges: {
        en: ['Mesial marginal ridge', 'Distal marginal ridge', 'Triangular ridges'],
        fr: ['Crête marginale mésiale', 'Crête marginale distale', 'Crêtes triangulaires'],
      },
      fossaCount: 3,
    },
    bracketCompatible: true,
  },
];

interface PrimaryTemplate extends Omit<ToothMorphologyTemplate, 'position'> {
  position: 1 | 2 | 3 | 4 | 5;
}

const PRIMARY_TEMPLATES: PrimaryTemplate[] = [
  {
    position: 1,
    toothClass: 'incisor',
    latinBase: 'Dens incisivus centralis deciduus',
    enAcademic: 'Primary Central Incisor',
    enPatient: 'Baby Front Central Tooth',
    frAcademic: 'Incisive centrale temporaire',
    frPatient: 'Dent de lait centrale',
    fnEn: {
      academic: 'Early incisal shearing, speech articulation, and labial arch space maintenance.',
      patient: 'First baby front tooth for biting food and guiding speech.',
    },
    fnFr: {
      academic: 'Cisaillement incisal précoce, phonation et maintien d’espace antérieur.',
      patient: 'Première dent de lait pour croquer et aider à parler.',
    },
    maxCrownMm: 6.0,
    maxRootMm: 10.0,
    maxRoots: 1,
    maxCanals: '1',
    maxEruption: '0.7–1.0',
    maxOcclusal: INCISOR_OCCLUSAL,
    mandCrownMm: 5.0,
    mandRootMm: 9.0,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '0.5–0.8',
    mandOcclusal: INCISOR_OCCLUSAL,
    bracketCompatible: false,
  },
  {
    position: 2,
    toothClass: 'incisor',
    latinBase: 'Dens incisivus lateralis deciduus',
    enAcademic: 'Primary Lateral Incisor',
    enPatient: 'Baby Side Front Tooth',
    frAcademic: 'Incisive latérale temporaire',
    frPatient: 'Petite dent de lait avant',
    fnEn: {
      academic: 'Supports anterior slicing and preserves primate space mesial to the maxillary canine.',
      patient: 'Helps bite soft foods and holds space for permanent front teeth.',
    },
    fnFr: {
      academic: 'Complète la coupe incisale et préserve l’espace primate antérieur.',
      patient: 'Aide à croquer et garde la place des dents définitives.',
    },
    maxCrownMm: 5.6,
    maxRootMm: 11.4,
    maxRoots: 1,
    maxCanals: '1',
    maxEruption: '0.8–1.1',
    maxOcclusal: INCISOR_OCCLUSAL,
    mandCrownMm: 5.2,
    mandRootMm: 10.0,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '0.8–1.3',
    mandOcclusal: INCISOR_OCCLUSAL,
    bracketCompatible: false,
  },
  {
    position: 3,
    toothClass: 'canine',
    latinBase: 'Dens caninus deciduus',
    enAcademic: 'Primary Canine',
    enPatient: 'Baby Eye Tooth (Canine)',
    frAcademic: 'Canine temporaire',
    frPatient: 'Canine de lait',
    fnEn: {
      academic: 'Long tapered root with prominent labial cervical ridge; guides pediatric lateral excursion.',
      patient: 'Pointed baby tooth that guides side-to-side chewing and holds arch width.',
    },
    fnFr: {
      academic: 'Racine longue et effilée ; guide la latéralité et maintient le périmètre d’arcade.',
      patient: 'Dent pointue de lait qui guide la mastication et maintient la largeur.',
    },
    maxCrownMm: 6.5,
    maxRootMm: 13.5,
    maxRoots: 1,
    maxCanals: '1',
    maxEruption: '1.3–1.8',
    maxOcclusal: CANINE_OCCLUSAL,
    mandCrownMm: 6.0,
    mandRootMm: 11.5,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '1.4–1.9',
    mandOcclusal: CANINE_OCCLUSAL,
    bracketCompatible: false,
  },
  {
    position: 4,
    toothClass: 'molar',
    latinBase: 'Dens molaris primus deciduus',
    enAcademic: 'Primary First Molar',
    enPatient: 'First Baby Grinding Tooth',
    frAcademic: 'Première molaire temporaire',
    frPatient: 'Première molaire de lait',
    fnEn: {
      academic: 'Distinctive transitional crown with prominent mesiobuccal cervical ridge; holds space for the 1st premolar.',
      patient: 'First baby chewing molar; saves space underneath for the future premolar.',
    },
    fnFr: {
      academic: 'Couronne de morphologie unique avec tubercule de Zuckerkandl ; maintient l’espace de la 1re prémolaire.',
      patient: 'Première molaire de lait ; réserve la place de la future prémolaire.',
    },
    maxCrownMm: 5.1,
    maxRootMm: 10.0,
    maxRoots: 3,
    maxCanals: '3',
    maxEruption: '1.1–1.6',
    maxOcclusal: {
      cuspCount: 3,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Palatal (P)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Palatine (P)'],
      },
      occlusalRidges: {
        en: ['Oblique ridge', 'Buccal cervical ridge', 'Mesial marginal ridge', 'Distal marginal ridge'],
        fr: ['Crête oblique', 'Crête cervicale vestibulaire', 'Crête marginale mésiale', 'Crête marginale distale'],
      },
      fossaCount: 2,
    },
    mandCrownMm: 6.0,
    mandRootMm: 9.8,
    mandRoots: 2,
    mandCanals: '3',
    mandEruption: '1.2–1.5',
    mandOcclusal: {
      cuspCount: 4,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiolingual (ML)', 'Distolingual (DL)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-linguale (ML)', 'Disto-linguale (DL)'],
      },
      occlusalRidges: {
        en: ['Transverse ridge (MB–ML)', 'Mesiobuccal cervical ridge', 'Mesial marginal ridge', 'Distal marginal ridge'],
        fr: ['Crête transversale (MV–ML)', 'Tubercule de Zuckerkandl', 'Crête marginale mésiale', 'Crête marginale distale'],
      },
      fossaCount: 2,
    },
    bracketCompatible: false,
  },
  {
    position: 5,
    toothClass: 'molar',
    latinBase: 'Dens molaris secundus deciduus',
    enAcademic: 'Primary Second Molar',
    enPatient: 'Second Baby Grinding Tooth',
    frAcademic: 'Deuxième molaire temporaire',
    frPatient: 'Deuxième molaire de lait',
    fnEn: {
      academic: 'Isomorphic to the permanent 1st molar; defines the flush terminal plane guiding permanent molar eruption.',
      patient: 'Main baby grinding tooth that guides the adult first molar into position.',
    },
    fnFr: {
      academic: 'Isomorphe à la 1re molaire permanente ; définit le plan terminal guidant l’éruption des dents de 6 ans.',
      patient: 'Grosse molaire de lait qui guide l’arrivée de la première molaire adulte.',
    },
    maxCrownMm: 5.7,
    maxRootMm: 11.7,
    maxRoots: 3,
    maxCanals: '3–4',
    maxEruption: '2.1–2.8',
    maxOcclusal: {
      cuspCount: 4,
      cuspNames: {
        en: ['Mesiobuccal (MB)', 'Distobuccal (DB)', 'Mesiopalatal (MP)', 'Distopalatal (DP)'],
        fr: ['Mésio-vestibulaire (MV)', 'Disto-vestibulaire (DV)', 'Mésio-palatine (MP)', 'Disto-palatine (DP)'],
      },
      occlusalRidges: {
        en: ['Oblique ridge (MP–DB)', 'Transverse ridge', 'Mesial marginal ridge', 'Distal marginal ridge'],
        fr: ['Crête oblique (MP–DV)', 'Crête transversale', 'Crête marginale mésiale', 'Crête marginale distale'],
      },
      fossaCount: 4,
    },
    mandCrownMm: 5.5,
    mandRootMm: 11.3,
    mandRoots: 2,
    mandCanals: '3–4',
    mandEruption: '1.9–2.6',
    mandOcclusal: {
      cuspCount: 5,
      cuspNames: {
        en: [
          'Mesiobuccal (MB)',
          'Distobuccal (DB)',
          'Distal (D)',
          'Mesiolingual (ML)',
          'Distolingual (DL)',
        ],
        fr: [
          'Mésio-vestibulaire (MV)',
          'Disto-vestibulaire (DV)',
          'Distale (D)',
          'Mésio-linguale (ML)',
          'Disto-linguale (DL)',
        ],
      },
      occlusalRidges: {
        en: ['Mesial marginal ridge', 'Distal marginal ridge', 'Triangular cusp ridges'],
        fr: ['Crête marginale mésiale', 'Crête marginale distale', 'Crêtes triangulaires'],
      },
      fossaCount: 3,
    },
    bracketCompatible: false,
  },
];

function computePermanentUniversal(quadrant: 1 | 2 | 3 | 4, position: number): number {
  switch (quadrant) {
    case 1:
      return 9 - position; // 18->1, 11->8
    case 2:
      return 8 + position; // 21->9, 28->16
    case 3:
      return 25 - position; // 38->17, 31->24
    case 4:
      return 24 + position; // 41->25, 48->32
  }
}

function computePermanentPalmer(quadrant: 1 | 2 | 3 | 4, position: number): string {
  switch (quadrant) {
    case 1:
      return `${position}┘`;
    case 2:
      return `└${position}`;
    case 3:
      return `┌${position}`;
    case 4:
      return `${position}┐`;
  }
}

const PRIMARY_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

function computePrimaryUniversal(quadrant: 5 | 6 | 7 | 8, position: 1 | 2 | 3 | 4 | 5): string {
  // Q5: 55->A .. 51->E
  // Q6: 61->F .. 65->J
  // Q7: 75->K .. 71->O
  // Q8: 81->P .. 85->T
  let index = 0;
  switch (quadrant) {
    case 5:
      index = 5 - position; // 0..4 (A..E)
      break;
    case 6:
      index = 4 + position; // 5..9 (F..J)
      break;
    case 7:
      index = 15 - position; // 10..14 (K..O)
      break;
    case 8:
      index = 14 + position; // 15..19 (P..T)
      break;
  }
  return String.fromCharCode(65 + index);
}

function computePrimaryPalmer(quadrant: 5 | 6 | 7 | 8, position: 1 | 2 | 3 | 4 | 5): string {
  const letter = PRIMARY_LETTERS[position - 1]!;
  switch (quadrant) {
    case 5:
      return `${letter}┘`;
    case 6:
      return `└${letter}`;
    case 7:
      return `┌${letter}`;
    case 8:
      return `${letter}┐`;
  }
}

function buildPermanentTooth(
  quadrant: 1 | 2 | 3 | 4,
  tmpl: ToothMorphologyTemplate,
): PermanentToothRecord {
  const arch: ToothArch = quadrant === 1 || quadrant === 2 ? 'maxillary' : 'mandibular';
  const side: ToothSide = quadrant === 1 || quadrant === 4 ? 'right' : 'left';
  const isMax = arch === 'maxillary';

  const latinArch = isMax ? 'superior' : 'inferior';
  const latinSide = side === 'right' ? 'dexter' : 'sinister';

  const enArchAcad = isMax ? 'Maxillary' : 'Mandibular';
  const enSideAcad = side === 'right' ? 'Right' : 'Left';
  const enArchPat = isMax ? 'Upper' : 'Lower';
  const enSidePat = side === 'right' ? 'Right' : 'Left';

  const frArchAcad = isMax ? 'maxillaire' : 'mandibulaire';
  const frSideAcad = side === 'right' ? 'droite' : 'gauche';
  const frArchPat = isMax ? 'supérieure' : 'inférieure';
  const frSidePat = side === 'right' ? 'droite' : 'gauche';

  const occ = isMax ? tmpl.maxOcclusal : tmpl.mandOcclusal;

  return {
    dentition: 'permanent',
    fdi: `${quadrant}${tmpl.position}`,
    universal: computePermanentUniversal(quadrant, tmpl.position),
    palmer: computePermanentPalmer(quadrant, tmpl.position),
    quadrant,
    position: tmpl.position,
    arch,
    side,
    toothClass: tmpl.toothClass,
    latinName: `${tmpl.latinBase} ${latinArch} ${latinSide}`,
    name: {
      en: {
        academic: `${enArchAcad} ${enSideAcad} ${tmpl.enAcademic}`,
        patient: `${enArchPat} ${enSidePat} ${tmpl.enPatient}`,
      },
      fr: {
        academic: `${tmpl.frAcademic} ${frArchAcad} ${frSideAcad}`,
        patient: `${tmpl.frPatient} ${frArchPat} ${frSidePat}`,
      },
    },
    functionNote: {
      en: tmpl.fnEn,
      fr: tmpl.fnFr,
    },
    crownLengthMm: isMax ? tmpl.maxCrownMm : tmpl.mandCrownMm,
    rootLengthMm: isMax ? tmpl.maxRootMm : tmpl.mandRootMm,
    rootCount: isMax ? tmpl.maxRoots : tmpl.mandRoots,
    typicalCanals: isMax ? tmpl.maxCanals : tmpl.mandCanals,
    eruptionYears: isMax ? tmpl.maxEruption : tmpl.mandEruption,
    bracketCompatible: tmpl.bracketCompatible,
    cuspCount: occ.cuspCount,
    cuspNames: occ.cuspNames,
    occlusalRidges: occ.occlusalRidges,
    fossaCount: occ.fossaCount,
  };
}

function buildPrimaryTooth(
  quadrant: 5 | 6 | 7 | 8,
  tmpl: PrimaryTemplate,
): PrimaryToothRecord {
  const arch: ToothArch = quadrant === 5 || quadrant === 6 ? 'maxillary' : 'mandibular';
  const side: ToothSide = quadrant === 5 || quadrant === 8 ? 'right' : 'left';
  const isMax = arch === 'maxillary';

  const latinArch = isMax ? 'superior' : 'inferior';
  const latinSide = side === 'right' ? 'dexter' : 'sinister';

  const enArchAcad = isMax ? 'Maxillary' : 'Mandibular';
  const enSideAcad = side === 'right' ? 'Right' : 'Left';
  const enArchPat = isMax ? 'Upper' : 'Lower';
  const enSidePat = side === 'right' ? 'Right' : 'Left';

  const frArchAcad = isMax ? 'maxillaire' : 'mandibulaire';
  const frSideAcad = side === 'right' ? 'droite' : 'gauche';
  const frArchPat = isMax ? 'supérieure' : 'inférieure';
  const frSidePat = side === 'right' ? 'droite' : 'gauche';

  const occ = isMax ? tmpl.maxOcclusal : tmpl.mandOcclusal;

  return {
    dentition: 'primary',
    fdi: `${quadrant}${tmpl.position}`,
    universal: computePrimaryUniversal(quadrant, tmpl.position),
    palmer: computePrimaryPalmer(quadrant, tmpl.position),
    quadrant,
    position: tmpl.position,
    arch,
    side,
    toothClass: tmpl.toothClass,
    latinName: `${tmpl.latinBase} ${latinArch} ${latinSide}`,
    name: {
      en: {
        academic: `${enArchAcad} ${enSideAcad} ${tmpl.enAcademic}`,
        patient: `${enArchPat} ${enSidePat} ${tmpl.enPatient}`,
      },
      fr: {
        academic: `${tmpl.frAcademic} ${frArchAcad} ${frSideAcad}`,
        patient: `${tmpl.frPatient} ${frArchPat} ${frSidePat}`,
      },
    },
    functionNote: {
      en: tmpl.fnEn,
      fr: tmpl.fnFr,
    },
    crownLengthMm: isMax ? tmpl.maxCrownMm : tmpl.mandCrownMm,
    rootLengthMm: isMax ? tmpl.maxRootMm : tmpl.mandRootMm,
    rootCount: isMax ? tmpl.maxRoots : tmpl.mandRoots,
    typicalCanals: isMax ? tmpl.maxCanals : tmpl.mandCanals,
    eruptionYears: isMax ? tmpl.maxEruption : tmpl.mandEruption,
    bracketCompatible: tmpl.bracketCompatible,
    cuspCount: occ.cuspCount,
    cuspNames: occ.cuspNames,
    occlusalRidges: occ.occlusalRidges,
    fossaCount: occ.fossaCount,
  };
}

/**
 * All 32 permanent teeth ordered anatomically:
 * - Upper arch left-to-right on clinical chart (Patient's Right 18..11 -> Patient's Left 21..28)
 * - Lower arch left-to-right on clinical chart (Patient's Right 48..41 -> Patient's Left 31..38)
 */
export const PERMANENT_TEETH: readonly PermanentToothRecord[] = [
  // Maxillary Right: 18 -> 11
  ...[...PERMANENT_TEMPLATES].reverse().map((t) => buildPermanentTooth(1, t)),
  // Maxillary Left: 21 -> 28
  ...PERMANENT_TEMPLATES.map((t) => buildPermanentTooth(2, t)),
  // Mandibular Right: 48 -> 41
  ...[...PERMANENT_TEMPLATES].reverse().map((t) => buildPermanentTooth(4, t)),
  // Mandibular Left: 31 -> 38
  ...PERMANENT_TEMPLATES.map((t) => buildPermanentTooth(3, t)),
];

/**
 * All 20 primary (deciduous) teeth ordered anatomically:
 * - Upper arch left-to-right on clinical chart (Patient's Right 55..51 -> Patient's Left 61..65)
 * - Lower arch left-to-right on clinical chart (Patient's Right 85..81 -> Patient's Left 71..75)
 */
export const PRIMARY_TEETH: readonly PrimaryToothRecord[] = [
  // Maxillary Right: 55 -> 51
  ...[...PRIMARY_TEMPLATES].reverse().map((t) => buildPrimaryTooth(5, t)),
  // Maxillary Left: 61 -> 65
  ...PRIMARY_TEMPLATES.map((t) => buildPrimaryTooth(6, t)),
  // Mandibular Right: 85 -> 81
  ...[...PRIMARY_TEMPLATES].reverse().map((t) => buildPrimaryTooth(8, t)),
  // Mandibular Left: 71 -> 75
  ...PRIMARY_TEMPLATES.map((t) => buildPrimaryTooth(7, t)),
];

export const ALL_TEETH: readonly ToothRecord[] = [...PERMANENT_TEETH, ...PRIMARY_TEETH];

export const VALID_PERMANENT_FDI_SET: ReadonlySet<string> = new Set(
  PERMANENT_TEETH.map((t) => t.fdi),
);
export const VALID_PRIMARY_FDI_SET: ReadonlySet<string> = new Set(
  PRIMARY_TEETH.map((t) => t.fdi),
);
export const VALID_ALL_FDI_SET: ReadonlySet<string> = new Set(ALL_TEETH.map((t) => t.fdi));

const BY_FDI = new Map<string, ToothRecord>(ALL_TEETH.map((t) => [t.fdi, t]));
const BY_UNIVERSAL = new Map<string, ToothRecord>(
  ALL_TEETH.map((t) => [String(t.universal).toUpperCase(), t]),
);

export function getTeethByDentition(mode: DentitionMode): readonly ToothRecord[] {
  return mode === 'primary' ? PRIMARY_TEETH : PERMANENT_TEETH;
}

export function getToothByFdi(fdi: string): ToothRecord {
  return BY_FDI.get(fdi) ?? BY_FDI.get('11')!;
}

export function getToothByUniversal(universal: number | string): ToothRecord | undefined {
  if (typeof universal === 'number') {
    if (!Number.isInteger(universal) || universal < 1 || universal > 32) return undefined;
    return BY_UNIVERSAL.get(String(universal));
  }
  const normalized = universal.trim().replace(/^#/, '').toUpperCase();
  if (!normalized) return undefined;
  return BY_UNIVERSAL.get(normalized);
}

export function formatToothCode(tooth: ToothRecord, system: NomenclatureSystem): string {
  switch (system) {
    case 'fdi':
      return tooth.fdi;
    case 'universal':
      return typeof tooth.universal === 'number' ? `#${tooth.universal}` : `${tooth.universal}`;
    case 'palmer':
      return tooth.palmer;
  }
}

export function formatToothBadge(tooth: ToothRecord, system: NomenclatureSystem): string {
  switch (system) {
    case 'fdi':
      return `FDI ${tooth.fdi}`;
    case 'universal':
      return typeof tooth.universal === 'number'
        ? `ADA #${tooth.universal}`
        : `ADA ${tooth.universal}`;
    case 'palmer':
      return `Palmer ${tooth.palmer}`;
  }
}

function normalizeSearchText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const PRIMARY_KEYWORDS = [
  'lait',
  'temporaire',
  'lacteale',
  'lacteal',
  'deciduale',
  'deciduous',
  'baby',
  'primary',
  'milk',
];

const PERMANENT_KEYWORDS = ['permanent', 'permanente', 'adult', 'adulte', 'definitive'];

export function searchTeeth(
  query: string,
  dentition: DentitionMode | 'all',
  locale: Locale,
  terminology: TerminologyMode,
): ToothRecord[] {
  const qRaw = query.trim();
  if (!qRaw) return [];

  const qLower = qRaw.toLowerCase();
  const qNorm = normalizeSearchText(qRaw);
  const qNoHash = qLower.startsWith('#') ? qLower.slice(1) : qLower;
  const qUpperNoHash = qNoHash.toUpperCase();

  const pool =
    dentition === 'all'
      ? ALL_TEETH
      : dentition === 'primary'
        ? PRIMARY_TEETH
        : PERMANENT_TEETH;

  const isPrimaryKeyword = PRIMARY_KEYWORDS.some((kw) => kw.includes(qNorm) || qNorm.includes(kw));
  const isPermanentKeyword = PERMANENT_KEYWORDS.some(
    (kw) => kw.includes(qNorm) || qNorm.includes(kw),
  );

  const matches = pool.filter((item) => {
    const uniStr = String(item.universal).toUpperCase();
    const uniFormatted = formatToothCode(item, 'universal').toLowerCase();

    if (item.fdi.includes(qNoHash)) return true;
    if (uniStr === qUpperNoHash || uniFormatted === qLower) return true;
    if (item.palmer.toLowerCase().includes(qLower)) return true;

    const candidateFields = [
      item.name[locale][terminology],
      item.name.en.academic,
      item.name.en.patient,
      item.name.fr.academic,
      item.name.fr.patient,
      item.latinName,
    ];

    if (candidateFields.some((f) => normalizeSearchText(f).includes(qNorm))) {
      return true;
    }

    if (item.dentition === 'primary' && isPrimaryKeyword) {
      return true;
    }
    if (item.dentition === 'permanent' && isPermanentKeyword) {
      return true;
    }

    return false;
  });

  const isExactCode = (item: ToothRecord): boolean => {
    const uniStr = String(item.universal).toUpperCase();
    return (
      item.fdi === qNoHash ||
      uniStr === qUpperNoHash ||
      formatToothCode(item, 'universal').toLowerCase() === qLower ||
      item.palmer.toLowerCase() === qLower
    );
  };

  return matches.sort((a, b) => Number(isExactCode(b)) - Number(isExactCode(a)));
}

export const BRACKET_REPRESENTATIVE_FDIS = ['11', '12', '13', '14', '16'] as const;

export type BracketRepresentativeFdi = (typeof BRACKET_REPRESENTATIVE_FDIS)[number];

export function getBracketRepresentativeFdi(fdi: string): BracketRepresentativeFdi {
  if (!VALID_ALL_FDI_SET.has(fdi)) {
    return '11';
  }
  const pos = fdi.length >= 2 ? fdi[1] : '1';
  switch (pos) {
    case '1':
      return '11';
    case '2':
      return '12';
    case '3':
      return '13';
    case '4':
    case '5':
      return '14';
    case '6':
    case '7':
    case '8':
      return '16';
    default:
      return '11';
  }
}
