import { PERMANENT_TEETH, type ToothClass, type ToothQuadrant, type ToothRecord } from './dentalNomenclature';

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

function buildQuadrantSamples(quadrant: ToothQuadrant, steps = 240): BezierSample[] {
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

  // Traverse from right posterior (Q1/Q4 end) -> midline -> left posterior (Q2/Q3 end)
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

const QUADRANT_SAMPLES: Record<ToothQuadrant, BezierSample[]> = {
  1: Q1_SAMPLES,
  2: Q2_SAMPLES,
  3: Q3_SAMPLES,
  4: Q4_SAMPLES,
};

export const MAXILLARY_BONE_PATH = buildArchBonePath(Q1_SAMPLES, Q2_SAMPLES, true);
export const MANDIBULAR_BONE_PATH = buildArchBonePath(Q4_SAMPLES, Q3_SAMPLES, false);

function buildArchLayout(): Record<string, AtlasToothLayout> {
  const layout: Record<string, AtlasToothLayout> = {};
  const quadrants: ToothQuadrant[] = [1, 2, 3, 4];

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

export const ATLAS_ARCH_LAYOUT: Record<string, AtlasToothLayout> = buildArchLayout();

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
