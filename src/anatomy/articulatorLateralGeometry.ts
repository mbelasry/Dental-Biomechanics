import type { OcclusionLateralInput, OcclusionLateralOutput } from '../engine/types';
import type { LeaderSpec, Point2D } from './articulatorGeometry';

export const OCCLUSION_LATERAL_VIEWBOX = '0 0 800 500';
export const OCCLUSION_LATERAL_PX_PER_MM = 8.0;

const DEG_TO_RAD = Math.PI / 180;
const MIDLINE_X = 400;
const OCCLUSAL_REST_Y = 248;

const WORKING_CONDYLE_REST: Point2D = { x: 214, y: 128 };
const BALANCING_CONDYLE_REST: Point2D = { x: 586, y: 128 };

const WORKING_CANINE_ICP: Point2D = { x: 334, y: 245 };

const WORKING_UPPER_MOLAR_CX = 266;
const WORKING_LOWER_MOLAR_REST_CX = 276;
const BALANCING_UPPER_MOLAR_CX = 534;
const BALANCING_LOWER_MOLAR_REST_CX = 524;
const MOLAR_HALF_W = 19;

export interface ArticulatorLateralGeometry {
  midlineX: number;

  // TMJ Condyles (Working = Patient Right = Viewer Left; Balancing = Patient Left = Viewer Right)
  workingCondyleRest: Point2D;
  workingCondyleLive: Point2D;
  balancingCondyleRest: Point2D;
  balancingCondyleLive: Point2D;
  workingFossaPath: string;
  balancingFossaPath: string;

  // Reference plane
  occlusalPlaneStart: Point2D;
  occlusalPlaneEnd: Point2D;

  // Basal bone outlines
  maxillaOutlinePath: string;
  mandibleOutlinePath: string;

  // Frontal dentition paths
  upperAnteriorPaths: string[];
  lowerAnteriorPaths: string[];
  upperWorkingCaninePath: string;
  lowerWorkingCaninePath: string;
  upperWorkingMolarPath: string;
  lowerWorkingMolarPath: string;
  upperBalancingMolarPath: string;
  lowerBalancingMolarPath: string;

  // Canine guidance ramp & live contact
  canineGuidanceRampStart: Point2D;
  canineGuidanceRampEnd: Point2D;
  workingCanineTipLive: Point2D;

  // Mediotrusive Bennett angle vector & arc
  bennettSagittalRefStart: Point2D;
  bennettSagittalRefEnd: Point2D;
  bennettVectorStart: Point2D;
  bennettVectorEnd: Point2D;
  bennettAngleArcPath: string;
  bennettLabelPos: Point2D;

  // Clearances & interference markers
  workingClearanceWedgePath: string;
  workingClearanceLabelPos: Point2D;
  nonWorkingClearanceWedgePath: string;
  nonWorkingClearanceLabelPos: Point2D;
  balancingCollisionPoint: Point2D;
  hasBalancingCollision: boolean;
  balancingCollisionDepthPx: number;
  workingCollisionPoint: Point2D;
  hasWorkingCollision: boolean;

  // Direct drag handle on lower arch
  dragHandlePos: Point2D;

  // Fixed-column non-overlapping leader lines
  leaders: {
    workingCondyle: LeaderSpec;
    canineGuidance: LeaderSpec;
    workingClearance: LeaderSpec;
    mandibularShift: LeaderSpec;
    balancingCondyle: LeaderSpec;
    bennettAngle: LeaderSpec;
    balancingClearance: LeaderSpec;
    cuspInclination: LeaderSpec;
  };
}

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

/**
 * Sinusoidal two-cusp frontal molar occlusal contour (buccal + palatal/lingual cusps + central fossa).
 * Returns Y coordinate along the occlusal surface for a tooth centered at `cx`.
 */
