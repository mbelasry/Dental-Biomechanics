import {
  PERMANENT_TEETH,
  PRIMARY_TEETH,
  type ToothClass,
  type ToothRecord,
} from './dentalNomenclature';

export const ATLAS_STAGE_VIEWBOX = {
  width: 800,
  height: 500,
} as const;

export const ATLAS_PX_PER_MM = 7.5;

export interface AtlasToothLayout {
  fdi: string;
  x: number;
  y: number;
  /** Rotation in degrees around (x, y); local -y points labially/buccally (outward) */
  angleDeg: number;
  width: number;
  depth: number;
  /** Outer nomenclature code anchor in 800x500 viewBox space */
  lx: number;
  ly: number;
  /** Local-space SVG path for crown outline */
  crownPath: string;
  /** Local-space SVG path for occlusal/incisal anatomy */
  detailPath: string;
  /** Local-space SVG path for pulp chamber & orifices */
  pulpPath: string;
}

interface Vec2 {
  x: number;
  y: number;
}

interface BezierSample {
  t: number;
  s: number;
  pt: Vec2;
  normal: Vec2;
}

function cubicBezier(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function cubicBezierTangent(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const u = 1 - t;
  return {
    x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
    y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
  };
}

function buildQuadrantSamples(quadrant: 1 | 2 | 3 | 4, steps = 240): BezierSample[] {
  const isMax = quadrant === 1 || quadrant === 2;
  const sideSign = quadrant === 1 || quadrant === 4 ? -1 : 1;

  const p0: Vec2 = isMax ? { x: 400, y: 98 } : { x: 400, y: 396 };
  const p1: Vec2 = isMax
    ? { x: 400 + sideSign * 112, y: 96 }
    : { x: 400 + sideSign * 102, y: 398 };
  const p2: Vec2 = isMax
    ? { x: 400 + sideSign * 204, y: 136 }
    : { x: 400 + sideSign * 194, y: 358 };
  const p3: Vec2 = isMax
    ? { x: 400 + sideSign * 218, y: 214 }
    : { x: 400 + sideSign * 212, y: 282 };

  const samples: BezierSample[] = [];
  let accumS = 0;
  let prev = p0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = cubicBezier(p0, p1, p2, p3, t);
    if (i > 0) {
      accumS += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    }
    prev = pt;

    const tan = cubicBezierTangent(p0, p1, p2, p3, t);
    const len = Math.hypot(tan.x, tan.y) || 1;
    const tx = tan.x / len;
    const ty = tan.y / len;

    // Outward normal away from arch interior:
    // Q1 (max right, x<400): (-ty, tx) -> at t=0 (-1,0) gives (0,-1) UP
    // Q2 (max left,  x>400): (ty, -tx) -> at t=0 (1,0)  gives (0,-1) UP
    // Q4 (mand right,x<400): (ty, -tx) -> at t=0 (-1,0) gives (0,+1) DOWN
    // Q3 (mand left, x>400): (-ty, tx) -> at t=0 (1,0)  gives (0,+1) DOWN
    const flipNormal = quadrant === 1 || quadrant === 3;
    const normal: Vec2 = flipNormal ? { x: -ty, y: tx } : { x: ty, y: -tx };

    samples.push({ t, s: accumS, pt, normal });
  }

  return samples;
}

function buildPrimaryQuadrantSamples(quadrant: 5 | 6 | 7 | 8, steps = 200): BezierSample[] {
  const isMax = quadrant === 5 || quadrant === 6;
  const sideSign = quadrant === 5 || quadrant === 8 ? -1 : 1;

  const p0: Vec2 = isMax ? { x: 400, y: 112 } : { x: 400, y: 384 };
  const p1: Vec2 = isMax
    ? { x: 400 + sideSign * 86, y: 110 }
    : { x: 400 + sideSign * 80, y: 386 };
  const p2: Vec2 = isMax
    ? { x: 400 + sideSign * 148, y: 142 }
    : { x: 400 + sideSign * 142, y: 352 };
  const p3: Vec2 = isMax
    ? { x: 400 + sideSign * 158, y: 204 }
    : { x: 400 + sideSign * 154, y: 292 };

  const samples: BezierSample[] = [];
  let accumS = 0;
  let prev = p0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = cubicBezier(p0, p1, p2, p3, t);
    if (i > 0) {
      accumS += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    }
    prev = pt;

    const tan = cubicBezierTangent(p0, p1, p2, p3, t);
    const len = Math.hypot(tan.x, tan.y) || 1;
    const tx = tan.x / len;
    const ty = tan.y / len;

    // Q5 (max right) mirrors Q1; Q6 (max left) mirrors Q2;
    // Q7 (mand left) mirrors Q3; Q8 (mand right) mirrors Q4
    const flipNormal = quadrant === 5 || quadrant === 7;
    const normal: Vec2 = flipNormal ? { x: -ty, y: tx } : { x: ty, y: -tx };

    samples.push({ t, s: accumS, pt, normal });
  }

  return samples;
}

function sampleAtArcLength(samples: BezierSample[], targetS: number): BezierSample {
  const first = samples[0]!;
  const last = samples[samples.length - 1] ?? first;
  const clamped = Math.max(0, Math.min(last.s, targetS));
  for (let i = 1; i < samples.length; i++) {
    const prev = samples[i - 1];
    const curr = samples[i];
    if (!prev || !curr) continue;
    if (curr.s >= clamped) {
      const span = curr.s - prev.s || 1;
      const ratio = (clamped - prev.s) / span;
      const nx = prev.normal.x + (curr.normal.x - prev.normal.x) * ratio;
      const ny = prev.normal.y + (curr.normal.y - prev.normal.y) * ratio;
      const nLen = Math.hypot(nx, ny) || 1;
      return {
        t: prev.t + (curr.t - prev.t) * ratio,
        s: clamped,
        pt: {
          x: prev.pt.x + (curr.pt.x - prev.pt.x) * ratio,
          y: prev.pt.y + (curr.pt.y - prev.pt.y) * ratio,
        },
        normal: { x: nx / nLen, y: ny / nLen },
      };
    }
  }
  return last;
}

