import { getEminenceYMm, solveJaw } from '../engine/jawKinematics';
import type { DiscState, JawInput, JawOutput } from '../engine/types';

export interface SvgPoint {
  x: number;
  y: number;
}

export const TMJ_VIEWBOX = {
  width: 800,
  height: 500,
  originX: 520,
  originY: 160,
  pxPerMm: 2.45,
} as const;

export function mmToSvg(xMm: number, yMm: number): SvgPoint {
  return {
    x: TMJ_VIEWBOX.originX + xMm * TMJ_VIEWBOX.pxPerMm,
    y: TMJ_VIEWBOX.originY + yMm * TMJ_VIEWBOX.pxPerMm,
  };
}

export function svgToMm(svgX: number, svgY: number): SvgPoint {
  return {
    x: (svgX - TMJ_VIEWBOX.originX) / TMJ_VIEWBOX.pxPerMm,
    y: (svgY - TMJ_VIEWBOX.originY) / TMJ_VIEWBOX.pxPerMm,
  };
}

/**
 * Transform a point in local mandibular CR-origin coordinates (mm) into world mm
 * given condyle translation and opening rotation angle (degrees).
 * Matches jawKinematics.ts facing-left downward rotation sign convention 1:1.
 */
export function transformMandibleMm(
  localPt: SvgPoint,
  condylePosMm: SvgPoint,
  effectiveRotationDeg: number,
): SvgPoint {
  const alphaRad = (effectiveRotationDeg * Math.PI) / 180;
  const cosA = Math.cos(alphaRad);
  const sinA = Math.sin(alphaRad);
  return {
    x: condylePosMm.x + localPt.x * cosA + localPt.y * sinA,
    y: condylePosMm.y - localPt.x * sinA + localPt.y * cosA,
  };
}

/**
 * Rotate a local point in SVG pixel coordinates around (0, 0) by angleDeg (SVG clockwise +).
 */
function rotateSvgOffset(pt: SvgPoint, angleDeg: number): SvgPoint {
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: pt.x * c - pt.y * s,
    y: pt.x * s + pt.y * c,
  };
}

function getEminenceSlopeDyDt(tMm: number): number {
  if (tMm <= 0 || tMm >= 13) return 0;
  return 7.5 * 0.5 * (Math.PI / 13) * Math.sin((Math.PI * tMm) / 13);
}

/**
 * Compute smooth eminence tilt angle in SVG degrees (negative = tilted down-left/anteriorly).
 */
export function getEminenceTiltDeg(tMm: number): number {
  const clamped = Math.max(0, Math.min(15, tMm));
  const dyDt = getEminenceSlopeDyDt(clamped);
  return -(Math.atan2(dyDt, 1) * 180) / Math.PI;
}

/**
 * Build temporal bone + glenoid fossa + sigmoidal articular eminence + zygomatic arch SVG path.
 * Uses getEminenceYMm(t) directly so the condyle & disc track tangentially without intersection.
 */
