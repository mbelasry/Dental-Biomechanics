import {
  getBracketToothSpec,
  type BracketRepresentativeFdi,
} from '../engine/bracketSolver';
import type { PdlStressSample } from '../engine/types';

export const BRACKET_STAGE_VIEWBOX = {
  width: 800,
  height: 500,
  cejX: 400,
  cejY: 225,
  pxPerMm: 14.5,
} as const;

export const TOOTH_ANATOMY = {
  crownHeightMm: 10.5,
  rootLengthMm: 13.0,
  bracketXMm: -3.8,
  bracketYMm: -4.5,
  healthyCrestYMm: 1.5,
  boneBaseYMm: 15.2,
  pdlWidthMm: 0.45,
} as const;

export interface BracketToothGeometrySpec {
  fdi: BracketRepresentativeFdi;
  crownHeightMm: number;
  rootLengthMm: number;
  bracketXMm: number;
  bracketYMm: number;
  healthyCrestYMm: number;
  healthyCResYMm: number;
  boneBaseYMm: number;
  pdlWidthMm: number;
  rootCount: 1 | 2;
  cervicalHalfWidthMm: number;
  labialOuterBoneXMm: number;
  lingualOuterBoneXMm: number;
  enamelLandmarkMm: { xMm: number; yMm: number };
  dentinLandmarkMm: { xMm: number; yMm: number };
  pulpLandmarkMm: { xMm: number; yMm: number };
}

const GEOMETRY_SPEC_EXTRA: Record<
  BracketRepresentativeFdi,
  {
    bracketXMm: number;
    cervicalHalfWidthMm: number;
    labialOuterBoneXMm: number;
    lingualOuterBoneXMm: number;
    enamelLandmarkMm: { xMm: number; yMm: number };
    dentinLandmarkMm: { xMm: number; yMm: number };
    pulpLandmarkMm: { xMm: number; yMm: number };
  }
> = {
  '11': {
    bracketXMm: -3.8,
    cervicalHalfWidthMm: 3.05,
    labialOuterBoneXMm: -7.8,
    lingualOuterBoneXMm: 8.8,
    enamelLandmarkMm: { xMm: -2.6, yMm: -7.6 },
    dentinLandmarkMm: { xMm: 1.3, yMm: -4.4 },
    pulpLandmarkMm: { xMm: 0.1, yMm: -2.5 },
  },
  '12': {
    bracketXMm: -3.25,
    cervicalHalfWidthMm: 2.55,
    labialOuterBoneXMm: -7.2,
    lingualOuterBoneXMm: 8.2,
    enamelLandmarkMm: { xMm: -2.15, yMm: -6.4 },
    dentinLandmarkMm: { xMm: 1.05, yMm: -3.8 },
    pulpLandmarkMm: { xMm: 0.05, yMm: -2.1 },
  },
  '13': {
    bracketXMm: -4.15,
    cervicalHalfWidthMm: 3.45,
    labialOuterBoneXMm: -8.3,
    lingualOuterBoneXMm: 9.3,
    enamelLandmarkMm: { xMm: -2.8, yMm: -7.2 },
    dentinLandmarkMm: { xMm: 1.5, yMm: -4.2 },
    pulpLandmarkMm: { xMm: 0.1, yMm: -2.2 },
  },
  '14': {
    bracketXMm: -4.25,
    cervicalHalfWidthMm: 3.75,
    labialOuterBoneXMm: -8.6,
    lingualOuterBoneXMm: 9.6,
    enamelLandmarkMm: { xMm: -3.1, yMm: -6.4 },
    dentinLandmarkMm: { xMm: 1.75, yMm: -3.6 },
    pulpLandmarkMm: { xMm: 0.0, yMm: -1.8 },
  },
  '16': {
    bracketXMm: -5.1,
    cervicalHalfWidthMm: 4.55,
    labialOuterBoneXMm: -9.4,
    lingualOuterBoneXMm: 10.4,
    enamelLandmarkMm: { xMm: -3.7, yMm: -5.6 },
    dentinLandmarkMm: { xMm: 2.15, yMm: -3.1 },
    pulpLandmarkMm: { xMm: 0.0, yMm: -1.6 },
  },
};

export function getBracketToothGeometrySpec(toothFdi: string = '11'): BracketToothGeometrySpec {
  const solverSpec = getBracketToothSpec(toothFdi);
  const extra = GEOMETRY_SPEC_EXTRA[solverSpec.fdi];
  return {
    fdi: solverSpec.fdi,
    crownHeightMm: solverSpec.crownHeightMm,
    rootLengthMm: solverSpec.rootLengthMm,
    bracketXMm: extra.bracketXMm,
    bracketYMm: solverSpec.bracketYMm,
    healthyCrestYMm: solverSpec.healthyCrestYMm,
    healthyCResYMm: solverSpec.healthyCResYMm,
    boneBaseYMm: solverSpec.rootLengthMm + 2.2,
    pdlWidthMm: TOOTH_ANATOMY.pdlWidthMm,
    rootCount: solverSpec.rootCount,
    cervicalHalfWidthMm: extra.cervicalHalfWidthMm,
    labialOuterBoneXMm: extra.labialOuterBoneXMm,
    lingualOuterBoneXMm: extra.lingualOuterBoneXMm,
    enamelLandmarkMm: extra.enamelLandmarkMm,
    dentinLandmarkMm: extra.dentinLandmarkMm,
    pulpLandmarkMm: extra.pulpLandmarkMm,
  };
}

export function getBracketViewTransform(toothFdi?: string): {
  cejY: number;
  pxPerMm: number;
} {
  const spec = getBracketToothSpec(toothFdi);
  if (spec.fdi === '13') {
    return { cejY: 196, pxPerMm: 13.0 };
  }
  return { cejY: 225, pxPerMm: 14.5 };
}

export function mmToPx(mm: number, toothFdi: string = '11'): number {
  return mm * getBracketViewTransform(toothFdi).pxPerMm;
}

export function mmPointToSvg(
  xMm: number,
  yMm: number,
  toothFdi: string = '11',
): { x: number; y: number } {
  const { cejY, pxPerMm } = getBracketViewTransform(toothFdi);
  return {
    x: BRACKET_STAGE_VIEWBOX.cejX + xMm * pxPerMm,
    y: cejY + yMm * pxPerMm,
  };
}

export function svgPointToMm(
  xSvg: number,
  ySvg: number,
  toothFdi: string = '11',
): { xMm: number; yMm: number } {
  const { cejY, pxPerMm } = getBracketViewTransform(toothFdi);
  return {
    xMm: (xSvg - BRACKET_STAGE_VIEWBOX.cejX) / pxPerMm,
    yMm: (ySvg - cejY) / pxPerMm,
  };
}