function getToothBoxSize(tooth: ToothRecord): { w: number; d: number } {
  const isMax = tooth.arch === 'maxillary';
  if (tooth.dentition === 'primary') {
    switch (tooth.position) {
      case 1:
        return isMax ? { w: 23, d: 18 } : { w: 18, d: 16 };
      case 2:
        return isMax ? { w: 19.5, d: 17 } : { w: 18.5, d: 16.5 };
      case 3:
        return isMax ? { w: 22.5, d: 20 } : { w: 21, d: 19 };
      case 4:
        // Primary first molar -> molar-sized rather than premolar-sized
        return isMax ? { w: 27, d: 27.5 } : { w: 28, d: 25 };
      case 5:
      default:
        // Primary second molar -> large molar proportions
        return isMax ? { w: 31, d: 30 } : { w: 33, d: 28.5 };
    }
  }

  switch (tooth.position) {
    case 1:
      return isMax ? { w: 28, d: 21 } : { w: 21, d: 19 };
    case 2:
      return isMax ? { w: 23, d: 19.5 } : { w: 22, d: 19.5 };
    case 3:
      return isMax ? { w: 25, d: 23.5 } : { w: 24, d: 22 };
    case 4:
      return isMax ? { w: 24, d: 26.5 } : { w: 24, d: 24.5 };
    case 5:
      return isMax ? { w: 23.5, d: 26.5 } : { w: 25, d: 25.5 };
    case 6:
      return isMax ? { w: 33, d: 32 } : { w: 35, d: 30 };
    case 7:
      return isMax ? { w: 30, d: 30 } : { w: 33, d: 29 };
    case 8:
      return isMax ? { w: 27, d: 27 } : { w: 30, d: 27 };
  }
}