export function buildTemporalBonePaths(): {
  boneFillPath: string;
  articularLinePath: string;
  eminenceTrackPath: string;
  auditoryMeatus: { cx: number; cy: number; r: number };
  fossaRoofLandmark: SvgPoint;
  eminenceLandmark: SvgPoint;
} {
  const clearanceMm = 6.9; // condyle radius (~5.0 mm) + disc thickness (~1.9 mm)
  const samples: SvgPoint[] = [];

  // Posterior glenoid lip (t from -9 to 0 -> x from +9 to 0)
  for (let t = -9; t < 0; t += 1) {
    const xMm = -t;
    const postDrop = t < -4 ? Math.pow((-4 - t) / 5, 1.4) * 8.5 : 0;
    const yMm = -clearanceMm + postDrop;
    samples.push(mmToSvg(xMm, yMm));
  }

  // Glenoid fossa + articular eminence derived directly from getEminenceYMm(t)
  for (let t = 0; t <= 16; t += 0.5) {
    const xMm = -t;
    const yEm = getEminenceYMm(t);
    const dyDt = getEminenceSlopeDyDt(t);
    const normLen = Math.hypot(dyDt, 1);
    // Superior normal pointing away from condyle (up and slightly anterior along slope)
    const nx = -dyDt / normLen;
    const ny = -1 / normLen;
    samples.push(mmToSvg(xMm + nx * clearanceMm, yEm + ny * clearanceMm));
  }

  // Anterior crest transitioning into inferior border of zygomatic arch
  const archPtsMm: SvgPoint[] = [
    { x: -20, y: 0.2 },
    { x: -28, y: -1.8 },
    { x: -42, y: -2.5 },
    { x: -58, y: -2.2 },
    { x: -64, y: -5.5 },
    { x: -54, y: -7.5 },
    { x: -34, y: -8.2 },
    { x: -24, y: -13.5 },
    { x: -16, y: -21.0 },
    { x: 0, y: -24.5 },
    { x: 18, y: -22.5 },
    { x: 24, y: -10.0 },
    { x: 22, y: 6.0 },
    { x: 15, y: 12.0 },
    { x: 10.5, y: 4.0 },
  ];

  const articularStr = samples
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const allFillPts = [...samples, ...archPtsMm.map((p) => mmToSvg(p.x, p.y))];
  const boneFillPath =
    allFillPts
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ') + ' Z';

  // Condyle center trajectory track along the eminence (dashed reference curve)
  const trackPts: SvgPoint[] = [];
  for (let t = 0; t <= 15; t += 0.5) {
    trackPts.push(mmToSvg(-t, getEminenceYMm(t)));
  }
  const eminenceTrackPath = trackPts
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const meatusCenter = mmToSvg(16.2, -2.5);

  return {
    boneFillPath,
    articularLinePath: articularStr,
    eminenceTrackPath,
    auditoryMeatus: {
      cx: meatusCenter.x,
      cy: meatusCenter.y,
      r: 4.1 * TMJ_VIEWBOX.pxPerMm,
    },
    fossaRoofLandmark: mmToSvg(0.5, -clearanceMm),
    eminenceLandmark: mmToSvg(-12.5, getEminenceYMm(12.5) - clearanceMm),
  };
}

/**
 * Fixed maxillary alveolar process, upper central incisor, and upper molar silhouette.
 */
export function buildMaxillaPaths(): {
  maxillaBonePath: string;
  upperIncisorPath: string;
  upperMolarPath: string;
} {
  const bonePts = [
    mmToSvg(-64, -5.5),
    mmToSvg(-76, -1.0),
    mmToSvg(-87, 8.0),
    mmToSvg(-92, 22.0),
    mmToSvg(-89, 28.0),
    mmToSvg(-76, 29.0),
    mmToSvg(-50, 29.5),
    mmToSvg(-42, 24.0),
    mmToSvg(-46, 8.0),
    mmToSvg(-54, -7.5),
  ];
  const maxillaBonePath =
    bonePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';

  // Upper central incisor (incisal tip at (-89.5, +40.5) for natural 1.5mm overbite/overjet)
  const uInc = [
    mmToSvg(-88.5, 25.5),
    mmToSvg(-91.2, 33.5),
    mmToSvg(-89.8, 40.8),
    mmToSvg(-87.4, 40.4),
    mmToSvg(-84.5, 34.0),
    mmToSvg(-84.2, 25.5),
  ];
  const upperIncisorPath = `M ${uInc[0]!.x.toFixed(1)} ${uInc[0]!.y.toFixed(1)} Q ${uInc[1]!.x.toFixed(1)} ${uInc[1]!.y.toFixed(1)} ${uInc[2]!.x.toFixed(1)} ${uInc[2]!.y.toFixed(1)} L ${uInc[3]!.x.toFixed(1)} ${uInc[3]!.y.toFixed(1)} Q ${uInc[4]!.x.toFixed(1)} ${uInc[4]!.y.toFixed(1)} ${uInc[5]!.x.toFixed(1)} ${uInc[5]!.y.toFixed(1)} Z`;

  // Upper posterior molar silhouette
  const um0 = mmToSvg(-64, 28.5);
  const um1 = mmToSvg(-64.5, 38.5);
  const um2 = mmToSvg(-58.5, 39.2);
  const um3 = mmToSvg(-52.5, 38.5);
  const um4 = mmToSvg(-51.5, 28.5);
  const upperMolarPath = `M ${um0.x.toFixed(1)} ${um0.y.toFixed(1)} L ${um1.x.toFixed(1)} ${um1.y.toFixed(1)} Q ${um2.x.toFixed(1)} ${um2.y.toFixed(1)} ${um3.x.toFixed(1)} ${um3.y.toFixed(1)} L ${um4.x.toFixed(1)} ${um4.y.toFixed(1)} Z`;

  return { maxillaBonePath, upperIncisorPath, upperMolarPath };
}

