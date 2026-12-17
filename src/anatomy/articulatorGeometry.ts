import type { OcclusionInput, OcclusionOutput } from '../engine/types';

export const OCCLUSION_STAGE_VIEWBOX = '0 0 800 500';
export const OCCLUSION_PX_PER_MM = 6.5;

const DEG_TO_RAD = Math.PI / 180;

export interface Point2D {
  x: number;
  y: number;
}

export interface LeaderSpec {
  id: string;
  landmark: Point2D;
  elbow: Point2D;
  shelfEnd: Point2D;
  textAnchor: 'start' | 'end';
  textX: number;
  textY: number;
}

export interface ArticulatorGeometry {
  // Key landmarks (in SVG px)
  incisorRest: Point2D;
  incisorLive: Point2D;
  condyleRest: Point2D;
  condyleLive: Point2D;
  molarContactPoint: Point2D;

  // Articulator structural guides
  condylarTrackStart: Point2D;
  condylarTrackEnd: Point2D;
  incisalGuideStart: Point2D;
  incisalGuideEnd: Point2D;
  incisalPinTop: Point2D;
  incisalPinBottom: Point2D;

  // Reference lines & curves
  occlusalPlaneStart: Point2D;
  occlusalPlaneEnd: Point2D;
  curveOfSpeePath: string;

  // Anatomical SVG paths
  maxillaOutlinePath: string;
  upperIncisorCrownPath: string;
  upperIncisorRootPath: string;
  upperIncisorPulpPath: string;
  upperPosteriorPaths: string[];

  mandibleOutlinePath: string;
  lowerIncisorCrownPath: string;
  lowerIncisorRootPath: string;
  lowerIncisorPulpPath: string;
  lowerPosteriorPaths: string[];

  // Christensen's phenomenon wedge (empty string if clearance <= 0.05)
  christensenWedgePath: string;
  christensenLabelPos: Point2D;

  // Interference marker
  interferencePoint: Point2D;
  hasVisualInterference: boolean;
  fulcrumLiftPx: number;

  // Direct drag handle on lower arch
  dragHandlePos: Point2D;

  // Fixed-column non-overlapping leader lines
  leaders: {
    incisalGuidance: LeaderSpec;
    occlusalPlane: LeaderSpec;
    mandibularArch: LeaderSpec;
    condylarGuidance: LeaderSpec;
    cuspInclination: LeaderSpec;
    posteriorClearance: LeaderSpec;
    curveOfSpee: LeaderSpec;
  };
}

const INCISOR_REST: Point2D = { x: 248, y: 266 };
const CONDYLE_REST: Point2D = { x: 562, y: 164 };

const POSTERIOR_CHORD_START_X = 266;
const POSTERIOR_CHORD_END_X = 460;

interface ToothSpan {
  x0: number;
  x1: number;
  cusps: number;
  crownHeight: number;
}

const POSTERIOR_SPANS: ToothSpan[] = [
  { x0: 312, x1: 339, cusps: 1, crownHeight: 22 }, // 1st Premolar
  { x0: 342, x1: 369, cusps: 1, crownHeight: 21 }, // 2nd Premolar
  { x0: 373, x1: 416, cusps: 2, crownHeight: 20 }, // 1st Molar
  { x0: 420, x1: 461, cusps: 2, crownHeight: 19 }, // 2nd Molar
];

function fmt(n: number): string {
  return Number.isFinite(n) ? n.toFixed(2) : '0.00';
}

function makeLeader(
  id: string,
  landmark: Point2D,
  textY: number,
  side: 'left' | 'right',
): LeaderSpec {
  const dy = landmark.y - textY;
  if (side === 'left') {
    const textX = 148;
    const shelfStart = 154;
    const elbowX = Math.max(shelfStart + 8, landmark.x - Math.abs(dy));
    return {
      id,
      landmark,
      elbow: { x: elbowX, y: textY },
      shelfEnd: { x: shelfStart, y: textY },
      textAnchor: 'end',
      textX,
      textY,
    };
  }
  const textX = 652;
  const shelfStart = 646;
  const elbowX = Math.min(shelfStart - 8, landmark.x + Math.abs(dy));
  return {
    id,
    landmark,
    elbow: { x: elbowX, y: textY },
    shelfEnd: { x: shelfStart, y: textY },
    textAnchor: 'start',
    textX,
    textY,
  };
}