function buildLocalCrownPaths(
  toothClass: ToothClass,
  w: number,
  d: number,
  rootCount: number,
): { crownPath: string; detailPath: string; pulpPath: string } {
  const hw = w * 0.5;
  const hd = d * 0.5;

  if (toothClass === 'incisor') {
    // Broad labial edge (-y), tapered lingual cingulum (+y)
    const crownPath = [
      `M ${(-hw * 0.92).toFixed(1)} ${(-hd * 0.65).toFixed(1)}`,
      `Q 0 ${(-hd * 1.05).toFixed(1)} ${(hw * 0.92).toFixed(1)} ${(-hd * 0.65).toFixed(1)}`,
      `C ${(hw * 1.02).toFixed(1)} ${(-hd * 0.1).toFixed(1)} ${(hw * 0.78).toFixed(1)} ${(hd * 0.75).toFixed(1)} 0 ${(hd * 0.98).toFixed(1)}`,
      `C ${(-hw * 0.78).toFixed(1)} ${(hd * 0.75).toFixed(1)} ${(-hw * 1.02).toFixed(1)} ${(-hd * 0.1).toFixed(1)} ${(-hw * 0.92).toFixed(1)} ${(-hd * 0.65).toFixed(1)}`,
      'Z',
    ].join(' ');

    const detailPath = [
      `M ${(-hw * 0.72).toFixed(1)} ${(-hd * 0.42).toFixed(1)}`,
      `Q 0 ${(-hd * 0.58).toFixed(1)} ${(hw * 0.72).toFixed(1)} ${(-hd * 0.42).toFixed(1)}`,
      `M ${(-hw * 0.42).toFixed(1)} ${(hd * 0.28).toFixed(1)}`,
      `Q 0 ${(hd * 0.52).toFixed(1)} ${(hw * 0.42).toFixed(1)} ${(hd * 0.28).toFixed(1)}`,
    ].join(' ');

    const pulpPath = `M ${(-hw * 0.36).toFixed(1)} ${(-hd * 0.12).toFixed(1)} A ${(hw * 0.36).toFixed(1)} ${(hd * 0.26).toFixed(1)} 0 1 0 ${(hw * 0.36).toFixed(1)} ${(-hd * 0.12).toFixed(1)} A ${(hw * 0.36).toFixed(1)} ${(hd * 0.26).toFixed(1)} 0 1 0 ${(-hw * 0.36).toFixed(1)} ${(-hd * 0.12).toFixed(1)} Z`;

    return { crownPath, detailPath, pulpPath };
  }

  if (toothClass === 'canine') {
    // Prominent labial cusp ridge (-y), convex mesial/distal shoulders, lingual ridge (+y)
    const crownPath = [
      `M 0 ${(-hd * 1.02).toFixed(1)}`,
      `C ${(hw * 0.65).toFixed(1)} ${(-hd * 0.92).toFixed(1)} ${(hw * 1.02).toFixed(1)} ${(-hd * 0.25).toFixed(1)} ${(hw * 0.92).toFixed(1)} ${(hd * 0.25).toFixed(1)}`,
      `C ${(hw * 0.78).toFixed(1)} ${(hd * 0.78).toFixed(1)} ${(hw * 0.35).toFixed(1)} ${(hd * 1.0).toFixed(1)} 0 ${(hd * 1.0).toFixed(1)}`,
      `C ${(-hw * 0.35).toFixed(1)} ${(hd * 1.0).toFixed(1)} ${(-hw * 0.78).toFixed(1)} ${(hd * 0.78).toFixed(1)} ${(-hw * 0.92).toFixed(1)} ${(hd * 0.25).toFixed(1)}`,
      `C ${(-hw * 1.02).toFixed(1)} ${(-hd * 0.25).toFixed(1)} ${(-hw * 0.65).toFixed(1)} ${(-hd * 0.92).toFixed(1)} 0 ${(-hd * 1.02).toFixed(1)}`,
      'Z',
    ].join(' ');

    const detailPath = [
      `M 0 ${(-hd * 0.78).toFixed(1)} L 0 ${(hd * 0.72).toFixed(1)}`,
      `M ${(-hw * 0.62).toFixed(1)} ${(-hd * 0.22).toFixed(1)} Q 0 ${(-hd * 0.45).toFixed(1)} ${(hw * 0.62).toFixed(1)} ${(-hd * 0.22).toFixed(1)}`,
    ].join(' ');

    const pulpPath = `M 0 ${(-hd * 0.36).toFixed(1)} A ${(hw * 0.28).toFixed(1)} ${(hd * 0.34).toFixed(1)} 0 1 0 0 ${(hd * 0.34).toFixed(1)} A ${(hw * 0.28).toFixed(1)} ${(hd * 0.34).toFixed(1)} 0 1 0 0 ${(-hd * 0.36).toFixed(1)} Z`;

    return { crownPath, detailPath, pulpPath };
  }

  if (toothClass === 'premolar') {
    // Ovoid-hexagonal bicuspid silhouette
    const crownPath = [
      `M 0 ${(-hd * 0.98).toFixed(1)}`,
      `C ${(hw * 0.75).toFixed(1)} ${(-hd * 0.96).toFixed(1)} ${(hw * 1.02).toFixed(1)} ${(-hd * 0.48).toFixed(1)} ${(hw * 0.98).toFixed(1)} 0`,
      `C ${(hw * 1.0).toFixed(1)} ${(hd * 0.55).toFixed(1)} ${(hw * 0.68).toFixed(1)} ${(hd * 0.98).toFixed(1)} 0 ${(hd * 0.98).toFixed(1)}`,
      `C ${(-hw * 0.68).toFixed(1)} ${(hd * 0.98).toFixed(1)} ${(-hw * 1.0).toFixed(1)} ${(hd * 0.55).toFixed(1)} ${(-hw * 0.98).toFixed(1)} 0`,
      `C ${(-hw * 1.02).toFixed(1)} ${(-hd * 0.48).toFixed(1)} ${(-hw * 0.75).toFixed(1)} ${(-hd * 0.96).toFixed(1)} 0 ${(-hd * 0.98).toFixed(1)}`,
      'Z',
    ].join(' ');

    const detailPath = [
      `M ${(-hw * 0.56).toFixed(1)} 0 L ${(hw * 0.56).toFixed(1)} 0`,
      `M ${(-hw * 0.56).toFixed(1)} 0 L ${(-hw * 0.72).toFixed(1)} ${(-hd * 0.2).toFixed(1)}`,
      `M ${(-hw * 0.56).toFixed(1)} 0 L ${(-hw * 0.72).toFixed(1)} ${(hd * 0.2).toFixed(1)}`,
      `M ${(hw * 0.56).toFixed(1)} 0 L ${(hw * 0.72).toFixed(1)} ${(-hd * 0.2).toFixed(1)}`,
      `M ${(hw * 0.56).toFixed(1)} 0 L ${(hw * 0.72).toFixed(1)} ${(hd * 0.2).toFixed(1)}`,
    ].join(' ');

    const pulpPath =
      rootCount >= 2
        ? [
            `M 0 ${(-hd * 0.42).toFixed(1)} A ${(hw * 0.24).toFixed(1)} ${(hd * 0.18).toFixed(1)} 0 1 0 0 ${(-hd * 0.06).toFixed(1)} A ${(hw * 0.24).toFixed(1)} ${(hd * 0.18).toFixed(1)} 0 1 0 0 ${(-hd * 0.42).toFixed(1)} Z`,
            `M 0 ${(hd * 0.06).toFixed(1)} A ${(hw * 0.24).toFixed(1)} ${(hd * 0.18).toFixed(1)} 0 1 0 0 ${(hd * 0.42).toFixed(1)} A ${(hw * 0.24).toFixed(1)} ${(hd * 0.18).toFixed(1)} 0 1 0 0 ${(hd * 0.06).toFixed(1)} Z`,
          ].join(' ')
        : `M 0 ${(-hd * 0.34).toFixed(1)} A ${(hw * 0.26).toFixed(1)} ${(hd * 0.34).toFixed(1)} 0 1 0 0 ${(hd * 0.34).toFixed(1)} A ${(hw * 0.26).toFixed(1)} ${(hd * 0.34).toFixed(1)} 0 1 0 0 ${(-hd * 0.34).toFixed(1)} Z`;

    return { crownPath, detailPath, pulpPath };
  }

  // Molar: broad multi-cusp rhomboidal/rectangular occlusal table
  const crownPath = [
    `M ${(-hw * 0.58).toFixed(1)} ${(-hd * 0.96).toFixed(1)}`,
    `Q 0 ${(-hd * 0.84).toFixed(1)} ${(hw * 0.58).toFixed(1)} ${(-hd * 0.96).toFixed(1)}`,
    `C ${(hw * 0.98).toFixed(1)} ${(-hd * 0.9).toFixed(1)} ${(hw * 1.04).toFixed(1)} ${(-hd * 0.36).toFixed(1)} ${(hw * 0.95).toFixed(1)} 0`,
    `C ${(hw * 1.04).toFixed(1)} ${(hd * 0.36).toFixed(1)} ${(hw * 0.96).toFixed(1)} ${(hd * 0.92).toFixed(1)} ${(hw * 0.56).toFixed(1)} ${(hd * 0.96).toFixed(1)}`,
    `Q 0 ${(hd * 0.84).toFixed(1)} ${(-hw * 0.56).toFixed(1)} ${(hd * 0.96).toFixed(1)}`,
    `C ${(-hw * 0.96).toFixed(1)} ${(hd * 0.92).toFixed(1)} ${(-hw * 1.04).toFixed(1)} ${(hd * 0.36).toFixed(1)} ${(-hw * 0.95).toFixed(1)} 0`,
    `C ${(-hw * 1.04).toFixed(1)} ${(-hd * 0.36).toFixed(1)} ${(-hw * 0.98).toFixed(1)} ${(-hd * 0.9).toFixed(1)} ${(-hw * 0.58).toFixed(1)} ${(-hd * 0.96).toFixed(1)}`,
    'Z',
  ].join(' ');

  const detailPath = [
    // Central developmental groove + buccal/lingual grooves
    `M ${(-hw * 0.62).toFixed(1)} 0 L ${(hw * 0.62).toFixed(1)} 0`,
    `M 0 ${(-hd * 0.64).toFixed(1)} L 0 ${(hd * 0.64).toFixed(1)}`,
    `M ${(-hw * 0.62).toFixed(1)} 0 L ${(-hw * 0.78).toFixed(1)} ${(-hd * 0.24).toFixed(1)}`,
    `M ${(-hw * 0.62).toFixed(1)} 0 L ${(-hw * 0.78).toFixed(1)} ${(hd * 0.24).toFixed(1)}`,
    `M ${(hw * 0.62).toFixed(1)} 0 L ${(hw * 0.78).toFixed(1)} ${(-hd * 0.24).toFixed(1)}`,
    `M ${(hw * 0.62).toFixed(1)} 0 L ${(hw * 0.78).toFixed(1)} ${(hd * 0.24).toFixed(1)}`,
  ].join(' ');

  // Pulp chamber + canal horns
  const pulpPath = [
    `M ${(-hw * 0.34).toFixed(1)} ${(-hd * 0.26).toFixed(1)}`,
    `L ${(hw * 0.34).toFixed(1)} ${(-hd * 0.26).toFixed(1)}`,
    `L ${(hw * 0.34).toFixed(1)} ${(hd * 0.26).toFixed(1)}`,
    `L ${(-hw * 0.34).toFixed(1)} ${(hd * 0.26).toFixed(1)} Z`,
  ].join(' ');

  return { crownPath, detailPath, pulpPath };
}