const PREMOLAR_FURCATION_Y_MM = 5.2;
const MOLAR_FURCATION_Y_MM = 4.2;

function getBifurcatedInnerRootHalfWidthMm(
  yMm: number,
  furcationYMm: number,
  rootLengthMm: number,
  maxInnerHalfWidthMm: number,
): number {
  if (yMm <= furcationYMm) return 0;
  const t = Math.min(1, Math.max(0, (yMm - furcationYMm) / (rootLengthMm - furcationYMm)));
  return maxInnerHalfWidthMm * Math.pow(t, 0.42);
}

function getPremolarInnerRootHalfWidthMm(yMm: number): number {
  return getBifurcatedInnerRootHalfWidthMm(yMm, PREMOLAR_FURCATION_Y_MM, 14.0, 1.48);
}

function getMolarInnerRootHalfWidthMm(yMm: number): number {
  return getBifurcatedInnerRootHalfWidthMm(yMm, MOLAR_FURCATION_Y_MM, 12.5, 1.95);
}

/**
 * Sagittal outer labial/buccal root X coordinate in mm for y in [0, rootLengthMm].
 */
export function getRootLabialXMm(yMm: number, toothFdi: string = '11'): number {
  const spec = getBracketToothGeometrySpec(toothFdi);
  const clampedY = Math.min(spec.rootLengthMm, Math.max(0, yMm));

  if (spec.fdi === '14') {
    if (clampedY <= PREMOLAR_FURCATION_Y_MM) {
      const tTrunk = clampedY / PREMOLAR_FURCATION_Y_MM;
      return -(3.75 - 0.35 * tTrunk);
    }
    const tRoot = (clampedY - PREMOLAR_FURCATION_Y_MM) / (spec.rootLengthMm - PREMOLAR_FURCATION_Y_MM);
    return -(3.4 - 1.35 * Math.pow(tRoot, 1.35));
  }

  if (spec.fdi === '16') {
    if (clampedY <= MOLAR_FURCATION_Y_MM) {
      const tTrunk = clampedY / MOLAR_FURCATION_Y_MM;
      return -(4.55 - 0.35 * tTrunk);
    }
    const tRoot = (clampedY - MOLAR_FURCATION_Y_MM) / (spec.rootLengthMm - MOLAR_FURCATION_Y_MM);
    return -(4.2 - 1.55 * Math.pow(tRoot, 1.35));
  }

  const t = clampedY / spec.rootLengthMm;
  if (spec.fdi === '12') {
    return -2.55 * Math.pow(1 - t * 0.85, 0.64);
  }
  if (spec.fdi === '13') {
    return -3.45 * Math.pow(1 - t * 0.83, 0.58);
  }
  return -3.05 * Math.pow(1 - t * 0.84, 0.62);
}

/**
 * Sagittal outer lingual/palatal root X coordinate in mm for y in [0, rootLengthMm].
 */
export function getRootLingualXMm(yMm: number, toothFdi: string = '11'): number {
  return -getRootLabialXMm(yMm, toothFdi);
}

export interface ToothGeometryPaths {
  enamelPath: string;
  dentinPath: string;
  pulpPath: string;
  fullOutlinePath: string;
}

