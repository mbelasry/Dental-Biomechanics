import type { DualTerm, Locale } from '../engine/types';

export type NomenclatureSystem = 'fdi' | 'universal' | 'palmer';
export type ToothArch = 'maxillary' | 'mandibular';
export type ToothSide = 'right' | 'left';
export type ToothQuadrant = 1 | 2 | 3 | 4;
export type ToothClass = 'incisor' | 'canine' | 'premolar' | 'molar';

export interface ToothRecord {
  fdi: string; // '11'..'48'
  universal: number; // 1..32
  palmer: string; // e.g. '1┘', '└1', '┌6', '6┐'
  quadrant: ToothQuadrant;
  position: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; // 1=central incisor .. 8=third molar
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
  mandCrownMm: number;
  mandRootMm: number;
  mandRoots: number;
  mandCanals: string;
  mandEruption: string;
  bracketCompatible: boolean;
}

const TEMPLATES: ToothMorphologyTemplate[] = [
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
    mandCrownMm: 9.0,
    mandRootMm: 12.5,
    mandRoots: 1,
    mandCanals: '1–2',
    mandEruption: '6–7',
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
    mandCrownMm: 9.5,
    mandRootMm: 14.0,
    mandRoots: 1,
    mandCanals: '1–2',
    mandEruption: '7–8',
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
    mandCrownMm: 11.0,
    mandRootMm: 16.0,
    mandRoots: 1,
    mandCanals: '1–2',
    mandEruption: '9–10',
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
    mandCrownMm: 8.5,
    mandRootMm: 14.0,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '10–12',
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
    mandCrownMm: 8.0,
    mandRootMm: 14.5,
    mandRoots: 1,
    mandCanals: '1',
    mandEruption: '11–12',
    bracketCompatible: false,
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
    mandCrownMm: 7.5,
    mandRootMm: 14.0,
    mandRoots: 2,
    mandCanals: '3–4',
    mandEruption: '6–7',
    bracketCompatible: false,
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
    mandCrownMm: 7.0,
    mandRootMm: 13.0,
    mandRoots: 2,
    mandCanals: '3',
    mandEruption: '11–13',
    bracketCompatible: false,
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
    mandCrownMm: 7.0,
    mandRootMm: 11.0,
    mandRoots: 2,
    mandCanals: '2–3',
    mandEruption: '17–21',
    bracketCompatible: false,
  },
];

function computeUniversal(quadrant: ToothQuadrant, position: number): number {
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

function computePalmer(quadrant: ToothQuadrant, position: number): string {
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

function buildTooth(quadrant: ToothQuadrant, tmpl: ToothMorphologyTemplate): ToothRecord {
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

  return {
    fdi: `${quadrant}${tmpl.position}`,
    universal: computeUniversal(quadrant, tmpl.position),
    palmer: computePalmer(quadrant, tmpl.position),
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
    bracketCompatible: true,
  };
}

/**
 * All 32 permanent teeth ordered anatomically:
 * - Upper arch left-to-right on clinical chart (Patient's Right 18..11 -> Patient's Left 21..28)
 * - Lower arch left-to-right on clinical chart (Patient's Right 48..41 -> Patient's Left 31..38)
 */
export const PERMANENT_TEETH: readonly ToothRecord[] = [
  // Maxillary Right: 18 -> 11
  ...[...TEMPLATES].reverse().map((t) => buildTooth(1, t)),
  // Maxillary Left: 21 -> 28
  ...TEMPLATES.map((t) => buildTooth(2, t)),
  // Mandibular Right: 48 -> 41
  ...[...TEMPLATES].reverse().map((t) => buildTooth(4, t)),
  // Mandibular Left: 31 -> 38
  ...TEMPLATES.map((t) => buildTooth(3, t)),
];

const BY_FDI = new Map<string, ToothRecord>(PERMANENT_TEETH.map((t) => [t.fdi, t]));
const BY_UNIVERSAL = new Map<number, ToothRecord>(PERMANENT_TEETH.map((t) => [t.universal, t]));

export function getToothByFdi(fdi: string): ToothRecord {
  return BY_FDI.get(fdi) ?? BY_FDI.get('11')!;
}

export function getToothByUniversal(universal: number): ToothRecord | undefined {
  return BY_UNIVERSAL.get(universal);
}

export function formatToothCode(tooth: ToothRecord, system: NomenclatureSystem): string {
  switch (system) {
    case 'fdi':
      return tooth.fdi;
    case 'universal':
      return `#${tooth.universal}`;
    case 'palmer':
      return tooth.palmer;
  }
}

export function formatToothBadge(tooth: ToothRecord, system: NomenclatureSystem): string {
  switch (system) {
    case 'fdi':
      return `FDI ${tooth.fdi}`;
    case 'universal':
      return `ADA #${tooth.universal}`;
    case 'palmer':
      return `Palmer ${tooth.palmer}`;
  }
}

export const BRACKET_REPRESENTATIVE_FDIS = ['11', '12', '13', '14', '16'] as const;

export type BracketRepresentativeFdi = (typeof BRACKET_REPRESENTATIVE_FDIS)[number];

export function getBracketRepresentativeFdi(fdi: string): BracketRepresentativeFdi {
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