function buildArchBonePath(qRight: BezierSample[], qLeft: BezierSample[], isMax: boolean): string {
  const outerPad = 19;
  const innerPad = 21;
  const ptsOuter: Vec2[] = [];
  const ptsInner: Vec2[] = [];

  // Traverse from right posterior (Q1/Q4/Q5/Q8 end) -> midline -> left posterior (Q2/Q3/Q6/Q7 end)
  for (let i = qRight.length - 1; i >= 0; i -= 12) {
    const s = qRight[i];
    if (!s) continue;
    ptsOuter.push({ x: s.pt.x + s.normal.x * outerPad, y: s.pt.y + s.normal.y * outerPad });
    ptsInner.push({ x: s.pt.x - s.normal.x * innerPad, y: s.pt.y - s.normal.y * innerPad });
  }
  for (let i = 0; i < qLeft.length; i += 12) {
    const s = qLeft[i];
    if (!s) continue;
    ptsOuter.push({ x: s.pt.x + s.normal.x * outerPad, y: s.pt.y + s.normal.y * outerPad });
    ptsInner.push({ x: s.pt.x - s.normal.x * innerPad, y: s.pt.y - s.normal.y * innerPad });
  }

  // Ensure exact end samples included
  const endR = qRight[qRight.length - 1];
  const endL = qLeft[qLeft.length - 1];
  if (!endR || !endL) return '';

  const startOuter = { x: endR.pt.x + endR.normal.x * outerPad, y: endR.pt.y + endR.normal.y * outerPad };
  const startInner = { x: endR.pt.x - endR.normal.x * innerPad, y: endR.pt.y - endR.normal.y * innerPad };
  const stopOuter = { x: endL.pt.x + endL.normal.x * outerPad, y: endL.pt.y + endL.normal.y * outerPad };
  const stopInner = { x: endL.pt.x - endL.normal.x * innerPad, y: endL.pt.y - endL.normal.y * innerPad };

  const capDy = isMax ? 14 : -14;
  const segments: string[] = [`M ${startOuter.x.toFixed(1)} ${startOuter.y.toFixed(1)}`];

  for (const p of ptsOuter) {
    segments.push(`L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  segments.push(`L ${stopOuter.x.toFixed(1)} ${stopOuter.y.toFixed(1)}`);
  segments.push(
    `Q ${((stopOuter.x + stopInner.x) * 0.5).toFixed(1)} ${(stopOuter.y + capDy).toFixed(1)} ${stopInner.x.toFixed(1)} ${stopInner.y.toFixed(1)}`,
  );

  for (let i = ptsInner.length - 1; i >= 0; i--) {
    const p = ptsInner[i];
    if (!p) continue;
    segments.push(`L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  segments.push(`L ${startInner.x.toFixed(1)} ${startInner.y.toFixed(1)}`);
  segments.push(
    `Q ${((startInner.x + startOuter.x) * 0.5).toFixed(1)} ${(startOuter.y + capDy).toFixed(1)} ${startOuter.x.toFixed(1)} ${startOuter.y.toFixed(1)}`,
  );
  segments.push('Z');

  return segments.join(' ');
}

const Q1_SAMPLES = buildQuadrantSamples(1);
const Q2_SAMPLES = buildQuadrantSamples(2);
const Q3_SAMPLES = buildQuadrantSamples(3);
const Q4_SAMPLES = buildQuadrantSamples(4);

const QUADRANT_SAMPLES: Record<1 | 2 | 3 | 4, BezierSample[]> = {
  1: Q1_SAMPLES,
  2: Q2_SAMPLES,
  3: Q3_SAMPLES,
  4: Q4_SAMPLES,
};

const Q5_SAMPLES = buildPrimaryQuadrantSamples(5);
const Q6_SAMPLES = buildPrimaryQuadrantSamples(6);
const Q7_SAMPLES = buildPrimaryQuadrantSamples(7);
const Q8_SAMPLES = buildPrimaryQuadrantSamples(8);

const PRIMARY_QUADRANT_SAMPLES: Record<5 | 6 | 7 | 8, BezierSample[]> = {
  5: Q5_SAMPLES,
  6: Q6_SAMPLES,
  7: Q7_SAMPLES,
  8: Q8_SAMPLES,
};

export const MAXILLARY_BONE_PATH = buildArchBonePath(Q1_SAMPLES, Q2_SAMPLES, true);
export const MANDIBULAR_BONE_PATH = buildArchBonePath(Q4_SAMPLES, Q3_SAMPLES, false);

export const PRIMARY_MAXILLARY_BONE_PATH = buildArchBonePath(Q5_SAMPLES, Q6_SAMPLES, true);
export const PRIMARY_MANDIBULAR_BONE_PATH = buildArchBonePath(Q8_SAMPLES, Q7_SAMPLES, false);

function buildArchLayout(): Record<string, AtlasToothLayout> {
  const layout: Record<string, AtlasToothLayout> = {};
  const quadrants: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];

  for (const q of quadrants) {
    const qTeeth = PERMANENT_TEETH.filter((t) => t.quadrant === q).sort(
      (a, b) => a.position - b.position,
    );
    const samples = QUADRANT_SAMPLES[q];
    let cursorS = 5.5; // half-midline clearance from x=400

    for (const tooth of qTeeth) {
      const { w, d } = getToothBoxSize(tooth);
      const centerS = cursorS + w * 0.5;
      cursorS += w + 3.4; // clean interproximal gap

      const sample = sampleAtArcLength(samples, centerS);
      const angleDeg = (Math.atan2(sample.normal.x, -sample.normal.y) * 180) / Math.PI;
      const labelDist = d * 0.5 + 13.5;

      const { crownPath, detailPath, pulpPath } = buildLocalCrownPaths(
        tooth.toothClass,
        w,
        d,
        tooth.rootCount,
      );

      layout[tooth.fdi] = {
        fdi: tooth.fdi,
        x: Number(sample.pt.x.toFixed(2)),
        y: Number(sample.pt.y.toFixed(2)),
        angleDeg: Number(angleDeg.toFixed(2)),
        width: w,
        depth: d,
        lx: Number((sample.pt.x + sample.normal.x * labelDist).toFixed(2)),
        ly: Number((sample.pt.y + sample.normal.y * labelDist).toFixed(2)),
        crownPath,
        detailPath,
        pulpPath,
      };
    }
  }

  return layout;
}

function buildPrimaryArchLayout(): Record<string, AtlasToothLayout> {
  const layout: Record<string, AtlasToothLayout> = {};
  const quadrants: Array<5 | 6 | 7 | 8> = [5, 6, 7, 8];

  for (const q of quadrants) {
    const qTeeth = PRIMARY_TEETH.filter((t) => t.quadrant === q).sort(
      (a, b) => a.position - b.position,
    );
    const samples = PRIMARY_QUADRANT_SAMPLES[q];
    let cursorS = 6.0;

    for (const tooth of qTeeth) {
      const { w, d } = getToothBoxSize(tooth);
      const centerS = cursorS + w * 0.5;
      cursorS += w + 4.2;

      const sample = sampleAtArcLength(samples, centerS);
      const angleDeg = (Math.atan2(sample.normal.x, -sample.normal.y) * 180) / Math.PI;
      const labelDist = d * 0.5 + 14.0;

      const { crownPath, detailPath, pulpPath } = buildLocalCrownPaths(
        tooth.toothClass,
        w,
        d,
        tooth.rootCount,
      );

      layout[tooth.fdi] = {
        fdi: tooth.fdi,
        x: Number(sample.pt.x.toFixed(2)),
        y: Number(sample.pt.y.toFixed(2)),
        angleDeg: Number(angleDeg.toFixed(2)),
        width: w,
        depth: d,
        lx: Number((sample.pt.x + sample.normal.x * labelDist).toFixed(2)),
        ly: Number((sample.pt.y + sample.normal.y * labelDist).toFixed(2)),
        crownPath,
        detailPath,
        pulpPath,
      };
    }
  }

  return layout;
}

export const ATLAS_ARCH_LAYOUT: Record<string, AtlasToothLayout> = buildArchLayout();
export const ATLAS_PRIMARY_ARCH_LAYOUT: Record<string, AtlasToothLayout> = buildPrimaryArchLayout();

export interface ToothMorphologySvgData {
  viewBox: string;
  cejY: number;
  crestY: number;
  apexY: number;
  incisalY: number;
  enamelPath: string;
  dentinPath: string;
  pulpPath: string;
  bonePath: string;
}

/**
 * Generates a crisp sagittal/buccolingual root & canal morphology diagram
 * for the side-panel inspector (140×160 viewBox, crown pointing up).
 */
export function buildToothMorphologySvg(tooth: ToothRecord): ToothMorphologySvgData {
  const cx = 70;
  const cejY = 62;
  const pxPerMm = 4.6;
  const crownH = Math.max(26, tooth.crownLengthMm * pxPerMm);
  const rootH = Math.max(46, tooth.rootLengthMm * pxPerMm);
  const incisalY = cejY - crownH;
  const apexY = Math.min(150, cejY + rootH);
  const crestY = cejY + 7;

  const crownHalfW =
    tooth.toothClass === 'molar'
      ? 24
      : tooth.toothClass === 'premolar'
        ? 18
        : tooth.toothClass === 'canine'
          ? 16
          : 15;
  const neckHalfW = crownHalfW * 0.72;

  // Enamel crown silhouette
  let enamelPath: string;
  if (tooth.toothClass === 'incisor') {
    enamelPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx - crownHalfW * 1.05).toFixed(1)} ${(cejY - crownH * 0.45).toFixed(1)} ${(cx - crownHalfW * 0.85).toFixed(1)} ${(incisalY + 3).toFixed(1)} ${(cx - crownHalfW * 0.65).toFixed(1)} ${incisalY.toFixed(1)}`,
      `L ${(cx + crownHalfW * 0.65).toFixed(1)} ${incisalY.toFixed(1)}`,
      `C ${(cx + crownHalfW * 0.85).toFixed(1)} ${(incisalY + 3).toFixed(1)} ${(cx + crownHalfW * 1.05).toFixed(1)} ${(cejY - crownH * 0.45).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');
  } else if (tooth.toothClass === 'canine') {
    enamelPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx - crownHalfW * 1.08).toFixed(1)} ${(cejY - crownH * 0.45).toFixed(1)} ${(cx - crownHalfW * 0.65).toFixed(1)} ${(incisalY + 8).toFixed(1)} ${cx} ${incisalY.toFixed(1)}`,
      `C ${(cx + crownHalfW * 0.65).toFixed(1)} ${(incisalY + 8).toFixed(1)} ${(cx + crownHalfW * 1.08).toFixed(1)} ${(cejY - crownH * 0.45).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');
  } else if (tooth.toothClass === 'premolar') {
    enamelPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx - crownHalfW * 1.08).toFixed(1)} ${(cejY - crownH * 0.5).toFixed(1)} ${(cx - crownHalfW * 0.8).toFixed(1)} ${(incisalY + 3).toFixed(1)} ${(cx - crownHalfW * 0.45).toFixed(1)} ${incisalY.toFixed(1)}`,
      `Q ${cx} ${(incisalY + 6).toFixed(1)} ${(cx + crownHalfW * 0.45).toFixed(1)} ${incisalY.toFixed(1)}`,
      `C ${(cx + crownHalfW * 0.8).toFixed(1)} ${(incisalY + 3).toFixed(1)} ${(cx + crownHalfW * 1.08).toFixed(1)} ${(cejY - crownH * 0.5).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');
  } else {
    // Molar crown with occlusal cusps
    enamelPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx - crownHalfW * 1.08).toFixed(1)} ${(cejY - crownH * 0.55).toFixed(1)} ${(cx - crownHalfW).toFixed(1)} ${(incisalY + 2).toFixed(1)} ${(cx - crownHalfW * 0.52).toFixed(1)} ${incisalY.toFixed(1)}`,
      `Q ${(cx - crownHalfW * 0.22).toFixed(1)} ${(incisalY + 6).toFixed(1)} ${cx} ${(incisalY + 2).toFixed(1)}`,
      `Q ${(cx + crownHalfW * 0.22).toFixed(1)} ${(incisalY + 6).toFixed(1)} ${(cx + crownHalfW * 0.52).toFixed(1)} ${incisalY.toFixed(1)}`,
      `C ${(cx + crownHalfW).toFixed(1)} ${(incisalY + 2).toFixed(1)} ${(cx + crownHalfW * 1.08).toFixed(1)} ${(cejY - crownH * 0.55).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');
  }

  // Root dentin + pulp canals based on rootCount (1, 2, or 3)
  let dentinPath: string;
  let pulpPath: string;
  const furcY = cejY + (apexY - cejY) * 0.34;
  const chamberTopY = cejY - crownH * 0.42;

  if (tooth.rootCount === 1) {
    dentinPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx + neckHalfW * 0.92).toFixed(1)} ${(cejY + rootH * 0.42).toFixed(1)} ${(cx + 5).toFixed(1)} ${(apexY - 8).toFixed(1)} ${cx} ${apexY.toFixed(1)}`,
      `C ${(cx - 5).toFixed(1)} ${(apexY - 8).toFixed(1)} ${(cx - neckHalfW * 0.92).toFixed(1)} ${(cejY + rootH * 0.42).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');

    const chamberW = neckHalfW * 0.38;
    pulpPath = [
      `M ${(cx - chamberW).toFixed(1)} ${cejY}`,
      `Q ${(cx - chamberW).toFixed(1)} ${chamberTopY.toFixed(1)} ${cx} ${(chamberTopY - 3).toFixed(1)}`,
      `Q ${(cx + chamberW).toFixed(1)} ${chamberTopY.toFixed(1)} ${(cx + chamberW).toFixed(1)} ${cejY}`,
      `L ${(cx + 1.4).toFixed(1)} ${(apexY - 4).toFixed(1)}`,
      `L ${(cx - 1.4).toFixed(1)} ${(apexY - 4).toFixed(1)} Z`,
    ].join(' ');
  } else if (tooth.rootCount === 2) {
    const spread = tooth.toothClass === 'molar' ? 14 : 10;
    const leftApexX = cx - spread;
    const rightApexX = cx + spread;

    dentinPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx + neckHalfW * 1.05).toFixed(1)} ${(furcY + 6).toFixed(1)} ${(rightApexX + 5).toFixed(1)} ${(apexY - 12).toFixed(1)} ${rightApexX.toFixed(1)} ${apexY.toFixed(1)}`,
      `C ${(rightApexX - 4).toFixed(1)} ${(apexY - 10).toFixed(1)} ${(cx + 4).toFixed(1)} ${(furcY + 4).toFixed(1)} ${cx} ${furcY.toFixed(1)}`,
      `C ${(cx - 4).toFixed(1)} ${(furcY + 4).toFixed(1)} ${(leftApexX + 4).toFixed(1)} ${(apexY - 10).toFixed(1)} ${leftApexX.toFixed(1)} ${apexY.toFixed(1)}`,
      `C ${(leftApexX - 5).toFixed(1)} ${(apexY - 12).toFixed(1)} ${(cx - neckHalfW * 1.05).toFixed(1)} ${(furcY + 6).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');

    const cw = neckHalfW * 0.45;
    pulpPath = [
      `M ${(cx - cw).toFixed(1)} ${(cejY + 3).toFixed(1)}`,
      `L ${(cx - cw * 0.85).toFixed(1)} ${chamberTopY.toFixed(1)}`,
      `L ${(cx + cw * 0.85).toFixed(1)} ${chamberTopY.toFixed(1)}`,
      `L ${(cx + cw).toFixed(1)} ${(cejY + 3).toFixed(1)}`,
      `L ${(rightApexX + 1.2).toFixed(1)} ${(apexY - 5).toFixed(1)}`,
      `L ${(rightApexX - 1.2).toFixed(1)} ${(apexY - 5).toFixed(1)}`,
      `L ${(cx + 2.5).toFixed(1)} ${(cejY + 6).toFixed(1)}`,
      `L ${(cx - 2.5).toFixed(1)} ${(cejY + 6).toFixed(1)}`,
      `L ${(leftApexX + 1.2).toFixed(1)} ${(apexY - 5).toFixed(1)}`,
      `L ${(leftApexX - 1.2).toFixed(1)} ${(apexY - 5).toFixed(1)} Z`,
    ].join(' ');
  } else {
    // 3 roots (maxillary molars): mesiobuccal, palatal (central/longer), distobuccal
    const spread = 16;
    const leftApexX = cx - spread;
    const rightApexX = cx + spread;
    const midApexY = Math.min(152, apexY + 4);

    dentinPath = [
      `M ${(cx - neckHalfW).toFixed(1)} ${cejY}`,
      `Q ${cx} ${(cejY - 4).toFixed(1)} ${(cx + neckHalfW).toFixed(1)} ${cejY}`,
      `C ${(cx + neckHalfW * 1.05).toFixed(1)} ${(furcY + 5).toFixed(1)} ${(rightApexX + 4).toFixed(1)} ${(apexY - 12).toFixed(1)} ${rightApexX.toFixed(1)} ${(apexY - 2).toFixed(1)}`,
      `C ${(rightApexX - 3.5).toFixed(1)} ${(apexY - 10).toFixed(1)} ${(cx + 8).toFixed(1)} ${(furcY + 4).toFixed(1)} ${(cx + 5).toFixed(1)} ${furcY.toFixed(1)}`,
      `C ${(cx + 5).toFixed(1)} ${(furcY + 14).toFixed(1)} ${(cx + 3.5).toFixed(1)} ${(midApexY - 10).toFixed(1)} ${cx} ${midApexY.toFixed(1)}`,
      `C ${(cx - 3.5).toFixed(1)} ${(midApexY - 10).toFixed(1)} ${(cx - 5).toFixed(1)} ${(furcY + 14).toFixed(1)} ${(cx - 5).toFixed(1)} ${furcY.toFixed(1)}`,
      `C ${(cx - 8).toFixed(1)} ${(furcY + 4).toFixed(1)} ${(leftApexX + 3.5).toFixed(1)} ${(apexY - 10).toFixed(1)} ${leftApexX.toFixed(1)} ${(apexY - 2).toFixed(1)}`,
      `C ${(leftApexX - 4).toFixed(1)} ${(apexY - 12).toFixed(1)} ${(cx - neckHalfW * 1.05).toFixed(1)} ${(furcY + 5).toFixed(1)} ${(cx - neckHalfW).toFixed(1)} ${cejY} Z`,
    ].join(' ');

    const cw = neckHalfW * 0.5;
    pulpPath = [
      `M ${(cx - cw).toFixed(1)} ${(cejY + 3).toFixed(1)}`,
      `L ${(cx - cw * 0.85).toFixed(1)} ${chamberTopY.toFixed(1)}`,
      `L ${(cx + cw * 0.85).toFixed(1)} ${chamberTopY.toFixed(1)}`,
      `L ${(cx + cw).toFixed(1)} ${(cejY + 3).toFixed(1)}`,
      `L ${(rightApexX + 1).toFixed(1)} ${(apexY - 6).toFixed(1)}`,
      `L ${(rightApexX - 1).toFixed(1)} ${(apexY - 6).toFixed(1)}`,
      `L ${(cx + 3.5).toFixed(1)} ${(cejY + 6).toFixed(1)}`,
      `L ${(cx + 1.1).toFixed(1)} ${(midApexY - 5).toFixed(1)}`,
      `L ${(cx - 1.1).toFixed(1)} ${(midApexY - 5).toFixed(1)}`,
      `L ${(cx - 3.5).toFixed(1)} ${(cejY + 6).toFixed(1)}`,
      `L ${(leftApexX + 1).toFixed(1)} ${(apexY - 6).toFixed(1)}`,
      `L ${(leftApexX - 1).toFixed(1)} ${(apexY - 6).toFixed(1)} Z`,
    ].join(' ');
  }

  // Subtle alveolar housing silhouette behind root
  const bonePath = `M 14 ${crestY} L 126 ${crestY} L 126 156 L 14 156 Z`;

  return {
    viewBox: '0 0 140 160',
    cejY,
    crestY,
    apexY,
    incisalY,
    enamelPath,
    dentinPath,
    pulpPath,
    bonePath,
  };
}