/**
 * Mandibular contour in local CR-origin coordinates (0, 0) = condylar center, (-88, +42) = lower incisal edge.
 * Apply SVG transform `translate(condylePx.x, condylePx.y) rotate(-effectiveRotationDeg)` to render cleanly.
 */
export function buildMandibleLocalPaths(): {
  mandibleBodyPath: string;
  condyleHeadPath: string;
  lowerIncisorPath: string;
  lowerMolarPath: string;
  chinHandleLocalPx: SvgPoint;
  incisorTipLocalMm: SvgPoint;
  coronoidTipLocalMm: SvgPoint;
  masseterInsertLocalMm: SvgPoint;
} {
  const s = TMJ_VIEWBOX.pxPerMm;
  const pt = (xMm: number, yMm: number): SvgPoint => ({ x: xMm * s, y: yMm * s });

  // Condyle head centered at (0, 0), rx ~ 5.2 mm, ry ~ 4.4 mm
  const cPts = [
    pt(-5.2, 0.5),
    pt(-4.4, -3.9),
    pt(0, -4.6),
    pt(4.5, -3.6),
    pt(5.2, 1.0),
    pt(3.5, 6.2),
    pt(-3.5, 6.5),
  ];
  const condyleHeadPath = `M ${cPts[0]!.x.toFixed(1)} ${cPts[0]!.y.toFixed(1)} C ${cPts[1]!.x.toFixed(1)} ${cPts[1]!.y.toFixed(1)}, ${cPts[2]!.x.toFixed(1)} ${cPts[2]!.y.toFixed(1)}, ${cPts[3]!.x.toFixed(1)} ${cPts[3]!.y.toFixed(1)} C ${cPts[4]!.x.toFixed(1)} ${cPts[4]!.y.toFixed(1)}, ${cPts[5]!.x.toFixed(1)} ${cPts[5]!.y.toFixed(1)}, ${cPts[5]!.x.toFixed(1)} ${cPts[5]!.y.toFixed(1)} L ${cPts[6]!.x.toFixed(1)} ${cPts[6]!.y.toFixed(1)} Z`;

  // Full mandible: condylar neck -> posterior ramus -> gonion -> body -> symphysis/chin -> alveolar ridge -> coronoid -> notch
  const mPts = [
    pt(-4.2, -2.5),  // ant condyle
    pt(0, -4.5),     // top condyle
    pt(4.6, -2.2),   // post condyle
    pt(3.2, 9.0),    // post condylar neck
    pt(1.8, 34.0),   // post ramus
    pt(-1.5, 50.5),  // gonion curve
    pt(-12.0, 56.5), // antegonial notch
    pt(-48.0, 61.5), // inferior body
    pt(-80.0, 65.5), // menton
    pt(-89.5, 63.0), // pogonion (chin)
    pt(-88.5, 55.0), // B-point
    pt(-88.2, 46.5), // lower incisor labial alveolar crest
    pt(-83.0, 46.5), // lingual crest
    pt(-54.0, 44.5), // molar alveolar crest
    pt(-32.0, 40.5), // retromolar pad
    pt(-25.5, 22.0), // ant ramus
    pt(-25.0, 2.5),  // coronoid tip
    pt(-16.0, 11.5), // mandibular notch
    pt(-5.0, 7.5),   // ant condylar neck
  ];

  const mandibleBodyPath =
    mPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';

  // Lower central incisor (tip exactly at (-88, +42) mm!)
  const li0 = pt(-87.8, 49.0);
  const li1 = pt(-88.6, 44.5);
  const li2 = pt(-88.0, 42.0);
  const li3 = pt(-86.2, 42.2);
  const li4 = pt(-84.5, 45.2);
  const li5 = pt(-84.0, 49.0);
  const lowerIncisorPath = `M ${li0.x.toFixed(1)} ${li0.y.toFixed(1)} L ${li1.x.toFixed(1)} ${li1.y.toFixed(1)} L ${li2.x.toFixed(1)} ${li2.y.toFixed(1)} L ${li3.x.toFixed(1)} ${li3.y.toFixed(1)} Q ${li4.x.toFixed(1)} ${li4.y.toFixed(1)} ${li5.x.toFixed(1)} ${li5.y.toFixed(1)} Z`;

  // Lower posterior molar crown
  const lm0 = pt(-64.0, 47.0);
  const lm1 = pt(-64.0, 39.8);
  const lm2 = pt(-58.0, 39.3);
  const lm3 = pt(-52.0, 39.8);
  const lm4 = pt(-51.5, 46.5);
  const lowerMolarPath = `M ${lm0.x.toFixed(1)} ${lm0.y.toFixed(1)} L ${lm1.x.toFixed(1)} ${lm1.y.toFixed(1)} Q ${lm2.x.toFixed(1)} ${lm2.y.toFixed(1)} ${lm3.x.toFixed(1)} ${lm3.y.toFixed(1)} L ${lm4.x.toFixed(1)} ${lm4.y.toFixed(1)} Z`;

  return {
    mandibleBodyPath,
    condyleHeadPath,
    lowerIncisorPath,
    lowerMolarPath,
    chinHandleLocalPx: pt(-87.5, 58.0),
    incisorTipLocalMm: { x: -88, y: 42 },
    coronoidTipLocalMm: { x: -24.5, y: 4.5 },
    masseterInsertLocalMm: { x: -12.0, y: 48.0 },
  };
}

