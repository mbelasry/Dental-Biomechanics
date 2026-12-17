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
  boneBaseYMm: 16.0,
  pdlWidthMm: 0.45,
} as const;

export function mmToPx(mm: number): number {
  return mm * BRACKET_STAGE_VIEWBOX.pxPerMm;
}

export function mmPointToSvg(xMm: number, yMm: number): { x: number; y: number } {
  return {
    x: BRACKET_STAGE_VIEWBOX.cejX + xMm * BRACKET_STAGE_VIEWBOX.pxPerMm,
    y: BRACKET_STAGE_VIEWBOX.cejY + yMm * BRACKET_STAGE_VIEWBOX.pxPerMm,
  };
}

export function svgPointToMm(xSvg: number, ySvg: number): { xMm: number; yMm: number } {
  return {
    xMm: (xSvg - BRACKET_STAGE_VIEWBOX.cejX) / BRACKET_STAGE_VIEWBOX.pxPerMm,
    yMm: (ySvg - BRACKET_STAGE_VIEWBOX.cejY) / BRACKET_STAGE_VIEWBOX.pxPerMm,
  };
}

/**
 * Parabolic sagittal root half-width profile in mm for y in [0, 13.0].
 * Slightly narrower near apex while preserving rounded apical dome.
 */
export function getRootLabialXMm(yMm: number): number {
  const t = Math.min(1, Math.max(0, yMm / TOOTH_ANATOMY.rootLengthMm));
  return -3.05 * Math.pow(1 - t * 0.84, 0.62);
}

export function getRootLingualXMm(yMm: number): number {
  const t = Math.min(1, Math.max(0, yMm / TOOTH_ANATOMY.rootLengthMm));
  return 3.05 * Math.pow(1 - t * 0.84, 0.62);
}

export interface ToothGeometryPaths {
  enamelPath: string;
  dentinPath: string;
  pulpPath: string;
  fullOutlinePath: string;
}