export interface OcclusalMorphologySvgData {
  viewBox: string;
  crownOutlinePath: string;
  groovePath: string;
  ridgePaths: string[];
  cuspPoints: Array<{ x: number; y: number; code: string }>;
  fossaPoints: Array<{ x: number; y: number }>;
}

function extractCuspCode(label: string, fallback: string): string {
  const match = /\(([^)]+)\)/.exec(label);
  return match?.[1]?.trim() || fallback;
}

/**
 * Generates an enlarged occlusal/incisal surface diagram (140×120 viewBox)
 * showing crown table outline, developmental grooves, marginal/oblique ridges,
 * cusp tips, and anatomical fossae for any permanent or primary tooth.
 */
export function buildOcclusalMorphologySvg(tooth: ToothRecord): OcclusalMorphologySvgData {
  const cx = 70;
  const codes = tooth.cuspNames.en.map((n, idx) => extractCuspCode(n, `C${idx + 1}`));

  if (tooth.toothClass === 'incisor') {
    const crownOutlinePath = [
      'M 26 36',
      'Q 70 20 114 36',
      'C 118 62 104 94 70 100',
      'C 36 94 22 62 26 36 Z',
    ].join(' ');

    const groovePath = [
      'M 34 40 Q 70 33 106 40',
      'M 48 64 Q 70 76 92 64',
    ].join(' ');

    const ridgePaths = [
      'M 32 34 Q 70 27 108 34', // Incisal ridge
      'M 34 40 C 34 62 46 82 62 88', // Mesial marginal ridge
      'M 106 40 C 106 62 94 82 78 88', // Distal marginal ridge
      'M 50 86 Q 70 96 90 86', // Cingulum
    ];

    return {
      viewBox: '0 0 140 120',
      crownOutlinePath,
      groovePath,
      ridgePaths,
      cuspPoints: [],
      fossaPoints: [{ x: cx, y: 63 }],
    };
  }

  if (tooth.toothClass === 'canine') {
    const crownOutlinePath = [
      'M 70 18',
      'C 96 24 114 48 108 72',
      'C 102 94 86 102 70 102',
      'C 54 102 38 94 32 72',
      'C 26 48 44 24 70 18 Z',
    ].join(' ');

    const groovePath = [
      'M 46 56 Q 70 46 94 56',
      'M 70 32 L 70 86',
    ].join(' ');

    const ridgePaths = [
      'M 70 26 L 70 90', // Labial-lingual ridge
      'M 38 48 C 38 72 48 88 64 94', // Mesial marginal ridge
      'M 102 48 C 102 72 92 88 76 94', // Distal marginal ridge
    ];

    return {
      viewBox: '0 0 140 120',
      crownOutlinePath,
      groovePath,
      ridgePaths,
      cuspPoints: [{ x: cx, y: 36, code: codes[0] ?? 'C' }],
      fossaPoints: [
        { x: 54, y: 68 },
        { x: 86, y: 68 },
      ],
    };
  }

  if (tooth.toothClass === 'premolar') {
    const crownOutlinePath = [
      'M 70 18',
      'C 100 18 116 38 114 60',
      'C 116 82 100 102 70 102',
      'C 40 102 24 82 26 60',
      'C 24 38 40 18 70 18 Z',
    ].join(' ');

    const isThreeCusp = tooth.cuspCount === 3;
    const groovePath = isThreeCusp
      ? [
          'M 42 56 Q 70 54 98 56',
          'M 70 55 L 70 88',
          'M 42 56 L 34 46',
          'M 42 56 L 34 68',
          'M 98 56 L 106 46',
          'M 98 56 L 106 68',
        ].join(' ')
      : [
          'M 44 60 L 96 60',
          'M 44 60 L 34 48',
          'M 44 60 L 34 72',
          'M 96 60 L 106 48',
          'M 96 60 L 106 72',
        ].join(' ');

    const ridgePaths = [
      'M 34 42 C 30 54 30 66 34 78', // Mesial marginal ridge
      'M 106 42 C 110 54 110 66 106 78', // Distal marginal ridge
      'M 70 32 L 70 56', // Buccal triangular ridge
    ];

    const cuspPoints = isThreeCusp
      ? [
          { x: 70, y: 31, code: codes[0] ?? 'B' },
          { x: 48, y: 84, code: codes[1] ?? 'ML' },
          { x: 92, y: 84, code: codes[2] ?? 'DL' },
        ]
      : [
          { x: 70, y: 32, code: codes[0] ?? 'B' },
          { x: 70, y: 88, code: codes[1] ?? (tooth.arch === 'maxillary' ? 'P' : 'L') },
        ];

    return {
      viewBox: '0 0 140 120',
      crownOutlinePath,
      groovePath,
      ridgePaths,
      cuspPoints,
      fossaPoints: [
        { x: 44, y: 60 },
        { x: 96, y: 60 },
      ],
    };
  }

  // Molar (3, 4, or 5 cusps)
  const isMax = tooth.arch === 'maxillary';
  const crownOutlinePath = [
    'M 38 20',
    'Q 70 25 102 20',
    'C 118 23 122 44 118 60',
    'C 122 76 118 97 102 100',
    'Q 70 95 38 100',
    'C 22 97 18 76 22 60',
    'C 18 44 22 23 38 20 Z',
  ].join(' ');

  if (tooth.cuspCount === 3) {
    // 3-cusp molar (e.g. 18/28/54/64)
    const groovePath = [
      'M 38 58 L 96 58',
      'M 68 26 L 68 58',
      'M 38 58 L 30 46',
      'M 38 58 L 30 70',
      'M 96 58 L 106 48',
    ].join(' ');

    const ridgePaths = [
      'M 28 36 C 24 50 24 70 28 84',
      'M 112 36 C 116 50 116 70 112 84',
      'M 70 86 L 94 34', // Oblique ridge
    ];

    return {
      viewBox: '0 0 140 120',
      crownOutlinePath,
      groovePath,
      ridgePaths,
      cuspPoints: [
        { x: 44, y: 34, code: codes[0] ?? 'MB' },
        { x: 96, y: 34, code: codes[1] ?? 'DB' },
        { x: 70, y: 88, code: codes[2] ?? 'P' },
      ],
      fossaPoints:
        tooth.fossaCount >= 3
          ? [
              { x: 64, y: 58 },
              { x: 38, y: 58 },
              { x: 96, y: 58 },
            ]
          : [
              { x: 64, y: 58 },
              { x: 38, y: 58 },
            ],
    };
  }

  if (tooth.cuspCount >= 5) {
    // 5-cusp mandibular molar (36, 46, 75, 85)
    const groovePath = [
      'M 36 60 L 102 60',
      'M 58 26 L 58 60',
      'M 86 26 L 86 60',
      'M 70 60 L 70 94',
      'M 36 60 L 28 48',
      'M 36 60 L 28 72',
      'M 102 60 L 110 48',
      'M 102 60 L 110 72',
    ].join(' ');

    const ridgePaths = [
      'M 28 34 C 24 50 24 70 28 86',
      'M 112 34 C 116 50 116 70 112 86',
      'M 42 36 L 66 56',
      'M 44 84 L 66 64',
    ];

    return {
      viewBox: '0 0 140 120',
      crownOutlinePath,
      groovePath,
      ridgePaths,
      cuspPoints: [
        { x: 40, y: 33, code: codes[0] ?? 'MB' },
        { x: 74, y: 33, code: codes[1] ?? 'DB' },
        { x: 104, y: 42, code: codes[2] ?? 'D' },
        { x: 44, y: 87, code: codes[3] ?? 'ML' },
        { x: 94, y: 87, code: codes[4] ?? 'DL' },
      ],
      fossaPoints: [
        { x: 68, y: 60 },
        { x: 36, y: 60 },
        { x: 102, y: 60 },
      ],
    };
  }

  // 4-cusp molar (maxillary 16/17/26/27/55/65 or mandibular 37/47/38/48/74/84)
  const groovePath = isMax
    ? [
        'M 36 58 L 76 58',
        'M 64 26 L 64 58',
        'M 80 62 L 80 94',
        'M 78 58 L 104 68',
        'M 36 58 L 28 46',
        'M 36 58 L 28 70',
      ].join(' ')
    : [
        'M 36 60 L 104 60',
        'M 70 26 L 70 94',
        'M 36 60 L 28 48',
        'M 36 60 L 28 72',
        'M 104 60 L 112 48',
        'M 104 60 L 112 72',
      ].join(' ');

  const ridgePaths = isMax
    ? [
        'M 28 34 C 24 50 24 70 28 86',
        'M 112 34 C 116 50 116 70 112 86',
        'M 46 84 L 94 36', // Oblique ridge (MP-DB)
      ]
    : [
        'M 28 34 C 24 50 24 70 28 86',
        'M 112 34 C 116 50 116 70 112 86',
        'M 44 36 L 44 84', // Transverse ridge
      ];

  const fossaPoints =
    tooth.fossaCount >= 4
      ? [
          { x: 64, y: 58 },
          { x: 36, y: 58 },
          { x: 102, y: 66 },
          { x: 82, y: 74 },
        ]
      : tooth.fossaCount === 3
        ? [
            { x: 70, y: 60 },
            { x: 36, y: 60 },
            { x: 104, y: 60 },
          ]
        : [
            { x: 40, y: 60 },
            { x: 100, y: 60 },
          ];

  return {
    viewBox: '0 0 140 120',
    crownOutlinePath,
    groovePath,
    ridgePaths,
    cuspPoints: [
      { x: 44, y: 34, code: codes[0] ?? 'MB' },
      { x: 96, y: 34, code: codes[1] ?? 'DB' },
      { x: 44, y: 86, code: codes[2] ?? (isMax ? 'MP' : 'ML') },
      { x: 96, y: 86, code: codes[3] ?? (isMax ? 'DP' : 'DL') },
    ],
    fossaPoints,
  };
}