function makePointFormatter(toothFdi: string) {
  return (xMm: number, yMm: number): string => {
    const pt = mmPointToSvg(xMm, yMm, toothFdi);
    return `${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
  };
}

/**
 * Builds the sagittal cross-section paths for representative maxillary teeth
 * ('11' central incisor, '12' lateral incisor, '13' canine, '14' 2-rooted first premolar)
 * with CEJ at y = 0 mm and apex at y = +spec.rootLengthMm.
 */
export function buildToothPaths(toothFdi: string = '11'): ToothGeometryPaths {
  const spec = getBracketToothGeometrySpec(toothFdi);
  const p = makePointFormatter(spec.fdi);
  const steps = 16;

  const lingualPts: string[] = [];
  const labialPts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * spec.rootLengthMm;
    lingualPts.push(`L ${p(getRootLingualXMm(y, spec.fdi), y)}`);
  }
  for (let i = steps; i >= 0; i--) {
    const y = (i / steps) * spec.rootLengthMm;
    labialPts.push(`L ${p(getRootLabialXMm(y, spec.fdi), y)}`);
  }

  if (spec.fdi === '12') {
    const enamelPath = [
      `M ${p(-2.55, 0)}`,
      `C ${p(-3.1, -2.2)}, ${p(-3.35, -5.0)}, ${p(-2.55, -7.8)}`,
      `Q ${p(-2.1, -9.0)}, ${p(-1.3, -9.0)}`,
      `Q ${p(-0.7, -8.95)}, ${p(-0.25, -8.2)}`,
      `C ${p(0.55, -6.1)}, ${p(1.95, -3.9)}, ${p(2.95, -2.3)}`,
      `C ${p(3.15, -1.25)}, ${p(2.9, -0.4)}, ${p(2.55, 0)}`,
      `C ${p(1.95, -1.15)}, ${p(1.2, -2.95)}, ${p(0.45, -4.55)}`,
      `C ${p(-0.15, -5.9)}, ${p(-0.9, -7.25)}, ${p(-1.4, -7.55)}`,
      `C ${p(-1.88, -6.95)}, ${p(-2.22, -4.1)}, ${p(-2.1, 0)}`,
      `Z`,
    ].join(' ');

    const dentinPath = [
      `M ${p(-2.12, 0)}`,
      `C ${p(-2.28, -4.1)}, ${p(-1.95, -7.0)}, ${p(-1.4, -7.6)}`,
      `C ${p(-0.85, -7.2)}, ${p(-0.12, -5.9)}, ${p(0.5, -4.55)}`,
      `C ${p(1.25, -2.95)}, ${p(2.0, -1.15)}, ${p(2.55, 0)}`,
      ...lingualPts.slice(1),
      `Q ${p(0, spec.rootLengthMm + 0.4)}, ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi), spec.rootLengthMm)}`,
      ...labialPts.slice(1),
      `Z`,
    ].join(' ');

    const pulpPath = [
      `M ${p(-0.7, -4.75)}`,
      `Q ${p(-0.28, -5.85)}, ${p(0.16, -4.45)}`,
      `C ${p(0.7, -2.7)}, ${p(0.78, -0.7)}, ${p(0.52, 1.3)}`,
      `L ${p(0.26, 8.8)}`,
      `Q ${p(0, 11.9)}, ${p(0.06, 12.6)}`,
      `L ${p(-0.06, 12.6)}`,
      `Q ${p(-0.04, 11.9)}, ${p(-0.26, 8.8)}`,
      `L ${p(-0.58, 1.1)}`,
      `C ${p(-0.82, -1.0)}, ${p(-0.9, -3.2)}, ${p(-0.7, -4.75)}`,
      `Z`,
    ].join(' ');

    const fullOutlinePath = [
      `M ${p(-2.55, 0)}`,
      `C ${p(-3.1, -2.2)}, ${p(-3.35, -5.0)}, ${p(-2.55, -7.8)}`,
      `Q ${p(-2.1, -9.0)}, ${p(-1.3, -9.0)}`,
      `Q ${p(-0.7, -8.95)}, ${p(-0.25, -8.2)}`,
      `C ${p(0.55, -6.1)}, ${p(1.95, -3.9)}, ${p(2.95, -2.3)}`,
      `C ${p(3.15, -1.25)}, ${p(2.9, -0.4)}, ${p(2.55, 0)}`,
      ...lingualPts.slice(1),
      `Q ${p(0, spec.rootLengthMm + 0.4)}, ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi), spec.rootLengthMm)}`,
      ...labialPts.slice(1),
      `Z`,
    ].join(' ');

    return { enamelPath, dentinPath, pulpPath, fullOutlinePath };
  }

  if (spec.fdi === '13') {
    const enamelPath = [
      `M ${p(-3.45, 0)}`,
      `C ${p(-4.05, -2.4)}, ${p(-4.25, -5.2)}, ${p(-2.95, -8.4)}`,
      `Q ${p(-1.6, -10.0)}, ${p(-0.85, -10.0)}`,
      `Q ${p(-0.2, -9.9)}, ${p(0.55, -8.4)}`,
      `C ${p(1.7, -6.1)}, ${p(3.15, -4.1)}, ${p(3.9, -2.3)}`,
      `C ${p(4.05, -1.2)}, ${p(3.78, -0.4)}, ${p(3.45, 0)}`,
      `C ${p(2.65, -1.3)}, ${p(1.7, -3.3)}, ${p(0.75, -5.0)}`,
      `C ${p(0.05, -6.4)}, ${p(-0.6, -7.9)}, ${p(-1.15, -8.35)}`,
      `C ${p(-2.05, -7.5)}, ${p(-2.85, -4.5)}, ${p(-2.85, 0)}`,
      `Z`,
    ].join(' ');

    const dentinPath = [
      `M ${p(-2.88, 0)}`,
      `C ${p(-2.95, -4.5)}, ${p(-2.1, -7.6)}, ${p(-1.15, -8.45)}`,
      `C ${p(-0.55, -7.95)}, ${p(0.1, -6.4)}, ${p(0.8, -5.0)}`,
      `C ${p(1.75, -3.3)}, ${p(2.7, -1.3)}, ${p(3.45, 0)}`,
      ...lingualPts.slice(1),
      `Q ${p(0, spec.rootLengthMm + 0.55)}, ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi), spec.rootLengthMm)}`,
      ...labialPts.slice(1),
      `Z`,
    ].join(' ');

    const pulpPath = [
      `M ${p(-0.98, -5.3)}`,
      `Q ${p(-0.5, -6.75)}, ${p(0.15, -5.1)}`,
      `C ${p(0.9, -3.0)}, ${p(1.05, -0.6)}, ${p(0.74, 1.8)}`,
      `L ${p(0.36, 11.8)}`,
      `Q ${p(0, 15.6)}, ${p(0.09, 16.5)}`,
      `L ${p(-0.09, 16.5)}`,
      `Q ${p(-0.05, 15.6)}, ${p(-0.36, 11.8)}`,
      `L ${p(-0.82, 1.5)}`,
      `C ${p(-1.12, -1.0)}, ${p(-1.25, -3.6)}, ${p(-0.98, -5.3)}`,
      `Z`,
    ].join(' ');

    const fullOutlinePath = [
      `M ${p(-3.45, 0)}`,
      `C ${p(-4.05, -2.4)}, ${p(-4.25, -5.2)}, ${p(-2.95, -8.4)}`,
      `Q ${p(-1.6, -10.0)}, ${p(-0.85, -10.0)}`,
      `Q ${p(-0.2, -9.9)}, ${p(0.55, -8.4)}`,
      `C ${p(1.7, -6.1)}, ${p(3.15, -4.1)}, ${p(3.9, -2.3)}`,
      `C ${p(4.05, -1.2)}, ${p(3.78, -0.4)}, ${p(3.45, 0)}`,
      ...lingualPts.slice(1),
      `Q ${p(0, spec.rootLengthMm + 0.55)}, ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi), spec.rootLengthMm)}`,
      ...labialPts.slice(1),
      `Z`,
    ].join(' ');

    return { enamelPath, dentinPath, pulpPath, fullOutlinePath };
  }

  if (spec.fdi === '14' || spec.fdi === '16') {
    const isMolar = spec.fdi === '16';
    const sx = isMolar ? 1.21 : 1.0;
    const sy = isMolar ? 0.88 : 1.0;
    const furcY = isMolar ? MOLAR_FURCATION_Y_MM : PREMOLAR_FURCATION_Y_MM;
    const innerHalfFn = isMolar ? getMolarInnerRootHalfWidthMm : getPremolarInnerRootHalfWidthMm;
    const canalApexY = spec.rootLengthMm - 0.55;
    const canalApexOuter = isMolar ? 2.35 : 1.82;
    const canalApexInner = isMolar ? 2.2 : 1.68;

    const enamelPath = [
      `M ${p(-3.75 * sx, 0)}`,
      `C ${p(-4.35 * sx, -2.1 * sy)}, ${p(-4.4 * sx, -4.5 * sy)}, ${p(-3.45 * sx, -7.2 * sy)}`,
      `Q ${p(-2.85 * sx, -8.5 * sy)}, ${p(-2.15 * sx, -8.5 * sy)}`,
      `Q ${p(-1.05 * sx, -7.9 * sy)}, ${p(0, -6.3 * sy)}`,
      `Q ${p(1.15 * sx, -7.6 * sy)}, ${p(2.15 * sx, -7.8 * sy)}`,
      `Q ${p(2.95 * sx, -7.7 * sy)}, ${p(3.55 * sx, -6.2 * sy)}`,
      `C ${p(4.35 * sx, -4.1 * sy)}, ${p(4.35 * sx, -1.8 * sy)}, ${p(3.75 * sx, 0)}`,
      `C ${p(3.1 * sx, -1.7 * sy)}, ${p(3.1 * sx, -4.0 * sy)}, ${p(2.15 * sx, -5.8 * sy)}`,
      `Q ${p(1.3 * sx, -6.5 * sy)}, ${p(0, -5.0 * sy)}`,
      `Q ${p(-1.3 * sx, -6.8 * sy)}, ${p(-2.15 * sx, -6.9 * sy)}`,
      `C ${p(-3.05 * sx, -5.2 * sy)}, ${p(-3.35 * sx, -2.4 * sy)}, ${p(-3.15 * sx, 0)}`,
      `Z`,
    ].join(' ');

    const furcSteps = 10;
    const palatalApexOuter = getRootLingualXMm(spec.rootLengthMm, spec.fdi);
    const palatalApexInner = innerHalfFn(spec.rootLengthMm);
    const buccalApexOuter = getRootLabialXMm(spec.rootLengthMm, spec.fdi);
    const buccalApexInner = -palatalApexInner;

    // Two-horn coronal pulp bifurcating into buccal & palatal root canals
    const pulpPath = [
      `M ${p(-1.62 * sx, -4.6 * sy)}`,
      `Q ${p(-0.95 * sx, -5.0 * sy)}, ${p(0, -3.25 * sy)}`,
      `Q ${p(0.95 * sx, -4.75 * sy)}, ${p(1.52 * sx, -4.3 * sy)}`,
      `C ${p(1.82 * sx, -2.6 * sy)}, ${p(1.45 * sx, -0.4 * sy)}, ${p(1.22 * sx, 1.8)}`,
      `L ${p(1.85 * sx, furcY + 1.2)}`,
      `L ${p(canalApexOuter, canalApexY)}`,
      `L ${p(canalApexInner, canalApexY)}`,
      `L ${p(1.55 * sx, furcY + 1.4)}`,
      `Q ${p(0.85 * sx, furcY - 1.1)}, ${p(0, furcY - 1.4)}`,
      `Q ${p(-0.85 * sx, furcY - 1.1)}, ${p(-1.55 * sx, furcY + 1.4)}`,
      `L ${p(-canalApexInner, canalApexY)}`,
      `L ${p(-canalApexOuter, canalApexY)}`,
      `L ${p(-1.85 * sx, furcY + 1.2)}`,
      `L ${p(-1.24 * sx, 1.8)}`,
      `C ${p(-1.5 * sx, -0.4 * sy)}, ${p(-1.88 * sx, -2.6 * sy)}, ${p(-1.62 * sx, -4.6 * sy)}`,
      `Z`,
    ].join(' ');

    const furcUpFromPalatal: string[] = [];
    const furcDownToBuccal: string[] = [];
    for (let i = furcSteps; i >= 1; i--) {
      const y = furcY + (i / furcSteps) * (spec.rootLengthMm - furcY);
      furcUpFromPalatal.push(`L ${p(innerHalfFn(y), y)}`);
    }
    furcUpFromPalatal.push(`Q ${p(0.32 * sx, furcY + 0.05)}, ${p(0, furcY)}`);
    for (let i = 1; i <= furcSteps; i++) {
      const y = furcY + (i / furcSteps) * (spec.rootLengthMm - furcY);
      furcDownToBuccal.push(`L ${p(-innerHalfFn(y), y)}`);
    }

    const dentinPath = [
      `M ${p(-3.18 * sx, 0)}`,
      `C ${p(-3.38 * sx, -2.4 * sy)}, ${p(-3.08 * sx, -5.2 * sy)}, ${p(-2.15 * sx, -6.95 * sy)}`,
      `Q ${p(-1.3 * sx, -6.85 * sy)}, ${p(0, -5.05 * sy)}`,
      `Q ${p(1.3 * sx, -6.55 * sy)}, ${p(2.15 * sx, -5.85 * sy)}`,
      `C ${p(3.12 * sx, -4.0 * sy)}, ${p(3.15 * sx, -1.7 * sy)}, ${p(3.75 * sx, 0)}`,
      ...lingualPts.slice(1),
      `Q ${p((palatalApexOuter + palatalApexInner) * 0.5, spec.rootLengthMm + 0.45)}, ${p(palatalApexInner, spec.rootLengthMm)}`,
      ...furcUpFromPalatal,
      ...furcDownToBuccal,
      `Q ${p((buccalApexOuter + buccalApexInner) * 0.5, spec.rootLengthMm + 0.45)}, ${p(buccalApexOuter, spec.rootLengthMm)}`,
      ...labialPts.slice(1),
      `Z`,
    ].join(' ');

    const fullOutlinePath = [
      `M ${p(-3.75 * sx, 0)}`,
      `C ${p(-4.35 * sx, -2.1 * sy)}, ${p(-4.4 * sx, -4.5 * sy)}, ${p(-3.45 * sx, -7.2 * sy)}`,
      `Q ${p(-2.85 * sx, -8.5 * sy)}, ${p(-2.15 * sx, -8.5 * sy)}`,
      `Q ${p(-1.05 * sx, -7.9 * sy)}, ${p(0, -6.3 * sy)}`,
      `Q ${p(1.15 * sx, -7.6 * sy)}, ${p(2.15 * sx, -7.8 * sy)}`,
      `Q ${p(2.95 * sx, -7.7 * sy)}, ${p(3.55 * sx, -6.2 * sy)}`,
      `C ${p(4.35 * sx, -4.1 * sy)}, ${p(4.35 * sx, -1.8 * sy)}, ${p(3.75 * sx, 0)}`,
      ...lingualPts.slice(1),
      `Q ${p((palatalApexOuter + palatalApexInner) * 0.5, spec.rootLengthMm + 0.45)}, ${p(palatalApexInner, spec.rootLengthMm)}`,
      ...furcUpFromPalatal,
      ...furcDownToBuccal,
      `Q ${p((buccalApexOuter + buccalApexInner) * 0.5, spec.rootLengthMm + 0.45)}, ${p(buccalApexOuter, spec.rootLengthMm)}`,
      ...labialPts.slice(1),
      `Z`,
    ].join(' ');

    return { enamelPath, dentinPath, pulpPath, fullOutlinePath };
  }

  // Default: '11' Maxillary Central Incisor (preserves baseline proportions)
  const enamelPath = [
    `M ${p(-3.05, 0)}`,
    `C ${p(-3.65, -2.6)}, ${p(-3.95, -5.8)}, ${p(-3.05, -9.2)}`,
    `Q ${p(-2.55, -10.5)}, ${p(-1.6, -10.5)}`,
    `Q ${p(-0.9, -10.45)}, ${p(-0.35, -9.6)}`,
    `C ${p(0.65, -7.2)}, ${p(2.35, -4.6)}, ${p(3.5, -2.7)}`,
    `C ${p(3.75, -1.5)}, ${p(3.45, -0.5)}, ${p(3.05, 0)}`,
    `C ${p(2.35, -1.4)}, ${p(1.45, -3.5)}, ${p(0.55, -5.4)}`,
    `C ${p(-0.2, -7.0)}, ${p(-1.1, -8.5)}, ${p(-1.7, -8.9)}`,
    `C ${p(-2.25, -8.2)}, ${p(-2.65, -4.8)}, ${p(-2.5, 0)}`,
    `Z`,
  ].join(' ');

  const dentinPath = [
    `M ${p(-2.55, 0)}`,
    `C ${p(-2.75, -4.8)}, ${p(-2.35, -8.3)}, ${p(-1.7, -9.0)}`,
    `C ${p(-1.05, -8.5)}, ${p(-0.15, -7.0)}, ${p(0.6, -5.4)}`,
    `C ${p(1.5, -3.5)}, ${p(2.4, -1.4)}, ${p(3.05, 0)}`,
    ...lingualPts.slice(1),
    `Q ${p(0, spec.rootLengthMm + 0.45)}, ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi), spec.rootLengthMm)}`,
    ...labialPts.slice(1),
    `Z`,
  ].join(' ');

  const pulpPath = [
    `M ${p(-0.85, -5.6)}`,
    `Q ${p(-0.35, -6.9)}, ${p(0.2, -5.3)}`,
    `C ${p(0.85, -3.2)}, ${p(0.95, -0.8)}, ${p(0.65, 1.4)}`,
    `L ${p(0.32, 8.8)}`,
    `Q ${p(0, 11.9)}, ${p(0.08, 12.6)}`,
    `L ${p(-0.08, 12.6)}`,
    `Q ${p(-0.05, 11.9)}, ${p(-0.32, 8.8)}`,
    `L ${p(-0.72, 1.2)}`,
    `C ${p(-1.0, -1.2)}, ${p(-1.1, -3.8)}, ${p(-0.85, -5.6)}`,
    `Z`,
  ].join(' ');

  const fullOutlinePath = [
    `M ${p(-3.05, 0)}`,
    `C ${p(-3.65, -2.6)}, ${p(-3.95, -5.8)}, ${p(-3.05, -9.2)}`,
    `Q ${p(-2.55, -10.5)}, ${p(-1.6, -10.5)}`,
    `Q ${p(-0.9, -10.45)}, ${p(-0.35, -9.6)}`,
    `C ${p(0.65, -7.2)}, ${p(2.35, -4.6)}, ${p(3.5, -2.7)}`,
    `C ${p(3.75, -1.5)}, ${p(3.45, -0.5)}, ${p(3.05, 0)}`,
    ...lingualPts.slice(1),
    `Q ${p(0, spec.rootLengthMm + 0.45)}, ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi), spec.rootLengthMm)}`,
    ...labialPts.slice(1),
    `Z`,
  ].join(' ');

  return {
    enamelPath,
    dentinPath,
    pulpPath,
    fullOutlinePath,
  };
}

export interface AlveolarBonePaths {
  labialTrabecularPath: string;
  labialCorticalPath: string;
  lingualTrabecularPath: string;
  lingualCorticalPath: string;
  periapicalTrabecularPath: string;
}

/**
 * Dynamically crops labial and palatal/lingual alveolar bone polygons from
 * `alveolarCrestYMm` down to `boneBaseYMm` so bone loss visually resorbs apically.
 */
export function buildAlveolarBonePaths(
  alveolarCrestYMm: number,
  toothFdi: string = '11',
): AlveolarBonePaths {
  const spec = getBracketToothGeometrySpec(toothFdi);
  const p = makePointFormatter(spec.fdi);

  const crestY = Math.min(spec.rootLengthMm - 1.5, Math.max(1.0, alveolarCrestYMm));
  const baseY = spec.boneBaseYMm;
  const pdlOffset = spec.pdlWidthMm;
  const steps = 10;

  // Labial inner socket wall (from crestY down to apex)
  const labialSocketDown: string[] = [];
  const labialSocketUp: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = crestY + (i / steps) * (spec.rootLengthMm - crestY);
    const xSocket = getRootLabialXMm(y, spec.fdi) - pdlOffset;
    labialSocketDown.push(p(xSocket, y));
    labialSocketUp.unshift(p(xSocket, y));
  }

  const labialCrestOuterX = getRootLabialXMm(crestY, spec.fdi) - pdlOffset - 1.35;
  const labialOuterX = spec.labialOuterBoneXMm;
  const labialInnerStopX = spec.rootCount === 2 ? -1.45 : -0.4;

  const labialTrabecularPath = [
    `M ${p(labialOuterX, crestY + 1.2)}`,
    `Q ${p(labialCrestOuterX - 0.6, crestY + 0.1)}, ${p(getRootLabialXMm(crestY, spec.fdi) - pdlOffset, crestY)}`,
    ...labialSocketDown.slice(1).map((pt) => `L ${pt}`),
    `L ${p(labialInnerStopX, spec.rootLengthMm + 0.6)}`,
    `L ${p(labialInnerStopX, baseY)}`,
    `L ${p(labialOuterX, baseY)}`,
    `Z`,
  ].join(' ');

  const labialCorticalPath = [
    `M ${p(labialOuterX, crestY + 1.2)}`,
    `Q ${p(labialCrestOuterX - 0.6, crestY + 0.1)}, ${p(getRootLabialXMm(crestY, spec.fdi) - pdlOffset, crestY)}`,
    ...labialSocketDown.slice(1).map((pt) => `L ${pt}`),
    `L ${p(getRootLabialXMm(spec.rootLengthMm, spec.fdi) - pdlOffset - 0.5, spec.rootLengthMm + 0.35)}`,
    ...labialSocketUp.map((pt) => {
      const [xs, ys] = pt.split(' ');
      return `L ${(Number(xs) - 5.5).toFixed(2)} ${ys}`;
    }),
    `Q ${p(labialCrestOuterX - 0.5, crestY + 0.65)}, ${p(labialOuterX + 0.45, crestY + 1.4)}`,
    `L ${p(labialOuterX + 0.45, baseY)}`,
    `L ${p(labialOuterX, baseY)}`,
    `Z`,
  ].join(' ');

  // Lingual/palatal inner socket wall
  const lingualSocketDown: string[] = [];
  const lingualSocketUp: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = crestY + (i / steps) * (spec.rootLengthMm - crestY);
    const xSocket = getRootLingualXMm(y, spec.fdi) + pdlOffset;
    lingualSocketDown.push(p(xSocket, y));
    lingualSocketUp.unshift(p(xSocket, y));
  }

  const lingualCrestOuterX = getRootLingualXMm(crestY, spec.fdi) + pdlOffset + 1.65;
  const lingualOuterX = spec.lingualOuterBoneXMm;
  const lingualInnerStopX = spec.rootCount === 2 ? 1.45 : 0.4;

  const lingualTrabecularPath = [
    `M ${p(getRootLingualXMm(crestY, spec.fdi) + pdlOffset, crestY)}`,
    `Q ${p(lingualCrestOuterX + 0.6, crestY + 0.1)}, ${p(lingualOuterX, crestY + 1.1)}`,
    `L ${p(lingualOuterX, baseY)}`,
    `L ${p(lingualInnerStopX, baseY)}`,
    `L ${p(lingualInnerStopX, spec.rootLengthMm + 0.6)}`,
    ...lingualSocketUp.map((pt) => `L ${pt}`),
    `Z`,
  ].join(' ');

  const lingualCorticalPath = [
    `M ${p(getRootLingualXMm(crestY, spec.fdi) + pdlOffset, crestY)}`,
    `Q ${p(lingualCrestOuterX + 0.6, crestY + 0.1)}, ${p(lingualOuterX, crestY + 1.1)}`,
    `L ${p(lingualOuterX, baseY)}`,
    `L ${p(lingualOuterX - 0.45, baseY)}`,
    `L ${p(lingualOuterX - 0.45, crestY + 1.35)}`,
    `Q ${p(lingualCrestOuterX + 0.4, crestY + 0.65)}, ${p(getRootLingualXMm(crestY, spec.fdi) + pdlOffset + 0.38, crestY + 0.35)}`,
    ...lingualSocketDown.slice(1).map((pt) => {
      const [xs, ys] = pt.split(' ');
      return `L ${(Number(xs) + 5.5).toFixed(2)} ${ys}`;
    }),
    `L ${p(getRootLingualXMm(spec.rootLengthMm, spec.fdi) + pdlOffset, spec.rootLengthMm + 0.2)}`,
    ...lingualSocketUp.map((pt) => `L ${pt}`),
    `Z`,
  ].join(' ');

  let periapicalTrabecularPath: string;
  if (spec.rootCount === 2) {
    const septumTopY = Math.min(spec.rootLengthMm - 0.4, Math.max(PREMOLAR_FURCATION_Y_MM + 0.45, crestY + 0.35));
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    const septSteps = 8;
    for (let i = 0; i <= septSteps; i++) {
      const y = septumTopY + (i / septSteps) * (spec.rootLengthMm - septumTopY);
      const xHalf = Math.max(0.15, getPremolarInnerRootHalfWidthMm(y) - pdlOffset);
      rightPts.push(`L ${p(xHalf, y)}`);
      leftPts.unshift(`L ${p(-xHalf, y)}`);
    }
    periapicalTrabecularPath = [
      `M ${p(0, septumTopY)}`,
      ...rightPts,
      `L ${p(1.5, spec.rootLengthMm + 0.6)}`,
      `L ${p(1.5, baseY)}`,
      `L ${p(-1.5, baseY)}`,
      `L ${p(-1.5, spec.rootLengthMm + 0.6)}`,
      ...leftPts,
      `Z`,
    ].join(' ');
  } else {
    periapicalTrabecularPath = [
      `M ${p(-0.55, spec.rootLengthMm + 0.45)}`,
      `L ${p(0.55, spec.rootLengthMm + 0.45)}`,
      `L ${p(0.55, baseY)}`,
      `L ${p(-0.55, baseY)}`,
      `Z`,
    ].join(' ');
  }

  return {
    labialTrabecularPath,
    labialCorticalPath,
    lingualTrabecularPath,
    lingualCorticalPath,
    periapicalTrabecularPath,
  };
}

export interface PdlRibbonSegment {
  id: string;
  side: 'labial' | 'lingual';
  path: string;
  stressCNcm2: number;
  isCompression: boolean;
  opacity: number;
  tickPoint: { x: number; y: number } | null;
}

/**
 * Generates 15 labial + 15 lingual PDL stress segments directly from `pdlProfile`.
 * Colorblind-safe: coral compression (>=0) gets `−` ticks; cyan tension (<0) gets `+` ticks.
 */
export function buildPdlRibbonSegments(
  pdlProfile: PdlStressSample[],
  toothFdi: string = '11',
): PdlRibbonSegment[] {
  if (pdlProfile.length < 2) return [];
  const spec = getBracketToothGeometrySpec(toothFdi);
  const p = makePointFormatter(spec.fdi);
  const segments: PdlRibbonSegment[] = [];
  const ribbonThicknessMm = 0.62;

  for (let i = 0; i < pdlProfile.length - 1; i++) {
    const a = pdlProfile[i]!;
    const b = pdlProfile[i + 1]!;
    const midY = (a.yMm + b.yMm) * 0.5;

    const labialStress = (a.labialStress + b.labialStress) * 0.5;
    const lingualStress = (a.lingualStress + b.lingualStress) * 0.5;

    // Labial ribbon (left side of root)
    const labX0 = getRootLabialXMm(a.yMm, spec.fdi);
    const labX1 = getRootLabialXMm(b.yMm, spec.fdi);
    const labPath = [
      `M ${p(labX0, a.yMm)}`,
      `L ${p(labX0 - ribbonThicknessMm, a.yMm)}`,
      `L ${p(labX1 - ribbonThicknessMm, b.yMm)}`,
      `L ${p(labX1, b.yMm)}`,
      `Z`,
    ].join(' ');

    const labIntensity = Math.min(1, Math.abs(labialStress) / 140);
    const labTick =
      i % 3 === 1 && Math.abs(labialStress) >= 8
        ? mmPointToSvg(
            getRootLabialXMm(midY, spec.fdi) - ribbonThicknessMm * 1.65,
            midY,
            spec.fdi,
          )
        : null;

    segments.push({
      id: `lab-${i}`,
      side: 'labial',
      path: labPath,
      stressCNcm2: labialStress,
      isCompression: labialStress >= 0,
      opacity: 0.22 + labIntensity * 0.68,
      tickPoint: labTick,
    });

    // Lingual ribbon (right side of root)
    const lingX0 = getRootLingualXMm(a.yMm, spec.fdi);
    const lingX1 = getRootLingualXMm(b.yMm, spec.fdi);
    const lingPath = [
      `M ${p(lingX0, a.yMm)}`,
      `L ${p(lingX0 + ribbonThicknessMm, a.yMm)}`,
      `L ${p(lingX1 + ribbonThicknessMm, b.yMm)}`,
      `L ${p(lingX1, b.yMm)}`,
      `Z`,
    ].join(' ');

    const lingIntensity = Math.min(1, Math.abs(lingualStress) / 140);
    const lingTick =
      i % 3 === 1 && Math.abs(lingualStress) >= 8
        ? mmPointToSvg(
            getRootLingualXMm(midY, spec.fdi) + ribbonThicknessMm * 1.65,
            midY,
            spec.fdi,
          )
        : null;

    segments.push({
      id: `ling-${i}`,
      side: 'lingual',
      path: lingPath,
      stressCNcm2: lingualStress,
      isCompression: lingualStress >= 0,
      opacity: 0.22 + lingIntensity * 0.68,
      tickPoint: lingTick,
    });
  }

  return segments;
}

export interface AlignerAppliancePaths {
  shellPath: string;
  attachmentPath: string;
}

/**
 * Builds a translucent thermoformed clear aligner shell hugging the enamel crown
 * plus a bevelled composite attachment prism on the labial surface.
 */
export function buildAlignerAppliancePaths(toothFdi: string = '11'): AlignerAppliancePaths {
  const spec = getBracketToothGeometrySpec(toothFdi);
  const p = makePointFormatter(spec.fdi);
  const pad = 0.44;
  const attX = spec.bracketXMm;
  const attY = spec.bracketYMm;

  const attachmentPath = [
    `M ${p(attX + 0.55, attY - 1.35)}`,
    `L ${p(attX - 0.55, attY - 0.95)}`,
    `L ${p(attX - 0.72, attY + 0.85)}`,
    `L ${p(attX + 0.45, attY + 1.2)}`,
    `Z`,
  ].join(' ');

  if (spec.fdi === '12') {
    const shellPath = [
      `M ${p(-2.55 - pad, -0.35)}`,
      `C ${p(-3.1 - pad, -2.2)}, ${p(-3.35 - pad, -5.0)}, ${p(-2.55 - pad, -7.8 - pad * 0.5)}`,
      `Q ${p(-2.1 - pad * 0.4, -9.0 - pad)}, ${p(-1.3, -9.0 - pad)}`,
      `Q ${p(-0.7, -8.95 - pad)}, ${p(-0.25 + pad * 0.5, -8.2 - pad * 0.6)}`,
      `C ${p(0.55 + pad, -6.1)}, ${p(1.95 + pad, -3.9)}, ${p(2.95 + pad, -2.3)}`,
      `C ${p(3.15 + pad, -1.25)}, ${p(2.9 + pad, -0.5)}, ${p(2.55 + pad, -0.35)}`,
      `L ${p(2.55, -0.35)}`,
      `C ${p(2.9, -0.5)}, ${p(3.1, -1.3)}, ${p(2.9, -2.3)}`,
      `C ${p(1.9, -3.9)}, ${p(0.52, -6.1)}, ${p(-0.28, -8.15)}`,
      `Q ${p(-0.7, -8.92)}, ${p(-1.3, -8.95)}`,
      `Q ${p(-2.08, -8.95)}, ${p(-2.52, -7.75)}`,
      `C ${p(-3.32, -5.0)}, ${p(-3.08, -2.2)}, ${p(-2.55, -0.35)}`,
      `Z`,
    ].join(' ');
    return { shellPath, attachmentPath };
  }

  if (spec.fdi === '13') {
    const shellPath = [
      `M ${p(-3.45 - pad, -0.35)}`,
      `C ${p(-4.05 - pad, -2.4)}, ${p(-4.25 - pad, -5.2)}, ${p(-2.95 - pad, -8.4 - pad * 0.4)}`,
      `Q ${p(-1.6, -10.0 - pad)}, ${p(-0.85, -10.0 - pad)}`,
      `Q ${p(-0.2, -9.9 - pad)}, ${p(0.55 + pad * 0.6, -8.4 - pad * 0.5)}`,
      `C ${p(1.7 + pad, -6.1)}, ${p(3.15 + pad, -4.1)}, ${p(3.9 + pad, -2.3)}`,
      `C ${p(4.05 + pad, -1.2)}, ${p(3.78 + pad, -0.5)}, ${p(3.45 + pad, -0.35)}`,
      `L ${p(3.45, -0.35)}`,
      `C ${p(3.76, -0.5)}, ${p(4.02, -1.25)}, ${p(3.86, -2.3)}`,
      `C ${p(3.12, -4.1)}, ${p(1.66, -6.1)}, ${p(0.52, -8.35)}`,
      `Q ${p(-0.2, -9.85)}, ${p(-0.85, -9.95)}`,
      `Q ${p(-1.6, -9.95)}, ${p(-2.92, -8.35)}`,
      `C ${p(-4.22, -5.2)}, ${p(-4.02, -2.4)}, ${p(-3.45, -0.35)}`,
      `Z`,
    ].join(' ');
    return { shellPath, attachmentPath };
  }

  if (spec.fdi === '14' || spec.fdi === '16') {
    const isMolar = spec.fdi === '16';
    const sx = isMolar ? 1.21 : 1.0;
    const sy = isMolar ? 0.88 : 1.0;
    const shellPath = [
      `M ${p(-3.75 * sx - pad, -0.35)}`,
      `C ${p(-4.35 * sx - pad, -2.1 * sy)}, ${p(-4.4 * sx - pad, -4.5 * sy)}, ${p(-3.45 * sx - pad, -7.2 * sy - pad * 0.4)}`,
      `Q ${p(-2.85 * sx - pad * 0.5, -8.5 * sy - pad)}, ${p(-2.15 * sx, -8.5 * sy - pad)}`,
      `Q ${p(-1.05 * sx, -7.9 * sy - pad)}, ${p(0, -6.3 * sy - pad)}`,
      `Q ${p(1.15 * sx, -7.6 * sy - pad)}, ${p(2.15 * sx, -7.8 * sy - pad)}`,
      `Q ${p(2.95 * sx + pad * 0.5, -7.7 * sy - pad)}, ${p(3.55 * sx + pad, -6.2 * sy - pad * 0.4)}`,
      `C ${p(4.35 * sx + pad, -4.1 * sy)}, ${p(4.35 * sx + pad, -1.8 * sy)}, ${p(3.75 * sx + pad, -0.35)}`,
      `L ${p(3.75 * sx, -0.35)}`,
      `C ${p(4.32 * sx, -1.8 * sy)}, ${p(4.32 * sx, -4.1 * sy)}, ${p(3.52 * sx, -6.18 * sy)}`,
      `Q ${p(2.92 * sx, -7.65 * sy)}, ${p(2.15 * sx, -7.76 * sy)}`,
      `Q ${p(1.15 * sx, -7.56 * sy)}, ${p(0, -6.26 * sy)}`,
      `Q ${p(-1.05 * sx, -7.86 * sy)}, ${p(-2.15 * sx, -8.46 * sy)}`,
      `Q ${p(-2.82 * sx, -8.46 * sy)}, ${p(-3.42 * sx, -7.18 * sy)}`,
      `C ${p(-4.36 * sx, -4.5 * sy)}, ${p(-4.32 * sx, -2.1 * sy)}, ${p(-3.75 * sx, -0.35)}`,
      `Z`,
    ].join(' ');
    return { shellPath, attachmentPath };
  }

  // Default: '11' Maxillary Central Incisor
  const shellPath = [
    `M ${p(-3.05 - pad, -0.35)}`,
    `C ${p(-3.65 - pad, -2.6)}, ${p(-3.95 - pad, -5.8)}, ${p(-3.05 - pad, -9.2 - pad * 0.4)}`,
    `Q ${p(-2.55 - pad * 0.4, -10.5 - pad)}, ${p(-1.6, -10.5 - pad)}`,
    `Q ${p(-0.9, -10.45 - pad)}, ${p(-0.35 + pad * 0.5, -9.6 - pad * 0.6)}`,
    `C ${p(0.65 + pad, -7.2)}, ${p(2.35 + pad, -4.6)}, ${p(3.5 + pad, -2.7)}`,
    `C ${p(3.75 + pad, -1.5)}, ${p(3.45 + pad, -0.5)}, ${p(3.05 + pad, -0.35)}`,
    `L ${p(3.05, -0.35)}`,
    `C ${p(3.42, -0.5)}, ${p(3.72, -1.5)}, ${p(3.46, -2.7)}`,
    `C ${p(2.32, -4.6)}, ${p(0.62, -7.2)}, ${p(-0.38, -9.55)}`,
    `Q ${p(-0.9, -10.4)}, ${p(-1.6, -10.45)}`,
    `Q ${p(-2.52, -10.45)}, ${p(-3.02, -9.16)}`,
    `C ${p(-3.91, -5.8)}, ${p(-3.62, -2.6)}, ${p(-3.05, -0.35)}`,
    `Z`,
  ].join(' ');
  return { shellPath, attachmentPath };
}

export interface TadMiniscrewGeometry {
  headCenterSvg: { x: number; y: number };
  shaftTipSvg: { x: number; y: number };
  angleDeg: number;
  shaftLengthPx: number;
  threadPaths: string[];
  bodyPath: string;
}

/**
 * Builds crisp vector geometry for an orthodontic cortical TAD miniscrew
 * anchored at `(tadXMm, tadYMm)` in palatal/cortical bone.
 */
export function buildTadMiniscrewGeometry(
  tadXMm: number,
  tadYMm: number,
  toothFdi: string = '11',
): TadMiniscrewGeometry {
  const safeX = Math.min(9.5, Math.max(3.5, Number.isFinite(tadXMm) ? tadXMm : 6.4));
  const safeY = Math.min(13.0, Math.max(1.5, Number.isFinite(tadYMm) ? tadYMm : 6.5));
  const headCenterSvg = mmPointToSvg(safeX, safeY, toothFdi);
  // Shaft penetrates obliquely-palatally into cortical/trabecular bone (+2.5 mm X, +1.2 mm Y)
  const shaftTipSvg = mmPointToSvg(safeX + 2.5, safeY + 1.2, toothFdi);
  const dx = shaftTipSvg.x - headCenterSvg.x;
  const dy = shaftTipSvg.y - headCenterSvg.y;
  const shaftLengthPx = Math.hypot(dx, dy);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const ux = dx / Math.max(shaftLengthPx, 1e-4);
  const uy = dy / Math.max(shaftLengthPx, 1e-4);
  const px = -uy;
  const py = ux;

  // Tapered screw shaft outline in SVG space
  const startOffset = 5;
  const tipStart = shaftLengthPx - 5;
  const rStart = 3.2;
  const rEnd = 2.0;
  const s0x = headCenterSvg.x + ux * startOffset;
  const s0y = headCenterSvg.y + uy * startOffset;
  const s1x = headCenterSvg.x + ux * tipStart;
  const s1y = headCenterSvg.y + uy * tipStart;

  const bodyPath = [
    `M ${(s0x + px * rStart).toFixed(2)} ${(s0y + py * rStart).toFixed(2)}`,
    `L ${(s1x + px * rEnd).toFixed(2)} ${(s1y + py * rEnd).toFixed(2)}`,
    `L ${shaftTipSvg.x.toFixed(2)} ${shaftTipSvg.y.toFixed(2)}`,
    `L ${(s1x - px * rEnd).toFixed(2)} ${(s1y - py * rEnd).toFixed(2)}`,
    `L ${(s0x - px * rStart).toFixed(2)} ${(s0y - py * rStart).toFixed(2)}`,
    `Z`,
  ].join(' ');

  const threadPaths: string[] = [];
  const threadCount = 5;
  for (let i = 0; i < threadCount; i++) {
    const t = 0.22 + (i / threadCount) * 0.65;
    const dist = startOffset + t * (tipStart - startOffset);
    const cx = headCenterSvg.x + ux * dist;
    const cy = headCenterSvg.y + uy * dist;
    const halfW = rStart + t * (rEnd - rStart) + 1.45;
    const skew = 1.6;
    threadPaths.push(
      `M ${(cx + px * halfW - ux * skew).toFixed(2)} ${(cy + py * halfW - uy * skew).toFixed(2)} L ${(cx - px * halfW + ux * skew).toFixed(2)} ${(cy - py * halfW + uy * skew).toFixed(2)}`,
    );
  }

  return {
    headCenterSvg,
    shaftTipSvg,
    angleDeg,
    shaftLengthPx,
    threadPaths,
    bodyPath,
  };
}

export function buildElbowLeaderPoints(
  landmarkSvg: { x: number; y: number },
  shelfSvg: { x: number; y: number },
): string {
  const dxTotal = shelfSvg.x - landmarkSvg.x;
  const dy = shelfSvg.y - landmarkSvg.y;
  const signX = dxTotal >= 0 ? 1 : -1;
  const bendDist = Math.min(Math.abs(dy), Math.max(0, Math.abs(dxTotal) - 18));
  const elbowX = landmarkSvg.x + signX * bendDist;
  const elbowY = shelfSvg.y;

  return `${landmarkSvg.x.toFixed(1)},${landmarkSvg.y.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${shelfSvg.x.toFixed(1)},${shelfSvg.y.toFixed(1)}`;
}