export interface DiscAndMusclesGeometry {
  discPath: string;
  discCenterSvg: SvgPoint;
  discTransform: string;
  bilaminarPaths: string[];
  bilaminarMidSvg: SvgPoint;
  discColorVar: string;
  masseterLine: { from: SvgPoint; to: SvgPoint; mid: SvgPoint };
  temporalisLine: { from: SvgPoint; to: SvgPoint; mid: SvgPoint };
  lateralPterygoidLine: { from: SvgPoint; to: SvgPoint; mid: SvgPoint };
}

export function getDiscColorVar(discState: DiscState, output: JawOutput): string {
  if (discState === 'closed_lock' || output.isLocked) {
    return 'var(--anat-disc-locked)';
  }
  if (discState === 'ddwr' && !output.isDiscRecaptured) {
    return 'var(--anat-disc-displaced)';
  }
  return 'var(--anat-disc-healthy)';
}

export function buildDynamicJointGeometry(
  input: JawInput,
  output: JawOutput,
): DiscAndMusclesGeometry {
  const s = TMJ_VIEWBOX.pxPerMm;
  const condylePx = mmToSvg(output.condylePosMm.x, output.condylePosMm.y);
  const tTotal = Math.max(0, -output.condylePosMm.x);

  // Physiological tilt along eminence slope + pathology discAngleDeg
  const slopeTiltDeg = getEminenceTiltDeg(tTotal) * 0.65;
  const totalDiscDeg = slopeTiltDeg + output.discAngleDeg;

  // Biconcave disc in local condylar pixel coords (centered over top of condyle at y ≈ -5.6 mm)
  const d = (xMm: number, yMm: number) => ({ x: xMm * s, y: yMm * s });
  const pAntTip = d(-5.6, -3.4);
  const pAntSup = d(-3.6, -6.5);
  const pIntSup = d(0, -5.8);
  const pPostSup = d(4.2, -6.8);
  const pPostTip = d(6.0, -4.3);
  const pPostInf = d(3.5, -4.1);
  const pIntInf = d(0, -4.7);
  const pAntInf = d(-3.5, -4.0);

  const discPath = [
    `M ${pAntTip.x.toFixed(1)} ${pAntTip.y.toFixed(1)}`,
    `Q ${pAntSup.x.toFixed(1)} ${pAntSup.y.toFixed(1)} ${pIntSup.x.toFixed(1)} ${pIntSup.y.toFixed(1)}`,
    `Q ${pPostSup.x.toFixed(1)} ${pPostSup.y.toFixed(1)} ${pPostTip.x.toFixed(1)} ${pPostTip.y.toFixed(1)}`,
    `Q ${pPostInf.x.toFixed(1)} ${pPostInf.y.toFixed(1)} ${pIntInf.x.toFixed(1)} ${pIntInf.y.toFixed(1)}`,
    `Q ${pAntInf.x.toFixed(1)} ${pAntInf.y.toFixed(1)} ${pAntTip.x.toFixed(1)} ${pAntTip.y.toFixed(1)}`,
    'Z',
  ].join(' ');

  const discCenterOffset = rotateSvgOffset(d(0, -5.4), totalDiscDeg);
  const discCenterSvg = {
    x: condylePx.x + discCenterOffset.x,
    y: condylePx.y + discCenterOffset.y,
  };

  // Retrodiscal bilaminar zone stretching from posterior disc band to posterior fossa wall
  const postBandUpperOffset = rotateSvgOffset(d(5.2, -5.6), totalDiscDeg);
  const postBandMidOffset = rotateSvgOffset(d(5.8, -4.6), totalDiscDeg);
  const postBandLowerOffset = rotateSvgOffset(d(5.0, -3.7), totalDiscDeg);

  const bandUpper = { x: condylePx.x + postBandUpperOffset.x, y: condylePx.y + postBandUpperOffset.y };
  const bandMid = { x: condylePx.x + postBandMidOffset.x, y: condylePx.y + postBandMidOffset.y };
  const bandLower = { x: condylePx.x + postBandLowerOffset.x, y: condylePx.y + postBandLowerOffset.y };

  const anchorUpper = mmToSvg(8.5, -3.4);
  const anchorMid = mmToSvg(9.2, -1.2);
  const anchorLower = mmToSvg(8.6, 1.4);

  const bilaminarPaths = [
    `M ${bandUpper.x.toFixed(1)} ${bandUpper.y.toFixed(1)} Q ${((bandUpper.x + anchorUpper.x) / 2).toFixed(1)} ${(Math.min(bandUpper.y, anchorUpper.y) - 3).toFixed(1)} ${anchorUpper.x.toFixed(1)} ${anchorUpper.y.toFixed(1)}`,
    `M ${bandMid.x.toFixed(1)} ${bandMid.y.toFixed(1)} L ${anchorMid.x.toFixed(1)} ${anchorMid.y.toFixed(1)}`,
    `M ${bandLower.x.toFixed(1)} ${bandLower.y.toFixed(1)} Q ${((bandLower.x + anchorLower.x) / 2).toFixed(1)} ${(Math.max(bandLower.y, anchorLower.y) + 2).toFixed(1)} ${anchorLower.x.toFixed(1)} ${anchorLower.y.toFixed(1)}`,
  ];

  const bilaminarMidSvg = {
    x: (bandMid.x + anchorMid.x) / 2,
    y: (bandMid.y + anchorMid.y) / 2,
  };

  // Muscle vectors
  const masseterOrigin = mmToSvg(-32, -4.5);
  const masseterInsertMm = transformMandibleMm({ x: -12, y: 48 }, output.condylePosMm, output.effectiveRotationDeg);
  const masseterInsert = mmToSvg(masseterInsertMm.x, masseterInsertMm.y);

  const temporalisOrigin = mmToSvg(-14, -24);
  const coronoidMm = transformMandibleMm({ x: -24.5, y: 4.5 }, output.condylePosMm, output.effectiveRotationDeg);
  const temporalisInsert = mmToSvg(coronoidMm.x, coronoidMm.y);

  const latPterygoidOrigin = mmToSvg(-33, 4.5);
  const condyleNeckMm = transformMandibleMm({ x: -4.2, y: 3.0 }, output.condylePosMm, output.effectiveRotationDeg);
  const latPterygoidInsert = mmToSvg(condyleNeckMm.x, condyleNeckMm.y);

  return {
    discPath,
    discCenterSvg,
    discTransform: `translate(${condylePx.x.toFixed(2)}, ${condylePx.y.toFixed(2)}) rotate(${totalDiscDeg.toFixed(2)})`,
    bilaminarPaths,
    bilaminarMidSvg,
    discColorVar: getDiscColorVar(input.discState, output),
    masseterLine: {
      from: masseterInsert,
      to: masseterOrigin,
      mid: {
        x: (masseterInsert.x + masseterOrigin.x) / 2,
        y: (masseterInsert.y + masseterOrigin.y) / 2,
      },
    },
    temporalisLine: {
      from: temporalisInsert,
      to: temporalisOrigin,
      mid: {
        x: (temporalisInsert.x + temporalisOrigin.x) / 2,
        y: (temporalisInsert.y + temporalisOrigin.y) / 2,
      },
    },
    lateralPterygoidLine: {
      from: latPterygoidInsert,
      to: latPterygoidOrigin,
      mid: {
        x: (latPterygoidInsert.x + latPterygoidOrigin.x) / 2,
        y: (latPterygoidInsert.y + latPterygoidOrigin.y) / 2,
      },
    },
  };
}