function upperMolarSurfaceY(
  x: number,
  cx: number,
  cuspHeightPx: number,
): number {
  const u = (x - cx) / MOLAR_HALF_W; // -1..+1
  if (Math.abs(u) > 1) return OCCLUSAL_REST_Y - cuspHeightPx * 0.4;
  // Cusps at u = ±0.52 (hang downward +y), central fossa at u = 0 (rises upward -y)
  const wave = Math.cos(2 * Math.PI * u);
  return OCCLUSAL_REST_Y - cuspHeightPx * 0.55 * wave;
}

function lowerMolarSurfaceY(
  x: number,
  cx: number,
  cuspHeightPx: number,
): number {
  const u = (x - cx) / MOLAR_HALF_W; // -1..+1
  if (Math.abs(u) > 1) return OCCLUSAL_REST_Y + cuspHeightPx * 0.4;
  // Cusps at u = ±0.52 (rise upward -y), central fossa at u = 0 (dips downward +y)
  const wave = Math.cos(2 * Math.PI * u);
  return OCCLUSAL_REST_Y + cuspHeightPx * 0.55 * wave;
}

function buildUpperCrownPath(
  cx: number,
  halfW: number,
  crownH: number,
  tipDropPx: number,
): string {
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yNeck = OCCLUSAL_REST_Y - crownH;
  const yEdge = OCCLUSAL_REST_Y - 2;
  const yTip = OCCLUSAL_REST_Y + tipDropPx;
  return [
    `M ${fmt(x0 + 2)} ${fmt(yNeck)}`,
    `C ${fmt(cx)} ${fmt(yNeck - 3)}, ${fmt(x1 - 2)} ${fmt(yNeck)}, ${fmt(x1 - 1)} ${fmt(yNeck + 4)}`,
    `L ${fmt(x1)} ${fmt(yEdge)}`,
    `Q ${fmt(cx)} ${fmt(yTip)}, ${fmt(x0)} ${fmt(yEdge)}`,
    `L ${fmt(x0 + 1)} ${fmt(yNeck + 4)} Z`,
  ].join(' ');
}

function buildLowerCrownPath(
  cx: number,
  halfW: number,
  crownH: number,
  tipRisePx: number,
  dropPx: number,
): string {
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yEdge = OCCLUSAL_REST_Y + 3 + dropPx;
  const yTip = OCCLUSAL_REST_Y - tipRisePx + dropPx;
  const yNeck = OCCLUSAL_REST_Y + crownH + dropPx;
  return [
    `M ${fmt(x0)} ${fmt(yEdge)}`,
    `Q ${fmt(cx)} ${fmt(yTip)}, ${fmt(x1)} ${fmt(yEdge)}`,
    `L ${fmt(x1 - 1)} ${fmt(yNeck - 4)}`,
    `C ${fmt(cx)} ${fmt(yNeck + 3)}, ${fmt(x0 + 2)} ${fmt(yNeck)}, ${fmt(x0 + 1)} ${fmt(yNeck - 4)}`,
    `Z`,
  ].join(' ');
}

function buildUpperMolarPath(cx: number, cuspHeightPx: number): string {
  const steps = 20;
  const x0 = cx - MOLAR_HALF_W;
  const x1 = cx + MOLAR_HALF_W;
  const yNeck = OCCLUSAL_REST_Y - 24;
  const pts: string[] = [
    `M ${fmt(x0 + 2)} ${fmt(yNeck)}`,
    `C ${fmt(cx)} ${fmt(yNeck - 5)}, ${fmt(x1 - 2)} ${fmt(yNeck)}, ${fmt(x1)} ${fmt(yNeck + 5)}`,
  ];
  for (let i = steps; i >= 0; i--) {
    const x = x0 + (i / steps) * (x1 - x0);
    pts.push(`L ${fmt(x)} ${fmt(upperMolarSurfaceY(x, cx, cuspHeightPx))}`);
  }
  pts.push(`L ${fmt(x0)} ${fmt(yNeck + 5)} Z`);
  return pts.join(' ');
}