function p(xMm: number, yMm: number): string {
  const pt = mmPointToSvg(xMm, yMm);
  return `${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
}

/**
 * Builds the sagittal cross-section paths for a maxillary central incisor
 * with CEJ at (0, 0), incisal edge at y = -10.5 mm, apex at y = +13.0 mm.
 */
export function buildToothPaths(): ToothGeometryPaths {
  // Enamel cap covering the anatomical crown (-10.5 .. 0 mm)
  const enamelPath = [
    `M ${p(-3.05, 0)}`,
    `C ${p(-3.65, -2.6)}, ${p(-3.95, -5.8)}, ${p(-3.05, -9.2)}`,
    `Q ${p(-2.55, -10.5)}, ${p(-1.6, -10.5)}`,
    `Q ${p(-0.9, -10.45)}, ${p(-0.35, -9.6)}`,
    // Concave palatal fossa descending into cingulum
    `C ${p(0.65, -7.2)}, ${p(2.35, -4.6)}, ${p(3.5, -2.7)}`,
    `C ${p(3.75, -1.5)}, ${p(3.45, -0.5)}, ${p(3.05, 0)}`,
    // Inner DEJ boundary returning from lingual CEJ to labial CEJ
    `C ${p(2.35, -1.4)}, ${p(1.45, -3.5)}, ${p(0.55, -5.4)}`,
    `C ${p(-0.2, -7.0)}, ${p(-1.1, -8.5)}, ${p(-1.7, -8.9)}`,
    `C ${p(-2.25, -8.2)}, ${p(-2.65, -4.8)}, ${p(-2.5, 0)}`,
    `Z`,
  ].join(' ');

  // Sample parabolic root points for smooth dentin & outer contours
  const steps = 16;
  const lingualPts: string[] = [];
  const labialPts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * TOOTH_ANATOMY.rootLengthMm;
    lingualPts.push(`L ${p(getRootLingualXMm(y), y)}`);
  }
  for (let i = steps; i >= 0; i--) {
    const y = (i / steps) * TOOTH_ANATOMY.rootLengthMm;
    labialPts.push(`L ${p(getRootLabialXMm(y), y)}`);
  }

  // Dentin core + root
  const dentinPath = [
    `M ${p(-2.55, 0)}`,
    `C ${p(-2.75, -4.8)}, ${p(-2.35, -8.3)}, ${p(-1.7, -9.0)}`,
    `C ${p(-1.05, -8.5)}, ${p(-0.15, -7.0)}, ${p(0.6, -5.4)}`,
    `C ${p(1.5, -3.5)}, ${p(2.4, -1.4)}, ${p(3.05, 0)}`,
    ...lingualPts.slice(1),
    `Q ${p(0, 13.45)}, ${p(getRootLabialXMm(TOOTH_ANATOMY.rootLengthMm), TOOTH_ANATOMY.rootLengthMm)}`,
    ...labialPts.slice(1),
    `Z`,
  ].join(' ');

  // Pulp chamber + root canal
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

  // Clean outer silhouette used for the rest-position ghost outline
  const fullOutlinePath = [
    `M ${p(-3.05, 0)}`,
    `C ${p(-3.65, -2.6)}, ${p(-3.95, -5.8)}, ${p(-3.05, -9.2)}`,
    `Q ${p(-2.55, -10.5)}, ${p(-1.6, -10.5)}`,
    `Q ${p(-0.9, -10.45)}, ${p(-0.35, -9.6)}`,
    `C ${p(0.65, -7.2)}, ${p(2.35, -4.6)}, ${p(3.5, -2.7)}`,
    `C ${p(3.75, -1.5)}, ${p(3.45, -0.5)}, ${p(3.05, 0)}`,
    ...lingualPts.slice(1),
    `Q ${p(0, 13.45)}, ${p(getRootLabialXMm(TOOTH_ANATOMY.rootLengthMm), TOOTH_ANATOMY.rootLengthMm)}`,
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
export function buildAlveolarBonePaths(alveolarCrestYMm: number): AlveolarBonePaths {
  const crestY = Math.min(TOOTH_ANATOMY.rootLengthMm - 1.5, Math.max(1.0, alveolarCrestYMm));
  const baseY = TOOTH_ANATOMY.boneBaseYMm;
  const pdlOffset = TOOTH_ANATOMY.pdlWidthMm;
  const steps = 10;

  // Labial inner socket wall (from crestY down to apex)
  const labialSocketDown: string[] = [];
  const labialSocketUp: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = crestY + (i / steps) * (TOOTH_ANATOMY.rootLengthMm - crestY);
    const xSocket = getRootLabialXMm(y) - pdlOffset;
    labialSocketDown.push(p(xSocket, y));
    labialSocketUp.unshift(p(xSocket, y));
  }

  const labialCrestOuterX = getRootLabialXMm(crestY) - pdlOffset - 1.35;
  const labialOuterX = -7.8;

  const labialTrabecularPath = [
    `M ${p(labialOuterX, crestY + 1.2)}`,
    `Q ${p(labialCrestOuterX - 0.6, crestY + 0.1)}, ${p(getRootLabialXMm(crestY) - pdlOffset, crestY)}`,
    ...labialSocketDown.slice(1).map((pt) => `L ${pt}`),
    `L ${p(-0.4, TOOTH_ANATOMY.rootLengthMm + 0.6)}`,
    `L ${p(-0.4, baseY)}`,
    `L ${p(labialOuterX, baseY)}`,
    `Z`,
  ].join(' ');

  // Thin cortical lamina dura & outer labial cortex
  const labialCorticalPath = [
    `M ${p(labialOuterX, crestY + 1.2)}`,
    `Q ${p(labialCrestOuterX - 0.6, crestY + 0.1)}, ${p(getRootLabialXMm(crestY) - pdlOffset, crestY)}`,
    ...labialSocketDown.slice(1).map((pt) => `L ${pt}`),
    `L ${p(getRootLabialXMm(TOOTH_ANATOMY.rootLengthMm) - pdlOffset - 0.5, TOOTH_ANATOMY.rootLengthMm + 0.35)}`,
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
    const y = crestY + (i / steps) * (TOOTH_ANATOMY.rootLengthMm - crestY);
    const xSocket = getRootLingualXMm(y) + pdlOffset;
    lingualSocketDown.push(p(xSocket, y));
    lingualSocketUp.unshift(p(xSocket, y));
  }

  const lingualCrestOuterX = getRootLingualXMm(crestY) + pdlOffset + 1.65;
  const lingualOuterX = 8.8;

  const lingualTrabecularPath = [
    `M ${p(getRootLingualXMm(crestY) + pdlOffset, crestY)}`,
    `Q ${p(lingualCrestOuterX + 0.6, crestY + 0.1)}, ${p(lingualOuterX, crestY + 1.1)}`,
    `L ${p(lingualOuterX, baseY)}`,
    `L ${p(0.4, baseY)}`,
    `L ${p(0.4, TOOTH_ANATOMY.rootLengthMm + 0.6)}`,
    ...lingualSocketUp.map((pt) => `L ${pt}`),
    `Z`,
  ].join(' ');

  const lingualCorticalPath = [
    `M ${p(getRootLingualXMm(crestY) + pdlOffset, crestY)}`,
    `Q ${p(lingualCrestOuterX + 0.6, crestY + 0.1)}, ${p(lingualOuterX, crestY + 1.1)}`,
    `L ${p(lingualOuterX, baseY)}`,
    `L ${p(lingualOuterX - 0.45, baseY)}`,
    `L ${p(lingualOuterX - 0.45, crestY + 1.35)}`,
    `Q ${p(lingualCrestOuterX + 0.4, crestY + 0.65)}, ${p(getRootLingualXMm(crestY) + pdlOffset + 0.38, crestY + 0.35)}`,
    ...lingualSocketDown.slice(1).map((pt) => {
      const [xs, ys] = pt.split(' ');
      return `L ${(Number(xs) + 5.5).toFixed(2)} ${ys}`;
    }),
    `L ${p(getRootLingualXMm(TOOTH_ANATOMY.rootLengthMm) + pdlOffset, TOOTH_ANATOMY.rootLengthMm + 0.2)}`,
    ...lingualSocketUp.map((pt) => `L ${pt}`),
    `Z`,
  ].join(' ');

  const periapicalTrabecularPath = [
    `M ${p(-0.55, TOOTH_ANATOMY.rootLengthMm + 0.45)}`,
    `L ${p(0.55, TOOTH_ANATOMY.rootLengthMm + 0.45)}`,
    `L ${p(0.55, baseY)}`,
    `L ${p(-0.55, baseY)}`,
    `Z`,
  ].join(' ');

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
 * Colorblind-safe: coral compression (+) gets `−` ticks; cyan tension (<0) gets `+` ticks.
 */
export function buildPdlRibbonSegments(pdlProfile: PdlStressSample[]): PdlRibbonSegment[] {
  if (pdlProfile.length < 2) return [];
  const segments: PdlRibbonSegment[] = [];
  const ribbonThicknessMm = 0.62;

  for (let i = 0; i < pdlProfile.length - 1; i++) {
    const a = pdlProfile[i]!;
    const b = pdlProfile[i + 1]!;
    const midY = (a.yMm + b.yMm) * 0.5;

    const labialStress = (a.labialStress + b.labialStress) * 0.5;
    const lingualStress = (a.lingualStress + b.lingualStress) * 0.5;

    // Labial ribbon (left side of root)
    const labX0 = getRootLabialXMm(a.yMm);
    const labX1 = getRootLabialXMm(b.yMm);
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
        ? mmPointToSvg(getRootLabialXMm(midY) - ribbonThicknessMm * 1.65, midY)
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
    const lingX0 = getRootLingualXMm(a.yMm);
    const lingX1 = getRootLingualXMm(b.yMm);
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
        ? mmPointToSvg(getRootLingualXMm(midY) + ribbonThicknessMm * 1.65, midY)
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

export function buildElbowLeaderPoints(
  landmarkSvg: { x: number; y: number },
  shelfSvg: { x: number; y: number },
): string {
  const dxTotal = shelfSvg.x - landmarkSvg.x;
  const dy = shelfSvg.y - landmarkSvg.y;
  const signX = dxTotal >= 0 ? 1 : -1;
  // 45-degree bend: horizontal distance equals vertical distance, clamped inside available span
  const bendDist = Math.min(Math.abs(dy), Math.max(0, Math.abs(dxTotal) - 18));
  const elbowX = landmarkSvg.x + signX * bendDist;
  const elbowY = shelfSvg.y;

  return `${landmarkSvg.x.toFixed(1)},${landmarkSvg.y.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${shelfSvg.x.toFixed(1)},${shelfSvg.y.toFixed(1)}`;
}
