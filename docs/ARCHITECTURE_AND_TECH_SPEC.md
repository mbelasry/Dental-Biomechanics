# Software Architecture & Technical Specification

## 1. Architectural Principles

1. **Pure Solver Core (`src/engine/`):** Every biomechanical calculation is a deterministic, side-effect-free TypeScript function (`Input -> Output`). Zero React hooks, zero DOM access, 100% unit-tested with Vitest.
2. **Parametric Vector Rendering (`src/anatomy/`):** Render all three sagittal anatomical views using crisp, resolution-independent **SVG** driven directly by solver outputs in anatomical millimeters. SVG gives instant hit-testing for draggable handles, razor-sharp leader lines at any projector zoom, and effortless PNG export.
3. **Lazy-Loaded Vision Pipeline (`src/vision/`):** MediaPipe Face Landmarker (`@mediapipe/tasks-vision`) is dynamically imported *only* when the user activates webcam tracking inside *Jaw Live*, keeping the initial app load under ~150 KB gzipped.
4. **Single Source of Truth (`src/store/`):** Zustand holds active module, parameter values, terminology mode (`academic` | `patient`), locale (`en` | `fr`), active challenge, and bi-directional URL query-string serialization.

---

## 2. Core TypeScript Interfaces (`src/engine/types.ts`)

```ts
export type ModuleId = 'bracket' | 'jaw' | 'occlusion';
export type TerminologyMode = 'academic' | 'patient';
export type Locale = 'en' | 'fr';

/* ======================== MODULE 1: BRACKET LIVE ======================== */
export type PeriodontalState = 'healthy' | 'perio';
export type ToothMovementType =
  | 'uncontrolled_tipping'
  | 'controlled_tipping'
  | 'bodily_translation'
  | 'root_torque';

export type PdlStressZone = 'light' | 'optimal' | 'caution' | 'hyalinization';

export interface BracketInput {
  forceCN: number;           // 25..200 cN
  angleDeg: number;          // -45 (intrusive) .. +45 (extrusive)
  powerArmMm: number;        // 0..10 mm apical from bracket slot
  counterMomentCNmm: number; // 0..1500 cN·mm
  boneHeightPct: number;     // 40..100 %
  perioState: PeriodontalState;
}

export interface PdlStressSample {
  yMm: number;               // anatomical depth along root
  lingualStress: number;     // >0 compression, <0 tension (cN/cm²)
  labialStress: number;      // >0 compression, <0 tension (cN/cm²)
}

export interface BracketOutput {
  embeddedRootMm: number;
  alveolarCrestYMm: number;
  cResYMm: number;
  cResShiftFromHealthyMm: number;
  cRotYMm: number | null;    // null represents infinity (pure bodily translation)
  fxCN: number;
  fyApicalCN: number;
  effectiveMFRatioMm: number;
  translationThresholdMm: number;
  netMomentCNmm: number;
  movementType: ToothMovementType;
  peakCompressiveStress: number;
  stressZone: PdlStressZone;
  pdlProfile: PdlStressSample[];
  previewDisplacementDeg: number; // exaggerated visual tilt for intuition
  previewTranslationMm: number;   // exaggerated visual horizontal shift
}

/* ======================== MODULE 2: JAW LIVE ======================== */
export type DiscState = 'healthy' | 'ddwr' | 'closed_lock';

export interface JawInput {
  rotationDeg: number;         // 0..34°
  translationMm: number;       // 0..15 mm (used when uncoupled)
  coupleTranslation: boolean;  // true = physiological 2-phase coupling
  protrusionMm: number;        // -1..+8 mm
  masseterPct: number;         // 0..100
  temporalisPct: number;       // 0..100
  lateralPterygoidPct: number; // 0..100
  discState: DiscState;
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
  protrusionPct: number;       // 0..100 % (maps to 0..6 mm)
  condylarGuidanceDeg: number; // 20..50°
  incisalGuidanceDeg: number;  // 0..45°
  curveOfSpeeMm: number;       // 0..4 mm
  cuspInclinationDeg: number;  // 0..33°
  occlusalPlaneDeg: number;    // -5..+15°
  scheme: OcclusionScheme;
}

export interface OcclusionOutput {
  protrusionMm: number;
  posteriorClearanceMm: number;   // Christensen's phenomenon gap (>0 open, <0 interference)
  hanauDeltaDeg: number;          // Guiding - Compensating determinants
  balanceStatus: BalanceStatus;
  hasInterference: boolean;
  condyleOffsetMm: { x: number; y: number };
  incisalOffsetMm: { x: number; y: number };
  anteriorLiftFulcrumMm: number;  // >0 when molar interference pries anterior open
}
```

---

## 3. Pointer Drag & 60fps Interaction Architecture