function buildLowerMolarPath(
  cx: number,
  cuspHeightPx: number,
  dropPx: number,
): string {
  const steps = 20;
  const x0 = cx - MOLAR_HALF_W;
  const x1 = cx + MOLAR_HALF_W;
  const yNeck = OCCLUSAL_REST_Y + 24 + dropPx;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (i / steps) * (x1 - x0);
    pts.push(
      `${i === 0 ? 'M' : 'L'} ${fmt(x)} ${fmt(lowerMolarSurfaceY(x, cx, cuspHeightPx) + dropPx)}`,
    );
  }
  pts.push(`L ${fmt(x1)} ${fmt(yNeck - 5)}`);
  pts.push(
    `C ${fmt(cx)} ${fmt(yNeck + 5)}, ${fmt(x0 + 2)} ${fmt(yNeck)}, ${fmt(x0)} ${fmt(yNeck - 5)} Z`,
  );
  return pts.join(' ');
}

function computeRequiredMolarDropPx(
  upperCx: number,
  lowerRestCx: number,
  shiftPx: number,
  cuspHeightPx: number,
): number {
  const samples = 24;
  let minDrop = 0;
  const x0 = lowerRestCx - MOLAR_HALF_W;
  const x1 = lowerRestCx + MOLAR_HALF_W;
  for (let i = 0; i <= samples; i++) {
    const xRest = x0 + (i / samples) * (x1 - x0);
    const xWorld = xRest + shiftPx;
    if (xWorld >= upperCx - MOLAR_HALF_W && xWorld <= upperCx + MOLAR_HALF_W) {
      const yUp = upperMolarSurfaceY(xWorld, upperCx, cuspHeightPx);
      const yLo = lowerMolarSurfaceY(xRest, lowerRestCx, cuspHeightPx);
      const req = yUp - yLo;
      if (req > minDrop) minDrop = req;
    }
  }
  return minDrop;
}