export function buildArticulatorGeometry(
  input: OcclusionInput,
  output: OcclusionOutput,
): ArticulatorGeometry {
  const px = OCCLUSION_PX_PER_MM;

  const cgRad = input.condylarGuidanceDeg * DEG_TO_RAD;
  const igRad = input.incisalGuidanceDeg * DEG_TO_RAD;
  const opRad = input.occlusalPlaneDeg * DEG_TO_RAD;
  const chRad = input.cuspInclinationDeg * DEG_TO_RAD;

  // Occlusal plane line: rises posteriorly (-y) for positive OP
  const occlusalPlaneY = (x: number): number =>
    INCISOR_REST.y - (x - INCISOR_REST.x) * Math.tan(opRad);

  // Curve of Spee downward (+y) parabolic bow between anterior stop and 2nd molar
  const speeAmpPx = input.curveOfSpeeMm * px * 0.72;
  const speeBowY = (x: number): number => {
    const u = (x - POSTERIOR_CHORD_START_X) / (POSTERIOR_CHORD_END_X - POSTERIOR_CHORD_START_X);
    if (u <= 0 || u >= 1) return 0;
    return 4 * u * (1 - u) * speeAmpPx;
  };

  const occlusalCurveY = (x: number): number => occlusalPlaneY(x) + speeBowY(x);

  // Cusp height per half-cusp pitch (~10.5 px)
  const cuspHeightPx = 10.5 * Math.tan(chRad);

  // Sinusoidal cusp modulation for a given tooth span: 0 at cusp tips, 1 at fossae
  const upperSurfaceY = (x: number): number => {
    for (const span of POSTERIOR_SPANS) {
      if (x >= span.x0 && x <= span.x1) {
        const u = (x - span.x0) / (span.x1 - span.x0);
        // Cusp tips at u=0.25, 0.75 (for 2 cusps) or u=0.5 (for 1 cusp); fossae at edges/center
        const wave = 0.5 + 0.5 * Math.cos(2 * Math.PI * span.cusps * u);
        return occlusalCurveY(x) - cuspHeightPx * wave;
      }
    }
    return occlusalCurveY(x);
  };

  // Compute exact non-penetrating molar drop from horizontal protrusion dx
  const dxPx = output.incisalOffsetMm.x * px; // <= 0
  const condyleDxPx = output.condyleOffsetMm.x * px;
  const condyleDyPx = output.condyleOffsetMm.y * px;
  const incisalDyPx = output.incisalOffsetMm.y * px;

  // Fulcrum lift: apply output.anteriorLiftFulcrumMm when < -0.10, and clamp negative clearance to 0 so cusps never overlap
  const fulcrumLiftMm =
    output.anteriorLiftFulcrumMm > 0
      ? output.anteriorLiftFulcrumMm
      : Math.max(0, -output.posteriorClearanceMm);
  const fulcrumLiftPx = fulcrumLiftMm * px;

  // Minimum drop so translated lower molar contour stays strictly >= upper molar contour
  let minDropToClearUpperPx = 0;
  for (const span of POSTERIOR_SPANS) {
    const samples = 14;
    for (let i = 0; i <= samples; i++) {
      const xLowerRest = span.x0 + (i / samples) * (span.x1 - span.x0);
      const xWorld = xLowerRest + dxPx;
      // Only check overlap against upper teeth span
      const yUpper = upperSurfaceY(xWorld);
      const yLowerRest = upperSurfaceY(xLowerRest);
      const reqDrop = yUpper - yLowerRest;
      if (reqDrop > minDropToClearUpperPx) {
        minDropToClearUpperPx = reqDrop;
      }
    }
  }

  const positiveClearancePx = Math.max(0, output.posteriorClearanceMm) * px;
  const molarDropPx = minDropToClearUpperPx + positiveClearancePx;

  // Live landmarks
  const condyleLive: Point2D = {
    x: CONDYLE_REST.x + condyleDxPx,
    y: CONDYLE_REST.y + condyleDyPx,
  };

  const incisorLive: Point2D = {
    x: INCISOR_REST.x + dxPx,
    y: INCISOR_REST.y + incisalDyPx + fulcrumLiftPx,
  };

  // Condylar guidance track centered at rest condyle, tilted anteriorly-inferiorly at CG
  const trackBackLen = 20;
  const trackFwdLen = 54;
  const condylarTrackStart: Point2D = {
    x: CONDYLE_REST.x + trackBackLen * Math.cos(cgRad),
    y: CONDYLE_REST.y - trackBackLen * Math.sin(cgRad),
  };
  const condylarTrackEnd: Point2D = {
    x: CONDYLE_REST.x - trackFwdLen * Math.cos(cgRad),
    y: CONDYLE_REST.y + trackFwdLen * Math.sin(cgRad),
  };

  // Incisal guidance ramp from rest incisal contact anteriorly-inferiorly at IG
  const igTrackBack = 14;
  const igTrackFwd = 52;
  const incisalGuideStart: Point2D = {
    x: INCISOR_REST.x + igTrackBack * Math.cos(igRad),
    y: INCISOR_REST.y - igTrackBack * Math.sin(igRad),
  };
  const incisalGuideEnd: Point2D = {
    x: INCISOR_REST.x - igTrackFwd * Math.cos(igRad),
    y: INCISOR_REST.y + igTrackFwd * Math.sin(igRad),
  };

  // Anterior articulator incisal pin synced to live opening/lift
  const incisalPinX = 202;
  const incisalPinTop: Point2D = { x: incisalPinX, y: 112 };
  const incisalPinBottom: Point2D = {
    x: incisalPinX,
    y: 344 + incisalDyPx * 0.45 + fulcrumLiftPx,
  };

  // Occlusal plane reference line
  const occlusalPlaneStart: Point2D = { x: 215, y: occlusalPlaneY(215) };
  const occlusalPlaneEnd: Point2D = { x: 486, y: occlusalPlaneY(486) };

  // Curve of Spee dashed path (quadratic Bezier matching parabolic bow)
  const speeP0: Point2D = { x: POSTERIOR_CHORD_START_X, y: occlusalPlaneY(POSTERIOR_CHORD_START_X) };
  const speeP2: Point2D = { x: POSTERIOR_CHORD_END_X, y: occlusalPlaneY(POSTERIOR_CHORD_END_X) };
  const speeMidX = (POSTERIOR_CHORD_START_X + POSTERIOR_CHORD_END_X) / 2;
  const speeMidY = (speeP0.y + speeP2.y) / 2 + 2 * speeAmpPx;
  const curveOfSpeePath = `M ${fmt(speeP0.x)} ${fmt(speeP0.y)} Q ${fmt(speeMidX)} ${fmt(speeMidY)} ${fmt(speeP2.x)} ${fmt(speeP2.y)}`;

  // Upper maxillary bone & alveolar ridge silhouette
  const ridgeRightY = occlusalPlaneY(472) - 42;
  const maxillaOutlinePath = [
    `M 224 198`,
    `C 228 170, 250 144, 290 138`,
    `L 476 138`,
    `C 496 140, 502 158, 494 186`,
    `L 480 ${fmt(ridgeRightY)}`,
    `L 292 ${fmt(occlusalPlaneY(292) - 34)}`,
    `C 266 ${fmt(occlusalPlaneY(266) - 24)}, 246 218, 224 198 Z`,
  ].join(' ');

  // Maxillary central incisor (crown + lingual incline matching IG, root + pulp)
  const igSlopeDx = 12 * Math.cos(igRad);
  const igSlopeDy = 12 * Math.sin(igRad);
  const upperIncisorCrownPath = [
    `M 233 226`,
    `C 230 242, 232 256, ${fmt(INCISOR_REST.x - 4)} ${fmt(INCISOR_REST.y)}`,
    `L ${fmt(INCISOR_REST.x + 2)} ${fmt(INCISOR_REST.y)}`,
    `L ${fmt(INCISOR_REST.x + 2 + igSlopeDx)} ${fmt(INCISOR_REST.y - igSlopeDy)}`,
    `C ${fmt(INCISOR_REST.x + 16)} 234, 256 226, 248 220`,
    `Z`,
  ].join(' ');

  const upperIncisorRootPath = [
    `M 234 226`,
    `C 238 202, 244 176, 254 162`,
    `C 257 158, 261 160, 260 166`,
    `C 256 184, 253 204, 249 222`,
    `Z`,
  ].join(' ');

  const upperIncisorPulpPath = `M 244 236 C 245 214, 249 188, 256 168`;

  // Upper posterior teeth paths
  const upperPosteriorPaths = POSTERIOR_SPANS.map((span) => {
    const steps = 16;
    const pts: string[] = [];
    const yBaseLeft = occlusalCurveY(span.x0) - span.crownHeight;
    const yBaseRight = occlusalCurveY(span.x1) - span.crownHeight;
    pts.push(`M ${fmt(span.x0 + 2)} ${fmt(yBaseLeft)}`);
    pts.push(`C ${fmt((span.x0 + span.x1) / 2)} ${fmt(Math.min(yBaseLeft, yBaseRight) - 4)}, ${fmt(span.x1 - 2)} ${fmt(yBaseRight)}, ${fmt(span.x1)} ${fmt(yBaseRight + 5)}`);
    for (let i = steps; i >= 0; i--) {
      const x = span.x0 + (i / steps) * (span.x1 - span.x0);
      const y = upperSurfaceY(x);
      pts.push(`L ${fmt(x)} ${fmt(y)}`);
    }
    pts.push(`L ${fmt(span.x0)} ${fmt(yBaseLeft + 5)} Z`);
    return pts.join(' ');
  });

  // Lower posterior teeth paths (translated by dxPx, dropped by molarDropPx)
  const lowerPosteriorPaths = POSTERIOR_SPANS.map((span) => {
    const steps = 16;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = span.x0 + (i / steps) * (span.x1 - span.x0);
      const y = upperSurfaceY(x) + molarDropPx;
      pts.push(`${i === 0 ? 'M' : 'L'} ${fmt(x + dxPx)} ${fmt(y)}`);
    }
    const yBottomRight = occlusalCurveY(span.x1) + span.crownHeight + molarDropPx;
    const yBottomLeft = occlusalCurveY(span.x0) + span.crownHeight + molarDropPx;
    pts.push(`L ${fmt(span.x1 + dxPx)} ${fmt(yBottomRight - 4)}`);
    pts.push(`C ${fmt((span.x0 + span.x1) / 2 + dxPx)} ${fmt(Math.max(yBottomLeft, yBottomRight) + 4)}, ${fmt(span.x0 + dxPx + 2)} ${fmt(yBottomLeft)}, ${fmt(span.x0 + dxPx)} ${fmt(yBottomLeft - 4)}`);
    pts.push('Z');
    return pts.join(' ');
  });

  // Lower mandibular incisor positioned at incisorLive
  const lowerIncisorCrownPath = [
    `M ${fmt(incisorLive.x - 5)} ${fmt(incisorLive.y + 4)}`,
    `L ${fmt(incisorLive.x - 2)} ${fmt(incisorLive.y + 2)}`,
    `L ${fmt(incisorLive.x + 4)} ${fmt(incisorLive.y + 4)}`,
    `C ${fmt(incisorLive.x + 7)} ${fmt(incisorLive.y + 18)}, ${fmt(incisorLive.x + 5)} ${fmt(incisorLive.y + 30)}, ${fmt(incisorLive.x + 2)} ${fmt(incisorLive.y + 34)}`,
    `L ${fmt(incisorLive.x - 8)} ${fmt(incisorLive.y + 32)}`,
    `C ${fmt(incisorLive.x - 9)} ${fmt(incisorLive.y + 22)}, ${fmt(incisorLive.x - 8)} ${fmt(incisorLive.y + 12)}, ${fmt(incisorLive.x - 5)} ${fmt(incisorLive.y + 4)} Z`,
  ].join(' ');

  const lowerIncisorRootPath = [
    `M ${fmt(incisorLive.x - 7)} ${fmt(incisorLive.y + 32)}`,
    `L ${fmt(incisorLive.x + 2)} ${fmt(incisorLive.y + 34)}`,
    `C ${fmt(incisorLive.x + 4)} ${fmt(incisorLive.y + 52)}, ${fmt(incisorLive.x + 5)} ${fmt(incisorLive.y + 68)}, ${fmt(incisorLive.x + 1)} ${fmt(incisorLive.y + 74)}`,
    `C ${fmt(incisorLive.x - 2)} ${fmt(incisorLive.y + 76)}, ${fmt(incisorLive.x - 5)} ${fmt(incisorLive.y + 72)}, ${fmt(incisorLive.x - 6)} ${fmt(incisorLive.y + 60)}`,
    `Z`,
  ].join(' ');

  const lowerIncisorPulpPath = `M ${fmt(incisorLive.x - 2)} ${fmt(incisorLive.y + 16)} L ${fmt(incisorLive.x)} ${fmt(incisorLive.y + 66)}`;

  // Mandibular body + ramus + condyle cohesive outline
  const jawBaseMolarY = occlusalCurveY(445) + 28 + molarDropPx;
  const jawGonionX = 532 + condyleDxPx * 0.72;
  const jawGonionY = 328 + condyleDyPx * 0.75 + molarDropPx * 0.35;
  const jawSymX = incisorLive.x - 10;
  const jawSymY = incisorLive.y + 82;

  const mandibleOutlinePath = [
    `M ${fmt(incisorLive.x - 12)} ${fmt(incisorLive.y + 28)}`,
    `C ${fmt(jawSymX - 10)} ${fmt(incisorLive.y + 56)}, ${fmt(jawSymX - 6)} ${fmt(jawSymY + 4)}, ${fmt(jawSymX + 24)} ${fmt(jawSymY + 6)}`,
    `L ${fmt(jawGonionX - 24)} ${fmt(jawGonionY + 18)}`,
    `C ${fmt(jawGonionX + 10)} ${fmt(jawGonionY + 18)}, ${fmt(jawGonionX + 26)} ${fmt(jawGonionY - 4)}, ${fmt(condyleLive.x + 16)} ${fmt(condyleLive.y + 16)}`,
    `C ${fmt(condyleLive.x + 16)} ${fmt(condyleLive.y - 14)}, ${fmt(condyleLive.x - 14)} ${fmt(condyleLive.y - 16)}, ${fmt(condyleLive.x - 16)} ${fmt(condyleLive.y + 6)}`,
    `C ${fmt(condyleLive.x - 22)} ${fmt(condyleLive.y + 38)}, ${fmt(condyleLive.x - 42)} ${fmt(condyleLive.y + 42)}, ${fmt(condyleLive.x - 52)} ${fmt(condyleLive.y + 18)}`, // sigmoid notch & coronoid hint
    `C ${fmt(condyleLive.x - 62)} ${fmt(condyleLive.y + 28)}, ${fmt(478 + dxPx)} ${fmt(jawBaseMolarY - 24)}, ${fmt(462 + dxPx)} ${fmt(jawBaseMolarY - 8)}`,
    `L ${fmt(310 + dxPx)} ${fmt(occlusalCurveY(310) + 22 + molarDropPx)}`,
    `L ${fmt(incisorLive.x + 6)} ${fmt(incisorLive.y + 30)}`,
    `Z`,
  ].join(' ');

  // Christensen's phenomenon wedge between upper and lower molars when clearance > 0.05 mm
  let christensenWedgePath = '';
  const wedgeX1 = 350;
  const wedgeX2 = 460;
  const molarContactPoint: Point2D = {
    x: 448 + dxPx * 0.4,
    y: occlusalCurveY(448) + positiveClearancePx * 0.5,
  };

  if (output.posteriorClearanceMm > 0.05 && input.protrusionPct > 1) {
    const yUp1 = upperSurfaceY(wedgeX1);
    const yUp2 = upperSurfaceY(wedgeX2);
    const gapFront = Math.max(1.5, positiveClearancePx * 0.35);
    const gapBack = Math.max(2.5, positiveClearancePx);
    const yLo1 = yUp1 + gapFront;
    const yLo2 = yUp2 + gapBack;
    christensenWedgePath = `M ${fmt(wedgeX1)} ${fmt(yUp1)} L ${fmt(wedgeX2)} ${fmt(yUp2)} L ${fmt(wedgeX2)} ${fmt(yLo2)} L ${fmt(wedgeX1)} ${fmt(yLo1)} Z`;
  }

  const christensenLabelPos: Point2D = {
    x: 472,
    y: upperSurfaceY(460) + Math.max(4, positiveClearancePx * 0.55),
  };

  // Interference marker at colliding 2nd molar cusps
  const interferencePoint: Point2D = {
    x: 438 + dxPx * 0.5,
    y: occlusalCurveY(438),
  };
  const hasVisualInterference = output.hasInterference || output.posteriorClearanceMm < -0.10;

  // Direct drag handle at anterior mandibular chin prominence
  const dragHandlePos: Point2D = {
    x: jawSymX + 18,
    y: jawSymY - 8,
  };

  // Non-overlapping fixed-column leader lines (>= 68px vertical spacing, monotonic endpoints)
  const leaders = {
    incisalGuidance: makeLeader(
      'incisalGuidance',
      { x: INCISOR_REST.x - 10, y: INCISOR_REST.y - 16 },
      198,
      'left',
    ),
    occlusalPlane: makeLeader(
      'occlusalPlane',
      { x: 218, y: occlusalPlaneY(218) },
      268,
      'left',
    ),
    mandibularArch: makeLeader(
      'mandibularArch',
      { x: dragHandlePos.x - 14, y: dragHandlePos.y },
      338,
      'left',
    ),
    condylarGuidance: makeLeader(
      'condylarGuidance',
      { x: CONDYLE_REST.x - 4, y: CONDYLE_REST.y - 2 },
      122,
      'right',
    ),
    cuspInclination: makeLeader(
      'cuspInclination',
      { x: 452, y: upperSurfaceY(452) - 10 },
      194,
      'right',
    ),
    posteriorClearance: makeLeader(
      'posteriorClearance',
      { x: 460, y: upperSurfaceY(460) + positiveClearancePx * 0.5 },
      266,
      'right',
    ),
    curveOfSpee: makeLeader(
      'curveOfSpee',
      { x: 388, y: occlusalCurveY(388) + molarDropPx * 0.15 },
      338,
      'right',
    ),
  };

  return {
    incisorRest: INCISOR_REST,
    incisorLive,
    condyleRest: CONDYLE_REST,
    condyleLive,
    molarContactPoint,
    condylarTrackStart,
    condylarTrackEnd,
    incisalGuideStart,
    incisalGuideEnd,
    incisalPinTop,
    incisalPinBottom,
    occlusalPlaneStart,
    occlusalPlaneEnd,
    curveOfSpeePath,
    maxillaOutlinePath,
    upperIncisorCrownPath,
    upperIncisorRootPath,
    upperIncisorPulpPath,
    upperPosteriorPaths,
    mandibleOutlinePath,
    lowerIncisorCrownPath,
    lowerIncisorRootPath,
    lowerIncisorPulpPath,
    lowerPosteriorPaths,
    christensenWedgePath,
    christensenLabelPos,
    interferencePoint,
    hasVisualInterference,
    fulcrumLiftPx,
    dragHandlePos,
    leaders,
  };
}
