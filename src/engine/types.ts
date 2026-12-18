export type ModuleId = 'bracket' | 'jaw' | 'occlusion' | 'atlas';
export type AppView = 'home' | ModuleId;
export type TerminologyMode = 'academic' | 'patient';
export type Locale = 'en' | 'fr';
export type RenderStyle = 'specimen' | 'radiograph' | 'blueprint' | 'focus';
export type ViewMode = '2d' | '3d' | 'combined';

export interface StageLayers {
  labels: boolean;
  bone: boolean;
  softTissue: boolean;
  vectors: boolean;
  grid: boolean;
}

/* ======================== MODULE 1: BRACKET LIVE ======================== */
export type ApplianceMode = 'bracket' | 'tad' | 'aligner';
export type PeriodontalState = 'healthy' | 'perio';
export type ToothMovementType =
  | 'uncontrolled_tipping'
  | 'controlled_tipping'
  | 'bodily_translation'
  | 'root_torque';

export type PdlStressZone = 'light' | 'optimal' | 'caution' | 'hyalinization';

export interface BracketInput {
  forceCN: number;           // 25..200 cN (default 100)
  angleDeg: number;          // -45 (intrusive) .. +45 (extrusive) (default 0)
  powerArmMm: number;        // 0..10 mm apical from bracket slot (default 0)
  counterMomentCNmm: number; // 0..1500 cN·mm (default 0)
  boneHeightPct: number;     // 40..100 % (default 100)
  perioState: PeriodontalState; // default 'healthy'
  // V3.2 F6 optional extensions (defaulted when omitted)
  applianceMode?: ApplianceMode; // default 'bracket'
  tadXMm?: number;               // palatal/posterior bone X in [3.5, 9.5] mm (default 6.4)
  tadYMm?: number;               // apical depth Y in [1.5, 13.0] mm (default 6.5)
  attachmentEnabled?: boolean;   // aligner composite attachment (default true)
}

export interface PdlStressSample {
  yMm: number;               // anatomical depth along root [alveolarCrestYMm .. 13.0]
  lingualStress: number;     // >0 compression, <0 tension (cN/cm^2)
  labialStress: number;      // >0 compression, <0 tension (cN/cm^2)
}

export interface BracketOutput {
  embeddedRootMm: number;
  alveolarCrestYMm: number;
  cResYMm: number;
  cResShiftFromHealthyMm: number;
  cRotYMm: number | null;    // null represents infinity (bodily translation)
  fxCN: number;
  fyApicalCN: number;
  effectiveMFRatioMm: number;
  translationThresholdMm: number;
  netMomentCNmm: number;
  movementType: ToothMovementType;
  peakCompressiveStress: number;
  stressZone: PdlStressZone;
  pdlProfile: PdlStressSample[];
  previewDisplacementDeg: number;
  previewTranslationMm: number;
  // V3.2 F6 additive telemetry
  applianceMode: ApplianceMode;
  effectiveAngleDeg: number;
  effectiveForceCN: number;
  coupleEfficiency: number;   // 1.0 (bracket/tad) | 0.85 (aligner+att) | 0.55 (aligner no att)
  tadDistanceMm: number | null;
}

/* ======================== MODULE 2: JAW LIVE ======================== */
export type DiscState = 'healthy' | 'ddwr' | 'closed_lock';

export interface JawInput {
  rotationDeg: number;         // 0..34 deg (default 0)
  translationMm: number;       // 0..15 mm (used when coupleTranslation === false, default 0)
  coupleTranslation: boolean;  // true = physiological 2-phase coupling (default true)
  protrusionMm: number;        // -1..+8 mm (default 0)
  masseterPct: number;         // 0..100 (default 20)
  temporalisPct: number;       // 0..100 (default 15)
  lateralPterygoidPct: number; // 0..100 (default 10)
  discState: DiscState;        // default 'healthy'
}

export interface JawOutput {
  effectiveRotationDeg: number;
  effectiveTranslationMm: number;
  condylePosMm: { x: number; y: number };
  incisorPosMm: { x: number; y: number };
  interincisalOpeningMm: number;
  hingePct: number;
  slidePct: number;
  discAngleDeg: number;
  isClickZone: boolean;
  isDiscRecaptured: boolean;
  isLocked: boolean;
  posseltPointMm: { x: number; y: number }; // relative to ICP (0,0)
  phaseLabel: 'rest' | 'hinge' | 'translation' | 'protrusion' | 'locked';
}