/**
 * Solve the best rotationDeg ∈ [0, 34] whose resulting chin handle SVG position
 * matches the user's pointer coordinates (svgX, svgY) with zero feedback jitter.
 */
export function solveRotationDegFromPointer(
  svgX: number,
  svgY: number,
  baseInput: JawInput,
): number {
  const targetMm = svgToMm(svgX, svgY);
  const chinLocal: SvgPoint = { x: -87.5, y: 58.0 };

  let bestDeg = baseInput.rotationDeg;
  let bestDistSq = Number.POSITIVE_INFINITY;

  // Coarse 1-deg scan (0..34)
  for (let deg = 0; deg <= 34; deg += 1) {
    const out = solveJaw({ ...baseInput, rotationDeg: deg });
    const chinMm = transformMandibleMm(chinLocal, out.condylePosMm, out.effectiveRotationDeg);
    const dx = chinMm.x - targetMm.x;
    const dy = chinMm.y - targetMm.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestDeg = deg;
    }
  }

  // Fine 0.25-deg refinement around bestDeg
  const lo = Math.max(0, bestDeg - 1);
  const hi = Math.min(34, bestDeg + 1);
  for (let deg = lo; deg <= hi; deg += 0.25) {
    const out = solveJaw({ ...baseInput, rotationDeg: deg });
    const chinMm = transformMandibleMm(chinLocal, out.condylePosMm, out.effectiveRotationDeg);
    const dx = chinMm.x - targetMm.x;
    const dy = chinMm.y - targetMm.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestDeg = deg;
    }
  }

  // Respect closed_lock effective cap cleanly without jumping above 16 if locked
  return Number(bestDeg.toFixed(1));
}