To keep pointer interactions silky smooth without React re-render lag:
- Use `onPointerDown` + `setPointerCapture(e.pointerId)` on SVG handles so dragging never drops if the cursor leaves the small handle radius.
- Convert client pointer coordinates to SVG viewBox coordinates using `svgElement.getScreenCTM().inverse()` via `DOMPoint`.
- Update Zustand state directly inside `onPointerMove`; because each solver runs in `< 0.05 ms`, React 19 renders the pure SVG cleanly at 60–120fps.
- For *Occlusion Live* protrusive autoplay and *Jaw Live* webcam tracking, drive updates via `requestAnimationFrame` with clean cancellation on unmount or tab switch.

---

## 4. On-Device MediaPipe Camera Architecture (`src/vision/jawTracker.ts`)

```ts
// Strict lazy loading — never imported at top level of App.tsx
export async function createJawCameraTracker() {
  const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
  // Load WASM from local public/ or official CDN with graceful offline fallback message
  ...
}
```

**Lifecycle & Privacy Guarantees:**
1. Camera starts **OFF** by default.
2. Clicking **"Enable Camera"** triggers dynamic import, requests `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } })`, and displays a small mirrored corner preview thumbnail (`120×90px`) with a green `"On-Device Only"` privacy dot.
3. **Calibration Button ("Set Closed Rest"):** Captures the user's closed-lip ratio $a_0$ so different face shapes track accurately.
4. **Signal Smoothing:** Exponential moving average ($\beta = 0.25$) prevents micro-jitter in the TMJ condyle and Posselt dot.
5. **Guaranteed Cleanup:** `useEffect` cleanup + tab-change listener calls `track.stop()` on all stream tracks and closes the `FaceLandmarker` instance immediately when leaving *Jaw Live*.

---

## 5. URL State Sync & Snapshot Export

- **URL Serialization:** Debounce (`200ms`) `window.history.replaceState` with compact query params (`?m=bracket&f=100&a=0&arm=6&bone=60`). On initial page load, hydrate Zustand from `window.location.search` with strict clamping so invalid shared URLs never crash the simulator.
- **PNG Export (`src/utils/exportSvgPng.ts`):** Serialize the active stage `<svg>` with inlined computed font/color styles into an offscreen `<canvas>` at `2x` Retina scale (`2400×1500px`), stamp the current readout bar + subtle `"Dental Biomechanics Live — Educational Teaching Model"` footer, and trigger a clean `.png` download.

---

## 6. Mandatory Vitest Unit Test Matrix

Every solver must pass these clinical boundary assertions before UI integration:

| Module | Test Case | Expected Assertion |
| :--- | :--- | :--- |
| **Bracket Live** | Healthy bone ($100\%$), $d_{arm}=0$, $M_c=0$ | `movementType === 'uncontrolled_tipping'`, $y_{Cres} \approx 5.87\text{ mm}$ |
| **Bracket Live** | Bone loss ($50\%$ vs $100\%$) | $y_{Cres}(50\%) > y_{Cres}(100\%) + 3.0\text{ mm}$ (apical migration verified) |
| **Bracket Live** | Power arm aligned with $C_{res}$ ($d_{arm} \approx d_0$) | `movementType === 'bodily_translation'`, `cRotYMm === null` |
| **Bracket Live** | High counter-moment ($\rho > 1.2$) | `movementType === 'root_torque'`, $C_{rot}$ shifts coronally |
| **Bracket Live** | $200\text{ cN}$ on $40\%$ bone | `stressZone === 'hyalinization'` |
| **Jaw Live** | Pure hinge ($\alpha = 10^\circ$, healthy) | `effectiveTranslationMm === 0`, `hingePct === 100`, `interincisalOpeningMm` $\in [15, 20]$ |
| **Jaw Live** | Full opening ($\alpha = 32^\circ$, healthy) | `effectiveTranslationMm > 10`, `interincisalOpeningMm` $\in [42, 50]$ |
| **Jaw Live** | Closed Lock ($\alpha = 32^\circ$, `'closed_lock'`) | `effectiveTranslationMm <= 3.0`, `interincisalOpeningMm < 29`, `isLocked === true` |
| **Jaw Live** | DDwR sweep ($0^\circ \to 30^\circ$) | `isClickZone === true` around $20\text{–}23\text{ mm}$ opening, `isDiscRecaptured === true` above $23\text{ mm}$ |
| **Occlusion Live** | High $CG=45^\circ, IG=35^\circ$, flat cusps $CH=10^\circ$, $p=100\%$ | `posteriorClearanceMm > 1.0` (Christensen's phenomenon verified) |
| **Occlusion Live** | Bilateral Balanced with tuned Quint | `Math.abs(posteriorClearanceMm) <= 0.35`, `balanceStatus === 'optimal'` |
| **Occlusion Live** | Excessive cusp angle $CH=33^\circ, CS=4\text{ mm}$ with flat $CG=20^\circ, IG=5^\circ$ | `hasInterference === true`, `posteriorClearanceMm < 0` |