/* ======================== MODULE 3: OCCLUSION LIVE ======================== */
export type OcclusionScheme = 'canine_guided' | 'group_function' | 'bilateral_balanced';
export type BalanceStatus = 'optimal' | 'disclusion_gap' | 'interference';

export interface OcclusionInput {
  protrusionPct: number;       // 0..100 % (maps to 0..6 mm, default 50)
  condylarGuidanceDeg: number; // 20..50 deg (default 30)
  incisalGuidanceDeg: number;  // 0..45 deg (default 20)
  curveOfSpeeMm: number;       // 0..4 mm (default 1.5)
  cuspInclinationDeg: number;  // 0..33 deg (default 20)
  occlusalPlaneDeg: number;    // -5..+15 deg (default 8)
  scheme: OcclusionScheme;     // default 'canine_guided'
}

export interface OcclusionOutput {
  protrusionMm: number;
  posteriorClearanceMm: number;   // >0 Christensen gap, <0 interference
  hanauDeltaDeg: number;          // Guiding - Compensating determinants
  balanceStatus: BalanceStatus;
  hasInterference: boolean;
  condyleOffsetMm: { x: number; y: number };
  incisalOffsetMm: { x: number; y: number };
  anteriorLiftFulcrumMm: number;  // >0 when posteriorClearanceMm < -0.10
}

/* ======================== MODULE 3: OCCLUSION LIVE (F7) ======================== */
export type OcclusionPlaneView = 'sagittal' | 'frontal';

export type WorkingContactPattern =
  | 'rest'
  | 'canine_guidance'
  | 'group_function'
  | 'balancing_interference';

export interface OcclusionLateralInput {
  lateralExcursionMm: number;     // 0..5 mm (default 2.5)
  canineGuidanceSlopeDeg: number; // 25..65 deg (default 48)
  bennettAngleDeg: number;        // 5..25 deg (default 15)
  cuspInclinationDeg: number;     // 0..33 deg (default 20, synced with OcclusionInput)
  condylarGuidanceDeg: number;    // 20..50 deg (default 30, synced with OcclusionInput)
  scheme: OcclusionScheme;        // default 'canine_guided' (synced with OcclusionInput)
}

export interface OcclusionLateralOutput {
  lateralExcursionMm: number;
  workingCanineGapMm: number;
  workingMolarClearanceMm: number;
  nonWorkingClearanceMm: number;  // >0 disclusion, <0 balancing cusp collision
  hasWorkingInterference: boolean;
  hasBalancingInterference: boolean;
  workingContactPattern: WorkingContactPattern;
  balanceStatus: BalanceStatus;
  mandibleShiftMm: number;        // negative toward working side (patient right: -x)
  mandibleDropMm: number;         // downward jaw drop (+y) required by canine/guidance
  laterotrusiveCondyleOffsetMm: { x: number; y: number };
  mediotrusiveCondyleOffsetMm: { x: number; y: number; zAnterior: number };
  balancingCollisionDepthMm: number; // >0 when balancing interference exists
}

/* ======================== SHARED APP / PRESET / CHALLENGE CONTRACTS ======================== */
export interface DualTerm {
  academic: string;
  patient: string;
}

export interface ClinicalPreset<TInput> {
  id: string;
  module: ModuleId;
  label: Record<Locale, DualTerm>;
  input: TInput;
}

type ChallengeEvaluate = (
  bracket: { input: BracketInput; output: BracketOutput },
  jaw: { input: JawInput; output: JawOutput },
  occlusion: { input: OcclusionInput; output: OcclusionOutput },
) => boolean;

interface ChallengeBase {
  id: string;
  title: Record<Locale, DualTerm>;
  prompt: Record<Locale, DualTerm>;
  successFeedback: Record<Locale, DualTerm>;
  evaluate: ChallengeEvaluate;
}

export type ChallengeDefinition =
  | (ChallengeBase & { module: 'bracket'; startingInput: Partial<BracketInput> })
  | (ChallengeBase & { module: 'jaw'; startingInput: Partial<JawInput> })
  | (ChallengeBase & { module: 'occlusion'; startingInput: Partial<OcclusionInput> });