export interface PosseltEnvelopeData {
  envelopePath: string;
  hingePath: string;
  ddwrClickBlipPath: string;
  landmarks: {
    icp: SvgPoint;
    cr: SvgPoint;
    hingeEnd: SvgPoint;
    maxOpen: SvgPoint;
    maxProtrusion: SvgPoint;
  };
}

/**
 * Generate Posselt's Envelope directly from solveJaw() sweeps so output.posseltPointMm
 * rides directly on the border envelope rather than drifting outside static coordinates.
 */
export function buildPosseltEnvelope(): PosseltEnvelopeData {
  const baseHealthy: JawInput = {
    rotationDeg: 0,
    translationMm: 0,
    coupleTranslation: true,
    protrusionMm: 0,
    masseterPct: 20,
    temporalisPct: 15,
    lateralPterygoidPct: 10,
    discState: 'healthy',
  };

  // 1. Retruded CR (-1mm) -> ICP (0)
  const crOut = solveJaw({ ...baseHealthy, protrusionMm: -1, rotationDeg: 0 });
  const icpOut = solveJaw({ ...baseHealthy, protrusionMm: 0, rotationDeg: 0 });

  // 2. Posterior opening border: rotation 0 -> 34 deg
  const postOpeningPts: SvgPoint[] = [];
  const hingePts: SvgPoint[] = [];
  let hingeEndPt: SvgPoint = { x: 0, y: 0 };

  for (let deg = 0; deg <= 34; deg += 1) {
    const out = solveJaw({ ...baseHealthy, rotationDeg: deg });
    const pt = { x: out.posseltPointMm.x, y: out.posseltPointMm.y };
    postOpeningPts.push(pt);
    if (deg <= 12) {
      hingePts.push(pt);
      if (deg === 12) hingeEndPt = pt;
    }
  }

  const maxOpenPt = postOpeningPts[postOpeningPts.length - 1] ?? { x: 24, y: 50 };

  // 3. Anterior closure border (from Max Opening back up to Max Protrusion P=8, alpha=0)
  const antClosurePts: SvgPoint[] = [];
  for (let deg = 33; deg >= 0; deg -= 1) {
    const out = solveJaw({ ...baseHealthy, rotationDeg: deg, protrusionMm: 8 });
    antClosurePts.push({ x: out.posseltPointMm.x, y: out.posseltPointMm.y });
  }

  // 4. Superior protrusive border (from Max Protrusion P=8 back to ICP P=0)
  const supProtrusionPts: SvgPoint[] = [];
  for (let p = 7.5; p >= 0; p -= 0.5) {
    const out = solveJaw({ ...baseHealthy, rotationDeg: 0, protrusionMm: p });
    supProtrusionPts.push({ x: out.posseltPointMm.x, y: out.posseltPointMm.y });
  }

  const maxProtPt = solveJaw({ ...baseHealthy, rotationDeg: 0, protrusionMm: 8 }).posseltPointMm;

  const fullPolygon = [
    crOut.posseltPointMm,
    ...postOpeningPts,
    ...antClosurePts,
    ...supProtrusionPts,
  ];

  const envelopePath =
    fullPolygon
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(' ') + ' Z';

  const hingePath = hingePts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

  // DDwR subtle click deflection marker around 20-23 mm opening
  const preClick = solveJaw({ ...baseHealthy, rotationDeg: 11.5 }).posseltPointMm;
  const midClick = solveJaw({ ...baseHealthy, rotationDeg: 13.0 }).posseltPointMm;
  const postClick = solveJaw({ ...baseHealthy, rotationDeg: 14.5 }).posseltPointMm;
  const ddwrClickBlipPath = `M ${preClick.x.toFixed(2)} ${preClick.y.toFixed(2)} Q ${(midClick.x - 1.8).toFixed(2)} ${midClick.y.toFixed(2)} ${postClick.x.toFixed(2)} ${postClick.y.toFixed(2)}`;

  return {
    envelopePath,
    hingePath,
    ddwrClickBlipPath,
    landmarks: {
      icp: icpOut.posseltPointMm,
      cr: crOut.posseltPointMm,
      hingeEnd: hingeEndPt,
      maxOpen: maxOpenPt,
      maxProtrusion: maxProtPt,
    },
  };
}