export function buildArticulatorLateralGeometry(
  input: OcclusionLateralInput,
  output: OcclusionLateralOutput,
): ArticulatorLateralGeometry {
  const px = OCCLUSION_LATERAL_PX_PER_MM;

  const cgsRad = input.canineGuidanceSlopeDeg * DEG_TO_RAD;
  const bennettRad = input.bennettAngleDeg * DEG_TO_RAD;
  const cuspRad = input.cuspInclinationDeg * DEG_TO_RAD;
  const thetaBalDeg = input.cuspInclinationDeg + 0.45 * input.bennettAngleDeg;
  const thetaBalRad = thetaBalDeg * DEG_TO_RAD;

  const mandibleShiftPx = output.mandibleShiftMm * px; // <= 0 (toward viewer left / patient right)
  const workingCanineGapPx = Math.max(0, output.workingCanineGapMm) * px;
  const balancingCollisionDepthPx = Math.max(0, output.balancingCollisionDepthMm) * px;

  // TMJ Condyles
  const workingCondyleLive: Point2D = {
    x: WORKING_CONDYLE_REST.x + output.laterotrusiveCondyleOffsetMm.x * px,
    y: WORKING_CONDYLE_REST.y + output.laterotrusiveCondyleOffsetMm.y * px,
  };
  const balancingCondyleLive: Point2D = {
    x: BALANCING_CONDYLE_REST.x + output.mediotrusiveCondyleOffsetMm.x * px,
    y: BALANCING_CONDYLE_REST.y + output.mediotrusiveCondyleOffsetMm.y * px,
  };

  // Glenoid Fossae (cortical roofs above condyles)
  const workingFossaPath = [
    `M ${fmt(WORKING_CONDYLE_REST.x - 28)} ${fmt(WORKING_CONDYLE_REST.y + 8)}`,
    `C ${fmt(WORKING_CONDYLE_REST.x - 26)} ${fmt(WORKING_CONDYLE_REST.y - 22)}, ${fmt(WORKING_CONDYLE_REST.x + 24)} ${fmt(WORKING_CONDYLE_REST.y - 22)}, ${fmt(WORKING_CONDYLE_REST.x + 28)} ${fmt(WORKING_CONDYLE_REST.y + 6)}`,
  ].join(' ');

  const balancingFossaPath = [
    `M ${fmt(BALANCING_CONDYLE_REST.x - 28)} ${fmt(BALANCING_CONDYLE_REST.y + 6)}`,
    `C ${fmt(BALANCING_CONDYLE_REST.x - 24)} ${fmt(BALANCING_CONDYLE_REST.y - 22)}, ${fmt(BALANCING_CONDYLE_REST.x + 26)} ${fmt(BALANCING_CONDYLE_REST.y - 22)}, ${fmt(BALANCING_CONDYLE_REST.x + 28)} ${fmt(BALANCING_CONDYLE_REST.y + 8)}`,
  ].join(' ');

  // Occlusal plane reference
  const occlusalPlaneStart: Point2D = { x: 230, y: OCCLUSAL_REST_Y };
  const occlusalPlaneEnd: Point2D = { x: 570, y: OCCLUSAL_REST_Y };

  // Cusp height modulation for working & balancing molars
  const workingCuspHeightPx = Math.max(3.5, 11.5 * Math.tan(cuspRad));
  const balancingCuspHeightPx = Math.max(4.0, 11.5 * Math.tan(thetaBalRad));

  // Working Canine (13 / 43) kinematics
  const canineDropOnRampPx =
    output.lateralExcursionMm * Math.tan(cgsRad) * px;
  const canineVerticalDropPx = canineDropOnRampPx + workingCanineGapPx;

  const rampSlopeDx = 46 * Math.cos(cgsRad);
  const rampSlopeDy = 46 * Math.sin(cgsRad);
  const canineGuidanceRampStart: Point2D = {
    x: WORKING_CANINE_ICP.x + 6,
    y: WORKING_CANINE_ICP.y - 6 * Math.tan(cgsRad),
  };
  const canineGuidanceRampEnd: Point2D = {
    x: WORKING_CANINE_ICP.x - rampSlopeDx,
    y: WORKING_CANINE_ICP.y + rampSlopeDy,
  };

  const workingCanineTipLive: Point2D = {
    x: WORKING_CANINE_ICP.x + mandibleShiftPx,
    y: WORKING_CANINE_ICP.y + canineVerticalDropPx,
  };

  // Upper working canine (13) shaped with palatal guidance incline matching cgsRad
  const upperWorkingCaninePath = [
    `M 314 ${fmt(OCCLUSAL_REST_Y - 25)}`,
    `C 324 ${fmt(OCCLUSAL_REST_Y - 28)}, 336 ${fmt(OCCLUSAL_REST_Y - 26)}, 340 ${fmt(OCCLUSAL_REST_Y - 20)}`,
    `L ${fmt(WORKING_CANINE_ICP.x + 6)} ${fmt(WORKING_CANINE_ICP.y - 4)}`,
    `L 324 ${fmt(OCCLUSAL_REST_Y + 9)}`,
    `L 312 ${fmt(OCCLUSAL_REST_Y - 6)} Z`,
  ].join(' ');

  const lowerWorkingCaninePath = [
    `M ${fmt(workingCanineTipLive.x - 10)} ${fmt(workingCanineTipLive.y + 12)}`,
    `L ${fmt(workingCanineTipLive.x)} ${fmt(workingCanineTipLive.y)}`,
    `L ${fmt(workingCanineTipLive.x + 11)} ${fmt(workingCanineTipLive.y + 12)}`,
    `L ${fmt(workingCanineTipLive.x + 9)} ${fmt(workingCanineTipLive.y + 26)}`,
    `C ${fmt(workingCanineTipLive.x)} ${fmt(workingCanineTipLive.y + 30)}, ${fmt(workingCanineTipLive.x - 8)} ${fmt(workingCanineTipLive.y + 29)}, ${fmt(workingCanineTipLive.x - 10)} ${fmt(workingCanineTipLive.y + 24)} Z`,
  ].join(' ');

  // Anterior crowns (upper 12, 11, 21, 22, 23 and lower 42, 41, 31, 32, 33)
  const anteriorDropPx =
    output.lateralExcursionMm <= 0.1
      ? 0
      : Math.max(canineVerticalDropPx * 0.9, output.mandibleDropMm * px * 0.85);

  const upperAnteriorSpecs = [
    { cx: 353, halfW: 9, crownH: 23, tipDrop: 2 },   // 12
    { cx: 376, halfW: 11, crownH: 25, tipDrop: 3 },  // 11
    { cx: 424, halfW: 11, crownH: 25, tipDrop: 3 },  // 21
    { cx: 447, halfW: 9, crownH: 23, tipDrop: 2 },   // 22
    { cx: 471, halfW: 10, crownH: 25, tipDrop: 8 },  // 23
  ];
  const upperAnteriorPaths = upperAnteriorSpecs.map((s) =>
    buildUpperCrownPath(s.cx, s.halfW, s.crownH, s.tipDrop),
  );

  const lowerAnteriorSpecs = [
    { cx: 355, halfW: 8, crownH: 21, tipRise: 2 },   // 42
    { cx: 377, halfW: 9, crownH: 21, tipRise: 2 },   // 41
    { cx: 423, halfW: 9, crownH: 21, tipRise: 2 },   // 31
    { cx: 445, halfW: 8, crownH: 21, tipRise: 2 },   // 32
    { cx: 468, halfW: 10, crownH: 23, tipRise: 6 },  // 33
  ];
  const lowerAnteriorPaths = lowerAnteriorSpecs.map((s) =>
    buildLowerCrownPath(
      s.cx + mandibleShiftPx,
      s.halfW,
      s.crownH,
      s.tipRise,
      anteriorDropPx,
    ),
  );

  // Posterior Molars (Working 16/46 and Balancing 26/36)
  const reqWorkingDropPx = computeRequiredMolarDropPx(
    WORKING_UPPER_MOLAR_CX,
    WORKING_LOWER_MOLAR_REST_CX,
    mandibleShiftPx,
    workingCuspHeightPx,
  );
  const workingMolarDropPx =
    reqWorkingDropPx + Math.max(0, output.workingMolarClearanceMm) * px;

  const reqBalancingDropPx = computeRequiredMolarDropPx(
    BALANCING_UPPER_MOLAR_CX,
    BALANCING_LOWER_MOLAR_REST_CX,
    mandibleShiftPx,
    balancingCuspHeightPx,
  );
  const balancingMolarDropPx =
    reqBalancingDropPx + Math.max(0, output.nonWorkingClearanceMm) * px;

  const workingLowerCxLive = WORKING_LOWER_MOLAR_REST_CX + mandibleShiftPx;
  const balancingLowerCxLive = BALANCING_LOWER_MOLAR_REST_CX + mandibleShiftPx;

  const upperWorkingMolarPath = buildUpperMolarPath(
    WORKING_UPPER_MOLAR_CX,
    workingCuspHeightPx,
  );
  const lowerWorkingMolarPath = buildLowerMolarPath(
    workingLowerCxLive,
    workingCuspHeightPx,
    workingMolarDropPx,
  );
  const upperBalancingMolarPath = buildUpperMolarPath(
    BALANCING_UPPER_MOLAR_CX,
    balancingCuspHeightPx,
  );
  const lowerBalancingMolarPath = buildLowerMolarPath(
    balancingLowerCxLive,
    balancingCuspHeightPx,
    balancingMolarDropPx,
  );

  // Maxillary & Cranial Base Bone Silhouette (static)
  const maxillaOutlinePath = [
    `M 190 120`,
    `C 192 92, 232 82, 286 92`,
    `L 354 114`,
    `Q 400 120, 446 114`,
    `L 514 92`,
    `C 568 82, 608 92, 610 120`,
    `C 602 156, 580 184, 558 220`,
    `L 242 220`,
    `C 220 184, 198 156, 190 120 Z`,
  ].join(' ');

  // Mandibular Bone Outline (follows condyles laterally + downward arch drop)
  const symphysisDropPx = Math.max(
    anteriorDropPx,
    workingMolarDropPx * 0.6,
    balancingMolarDropPx * 0.6,
  );
  const mandibleRightMolarY = OCCLUSAL_REST_Y + 26 + workingMolarDropPx;
  const mandibleLeftMolarY = OCCLUSAL_REST_Y + 26 + balancingMolarDropPx;
  const symphysisY = OCCLUSAL_REST_Y + 76 + symphysisDropPx;
  const symphysisX = MIDLINE_X + mandibleShiftPx;
  const gonionRightX = 236 + mandibleShiftPx * 0.55;
  const gonionRightY = 292 + workingMolarDropPx * 0.5;
  const gonionLeftX = 564 + mandibleShiftPx * 0.55;
  const gonionLeftY = 292 + balancingMolarDropPx * 0.5;

  const mandibleOutlinePath = [
    `M ${fmt(workingCondyleLive.x - 12)} ${fmt(workingCondyleLive.y + 8)}`,
    `C ${fmt(workingCondyleLive.x - 12)} ${fmt(workingCondyleLive.y - 12)}, ${fmt(workingCondyleLive.x + 12)} ${fmt(workingCondyleLive.y - 12)}, ${fmt(workingCondyleLive.x + 13)} ${fmt(workingCondyleLive.y + 10)}`,
    `C ${fmt(workingCondyleLive.x + 20)} ${fmt(workingCondyleLive.y + 52)}, ${fmt(workingCondyleLive.x + 30)} ${fmt(OCCLUSAL_REST_Y - 12)}, ${fmt(WORKING_UPPER_MOLAR_CX - 18 + mandibleShiftPx)} ${fmt(mandibleRightMolarY - 4)}`,
    `L ${fmt(symphysisX - 24)} ${fmt(OCCLUSAL_REST_Y + 24 + symphysisDropPx)}`,
    `L ${fmt(symphysisX + 24)} ${fmt(OCCLUSAL_REST_Y + 24 + symphysisDropPx)}`,
    `L ${fmt(BALANCING_UPPER_MOLAR_CX + 18 + mandibleShiftPx)} ${fmt(mandibleLeftMolarY - 4)}`,
    `C ${fmt(balancingCondyleLive.x - 30)} ${fmt(OCCLUSAL_REST_Y - 12)}, ${fmt(balancingCondyleLive.x - 20)} ${fmt(balancingCondyleLive.y + 52)}, ${fmt(balancingCondyleLive.x - 13)} ${fmt(balancingCondyleLive.y + 10)}`,
    `C ${fmt(balancingCondyleLive.x - 12)} ${fmt(balancingCondyleLive.y - 12)}, ${fmt(balancingCondyleLive.x + 12)} ${fmt(balancingCondyleLive.y - 12)}, ${fmt(balancingCondyleLive.x + 12)} ${fmt(balancingCondyleLive.y + 8)}`,
    `L ${fmt(gonionLeftX + 18)} ${fmt(gonionLeftY + 28)}`,
    `C ${fmt(gonionLeftX + 6)} ${fmt(symphysisY + 2)}, ${fmt(symphysisX + 54)} ${fmt(symphysisY + 6)}, ${fmt(symphysisX)} ${fmt(symphysisY + 6)}`,
    `C ${fmt(symphysisX - 54)} ${fmt(symphysisY + 6)}, ${fmt(gonionRightX - 6)} ${fmt(symphysisY + 2)}, ${fmt(gonionRightX - 18)} ${fmt(gonionRightY + 28)}`,
    `Z`,
  ].join(' ');

  // Bennett Angle Reference & Arc on Mediotrusive Condyle
  const bennettLen = 58;
  const bennettSagittalRefStart: Point2D = { ...BALANCING_CONDYLE_REST };
  const bennettSagittalRefEnd: Point2D = {
    x: BALANCING_CONDYLE_REST.x,
    y: BALANCING_CONDYLE_REST.y + bennettLen,
  };
  const bennettVectorStart: Point2D = { ...BALANCING_CONDYLE_REST };
  const bennettVectorEnd: Point2D = {
    x: BALANCING_CONDYLE_REST.x - bennettLen * Math.sin(bennettRad),
    y: BALANCING_CONDYLE_REST.y + bennettLen * Math.cos(bennettRad),
  };

  const arcRadius = 36;
  const arcStart: Point2D = {
    x: BALANCING_CONDYLE_REST.x,
    y: BALANCING_CONDYLE_REST.y + arcRadius,
  };
  const arcEnd: Point2D = {
    x: BALANCING_CONDYLE_REST.x - arcRadius * Math.sin(bennettRad),
    y: BALANCING_CONDYLE_REST.y + arcRadius * Math.cos(bennettRad),
  };
  const bennettAngleArcPath = `M ${fmt(arcStart.x)} ${fmt(arcStart.y)} A ${arcRadius} ${arcRadius} 0 0 1 ${fmt(arcEnd.x)} ${fmt(arcEnd.y)}`;
  const bennettLabelPos: Point2D = {
    x: BALANCING_CONDYLE_REST.x - (arcRadius + 14) * Math.sin(bennettRad * 0.5),
    y: BALANCING_CONDYLE_REST.y + (arcRadius + 14) * Math.cos(bennettRad * 0.5),
  };

  // Working Molar Clearance Wedge
  let workingClearanceWedgePath = '';
  if (output.workingMolarClearanceMm > 0.05 && output.lateralExcursionMm > 0.1) {
    const wx0 = WORKING_UPPER_MOLAR_CX - MOLAR_HALF_W + 2;
    const wx1 = WORKING_UPPER_MOLAR_CX + MOLAR_HALF_W - 2;
    const yUp0 = upperMolarSurfaceY(wx0, WORKING_UPPER_MOLAR_CX, workingCuspHeightPx);
    const yUp1 = upperMolarSurfaceY(wx1, WORKING_UPPER_MOLAR_CX, workingCuspHeightPx);
    const gapPx = Math.max(2.5, output.workingMolarClearanceMm * px);
    workingClearanceWedgePath = [
      `M ${fmt(wx0)} ${fmt(yUp0)}`,
      `L ${fmt(wx1)} ${fmt(yUp1)}`,
      `L ${fmt(wx1)} ${fmt(yUp1 + gapPx)}`,
      `L ${fmt(wx0)} ${fmt(yUp0 + gapPx)} Z`,
    ].join(' ');
  }
  const workingClearanceLabelPos: Point2D = {
    x: WORKING_UPPER_MOLAR_CX,
    y: OCCLUSAL_REST_Y + Math.max(6, Math.max(0, output.workingMolarClearanceMm) * px * 0.5),
  };

  // Non-Working / Balancing Molar Clearance Wedge
  let nonWorkingClearanceWedgePath = '';
  if (output.nonWorkingClearanceMm > 0.05 && output.lateralExcursionMm > 0.1) {
    const bx0 = BALANCING_UPPER_MOLAR_CX - MOLAR_HALF_W + 2;
    const bx1 = BALANCING_UPPER_MOLAR_CX + MOLAR_HALF_W - 2;
    const yUp0 = upperMolarSurfaceY(bx0, BALANCING_UPPER_MOLAR_CX, balancingCuspHeightPx);
    const yUp1 = upperMolarSurfaceY(bx1, BALANCING_UPPER_MOLAR_CX, balancingCuspHeightPx);
    const gapPx = Math.max(2.5, output.nonWorkingClearanceMm * px);
    nonWorkingClearanceWedgePath = [
      `M ${fmt(bx0)} ${fmt(yUp0)}`,
      `L ${fmt(bx1)} ${fmt(yUp1)}`,
      `L ${fmt(bx1)} ${fmt(yUp1 + gapPx)}`,
      `L ${fmt(bx0)} ${fmt(yUp0 + gapPx)} Z`,
    ].join(' ');
  }
  const nonWorkingClearanceLabelPos: Point2D = {
    x: BALANCING_UPPER_MOLAR_CX,
    y: OCCLUSAL_REST_Y + Math.max(6, Math.max(0, output.nonWorkingClearanceMm) * px * 0.5),
  };

  // Balancing Collision Marker (palatal cusp of 26 vs buccal cusp of 36)
  const hasBalancingCollision = output.hasBalancingInterference;
  const balancingCollisionPoint: Point2D = {
    x: BALANCING_UPPER_MOLAR_CX - 9 + Math.max(-8, mandibleShiftPx * 0.15),
    y: OCCLUSAL_REST_Y + balancingCuspHeightPx * 0.25,
  };

  const hasWorkingCollision = output.hasWorkingInterference && !hasBalancingCollision;
  const workingCollisionPoint: Point2D = {
    x: WORKING_UPPER_MOLAR_CX - 8 + Math.max(-8, mandibleShiftPx * 0.15),
    y: OCCLUSAL_REST_Y + workingCuspHeightPx * 0.25,
  };

  // Direct Drag Handle on Chin Prominence
  const dragHandlePos: Point2D = {
    x: symphysisX,
    y: symphysisY - 12,
  };

  // Fixed-Column Non-Overlapping Leader Lines (>= 70px vertical spacing per side)
  const leaders = {
    workingCondyle: makeLeader(
      'workingCondyle',
      { x: workingCondyleLive.x, y: workingCondyleLive.y },
      104,
      'left',
    ),
    canineGuidance: makeLeader(
      'canineGuidance',
      { x: canineGuidanceRampEnd.x + 8, y: canineGuidanceRampEnd.y - 6 },
      176,
      'left',
    ),
    workingClearance: makeLeader(
      'workingClearance',
      { x: WORKING_UPPER_MOLAR_CX - 10, y: OCCLUSAL_REST_Y + Math.max(0, output.workingMolarClearanceMm) * px * 0.5 },
      248,
      'left',
    ),
    mandibularShift: makeLeader(
      'mandibularShift',
      { x: dragHandlePos.x - 14, y: dragHandlePos.y },
      328,
      'left',
    ),
    balancingCondyle: makeLeader(
      'balancingCondyle',
      { x: balancingCondyleLive.x, y: balancingCondyleLive.y },
      104,
      'right',
    ),
    bennettAngle: makeLeader(
      'bennettAngle',
      { x: bennettVectorEnd.x + 12, y: bennettVectorEnd.y - 10 },
      176,
      'right',
    ),
    balancingClearance: makeLeader(
      'balancingClearance',
      { x: BALANCING_UPPER_MOLAR_CX + 10, y: OCCLUSAL_REST_Y + Math.max(0, output.nonWorkingClearanceMm) * px * 0.5 },
      258,
      'right',
    ),
    cuspInclination: makeLeader(
      'cuspInclination',
      { x: BALANCING_UPPER_MOLAR_CX + 4, y: OCCLUSAL_REST_Y + balancingCuspHeightPx * 0.45 },
      336,
      'right',
    ),
  };

  return {
    midlineX: MIDLINE_X,
    workingCondyleRest: WORKING_CONDYLE_REST,
    workingCondyleLive,
    balancingCondyleRest: BALANCING_CONDYLE_REST,
    balancingCondyleLive,
    workingFossaPath,
    balancingFossaPath,
    occlusalPlaneStart,
    occlusalPlaneEnd,
    maxillaOutlinePath,
    mandibleOutlinePath,
    upperAnteriorPaths,
    lowerAnteriorPaths,
    upperWorkingCaninePath,
    lowerWorkingCaninePath,
    upperWorkingMolarPath,
    lowerWorkingMolarPath,
    upperBalancingMolarPath,
    lowerBalancingMolarPath,
    canineGuidanceRampStart,
    canineGuidanceRampEnd,
    workingCanineTipLive,
    bennettSagittalRefStart,
    bennettSagittalRefEnd,
    bennettVectorStart,
    bennettVectorEnd,
    bennettAngleArcPath,
    bennettLabelPos,
    workingClearanceWedgePath,
    workingClearanceLabelPos,
    nonWorkingClearanceWedgePath,
    nonWorkingClearanceLabelPos,
    balancingCollisionPoint,
    hasBalancingCollision,
    balancingCollisionDepthPx,
    workingCollisionPoint,
    hasWorkingCollision,
    dragHandlePos,
    leaders,
  };
}
