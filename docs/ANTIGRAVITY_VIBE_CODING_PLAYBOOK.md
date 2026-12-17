# Antigravity Vibe-Coding Playbook — Dental Biomechanics Live

> **How to use this playbook:**
> 1. Create a new project folder (`dental-biomechanics-live`).
> 2. Place `AGENTS.md` in the root folder, and put the other 5 `.md` files inside `/docs/`.
> 3. Open the folder in **Google Antigravity** and run the prompts below **one by one in order**.
> 4. Visually inspect the live browser preview after each prompt before moving to the next.

---

## Prompt 1 — Project Scaffold, Design System & Unified Shell

```text
Read @AGENTS.md, @docs/UI_UX_DESIGN_SYSTEM.md, and @docs/ARCHITECTURE_AND_TECH_SPEC.md.

Initialize a Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Zustand + Vitest + lucide-react project for "Dental Biomechanics Live".

Implement Phase 0:
1. Load Google Fonts (Source Serif 4, Inter, JetBrains Mono) in index.html and create src/styles/tokens.css with the exact Swiss-medical light-shell + dark-stage tokens from UI_UX_DESIGN_SYSTEM.md.
2. Build the unified AppShell:
   - Sticky top header with brand mark ("dental.biomech"), 3 module tabs ("Bracket Live" | "Jaw Live" | "Occlusion Live"), Academic/Patient terminology toggle, EN/FR language toggle, and Fullscreen toggle.
   - Responsive split workspace: 66% pitch-dark anatomical stage (#07080A) on the left/center, 34% white telemetry & control dock on the right (stacking cleanly with a sticky top stage on mobile).
   - Bottom educational disclaimer footer ("Interactive teaching model — not a clinical diagnostic or measuring device").
3. Build reusable, polished UI primitives in src/components/controls/:
   - PrecisionSlider (thin 3px amber track, tabular-nums readout, unit suffix, double-click/button reset)
   - ReadoutTile (monospace large value, status dot, unit)
   - StateSwitch (clean segmented control)
   - ScenarioBar (floating preset pills inside the dark stage)
   - ClinicalPearlDrawer (warm editorial callout card)
4. Set up typed EN/FR i18n scaffolding in src/i18n/ with both Academic and Patient label slots.

Run `npm run typecheck` and `npm run build` to verify everything compiles cleanly.
```

**Visual Check:** Open the preview at desktop and mobile widths. Confirm warm off-white `#FAF9F6` shell, serif headings, obsidian `#07080A` stage frame, and crisp hairline borders.

---

## Prompt 2 — Bracket Live: Pure Biomechanics Solver + Vitest Verification

```text
Read @AGENTS.md, @docs/DENTAL_BIOMECHANICS_ENGINE_SPEC.md (Module 1), and @docs/ARCHITECTURE_AND_TECH_SPEC.md.

Create:
1. src/engine/types.ts with the exact interfaces for all 3 modules.
2. src/engine/bracketSolver.ts implementing the exact orthodontic equations from DENTAL_BIOMECHANICS_ENGINE_SPEC.md:
   - Dynamic Center of Resistance (C_res) apical migration with alveolar bone height (40%–100%).
   - Force decomposition (F_x, F_y), power-arm lever arm, applied counter-moment, effective M/F ratio, and net moment at C_res.
   - Center of Rotation (C_rot) coordinate (returning null for infinity in bodily translation) and 4-way movement classification (Uncontrolled Tipping, Controlled Tipping, Bodily Translation, Root Torque).
   - 16-point lingual & labial PDL stress profile and peak stress zone (light, optimal, caution, hyalinization).
3. src/engine/bracketSolver.test.ts covering all 5 clinical boundary assertions from ARCHITECTURE_AND_TECH_SPEC.md plus NaN/clamping edge cases.

Run `npm run test` and `npm run typecheck` and verify all tests pass.
```

---

## Prompt 3 — Bracket Live: Interactive Anatomical SVG Stage & Controls

```text
Read @AGENTS.md, @docs/UI_UX_DESIGN_SYSTEM.md, and @docs/DENTAL_BIOMECHANICS_ENGINE_SPEC.md (Module 1).

Build the complete Module 1 ("Bracket Live") inside src/anatomy/toothGeometry.ts and src/components/modules/bracket/:
1. High-craft sagittal SVG cross-section on the dark stage (#07080A):
   - Anatomically accurate maxillary central incisor (enamel crown, dentin root, subtle pulp chamber) seated inside alveolar cortical/trabecular bone that dynamically resorbs downward as Bone Height moves from 100% to 40%.
   - Periodontal ligament (PDL) space rendered with a smooth, color-coded compression (coral #E85D4A with subtle '−' ticks) vs. tension (cyan #38BDF8 with '+' ticks) stress heatmap driven directly by bracketSolver.pdlProfile.
   - Labial orthodontic bracket + dynamically extending power-arm hook (0–10 mm).
   - Subtle ghost outline of the tooth's starting position vs. live predicted displacement preview.
   - Crisp C_res crosshair marker, live C_rot marker (or infinity '∞' badge when in bodily translation), and non-overlapping 0.75px hairline leader lines that switch smoothly between Academic (Latin/clinical) and Patient labels.
2. Direct Pointer Manipulation:
   - Draggable amber force vector arrow tip (adjusts F and angle θ smoothly at 60fps via pointer capture).
   - Draggable power-arm hook node (adjusts d_arm vertically).
3. Right-Hand Dock:
   - 2x2 ReadoutTiles: M/F Ratio (mm), Movement Type badge, C_res Apical Shift (mm), Peak PDL Stress status.
   - StateSwitch: Healthy Periodontium vs. Periodontally Compromised.
   - PrecisionSliders: Force (25–200 cN), Angle (-45° to +45°), Power-Arm Height (0–10 mm), Counter-Moment (0–1500 cN·mm), Alveolar Bone Height (40–100%).
   - Dynamic Professor's Clinical Pearl explaining the current movement type and bone-loss effect.
4. Floating ScenarioBar with 4 clinical presets: Uncontrolled Tipping, Bodily Translation, Perio Bone Loss (50%), Root Torque.

Verify with `npm run typecheck`, `npm run test`, and visually test dragging the force vector and dropping bone height to 40%.
```

---

## Prompt 4 — Jaw Live: TMJ Kinematics, Disc States & Posselt's Envelope

```text
Read @AGENTS.md, @docs/DENTAL_BIOMECHANICS_ENGINE_SPEC.md (Module 2), and @docs/ARCHITECTURE_AND_TECH_SPEC.md.

Build Module 2 ("Jaw Live"):
1. Implement src/engine/jawKinematics.ts and src/engine/jawKinematics.test.ts with:
   - Two-phase mandibular kinematics (0–12° pure hinge, 12–34° combined rotation + translation along the sigmoidal articular eminence).
   - Three disc state machines: Healthy Disc, Disc Displacement with Reduction (with click-recapture detection around 20–23 mm), and Closed Lock (translation capped at 3 mm, restricted opening).
   - Interincisal opening (mm), Hinge % vs. Slide % split, and live Posselt's Envelope coordinates.
2. Build src/anatomy/tmjGeometry.ts and src/components/modules/jaw/:
   - Crisp sagittal SVG cross-section of the temporal bone (glenoid fossa + articular eminence), mandibular condyle, biconcave articular disc + retrodiscal bilaminar zone, mandibular ramus/body, incisors, and dynamic muscle vector lines (Masseter, Temporalis, Lateral Pterygoid) whose opacity/stroke weight reflects activation %.
   - Animated visual "CLICK — Recapture" ring pulse on the disc when crossing the DDwR threshold.
   - Direct draggable chin/incisor handle on the stage so users can pull the jaw open and closed naturally.
   - Crisp bottom-right inset SVG of Posselt's Envelope of Motion (CR, ICP, Hinge arc, Max Opening, Protrusion) with a glowing amber live incisor dot.
3. Wire all controls, 3-state Disc Switch, 4 clinical presets, and dynamic Professor's Clinical Pearl.

Run `npm run test` and `npm run typecheck`, then visually test all 3 disc states across the full opening range.
```

---

## Prompt 5 — Jaw Live: Optional On-Device MediaPipe Webcam Control

```text
Read @AGENTS.md and @docs/ARCHITECTURE_AND_TECH_SPEC.md (Section 4).

Install `@mediapipe/tasks-vision` and implement strictly lazy-loaded, on-device webcam tracking for Jaw Live in src/vision/jawTracker.ts and src/components/modules/jaw/CameraControl.tsx:
1. Dynamic import ONLY when the user clicks "Enable Camera" inside Jaw Live (verify initial Vite bundle does not include MediaPipe).
2. Track lip aperture normalized by inter-ocular distance (landmarks 13, 14, 33, 263), smoothed with an EMA filter (beta = 0.25), driving Jaw Live's opening angle smoothly while respecting Closed Lock limits.
3. Add a compact mirrored corner preview card (120×90px) with:
   - Green privacy badge: "On-Device Only — No video leaves your browser"
   - "Calibrate Closed" button to zero the user's resting lip distance
   - Clean "Stop Camera" button
4. Guarantee full MediaStream track cleanup when stopping camera, unmounting, or switching to Bracket Live / Occlusion Live.
5. Handle camera permission denied or missing webcam gracefully with a clear inline message.

Verify with `npm run typecheck` and `npm run build` (confirm MediaPipe is split into an async chunk).
```

---

## Prompt 6 — Occlusion Live: Hanau's Quint & Prosthodontic Articulator

```text
Read @AGENTS.md, @docs/DENTAL_BIOMECHANICS_ENGINE_SPEC.md (Module 3), and @docs/ARCHITECTURE_AND_TECH_SPEC.md.

Build Module 3 ("Occlusion Live"):
1. Implement src/engine/occlusionSolver.ts and src/engine/occlusionSolver.test.ts with:
   - Thielemann's formulation of Hanau's Quint (CG, IG, OP, CH, CS).
   - Protrusive sweep kinematics (0–6 mm) computing exact posterior molar clearance (Christensen's phenomenon wedge in mm).
   - Scheme evaluation for Canine-Guided Occlusion, Group Function, and Bilateral Balanced Occlusion, plus posterior fulcrum interference detection.
2. Build src/anatomy/articulatorGeometry.ts and src/components/modules/occlusion/:
   - Sagittal semi-adjustable articulator SVG showing the condylar guidance track (tilting live with CG), maxillary & mandibular incisors (tilting live with IG), compensating Curve of Spee dashed arc, occlusal plane reference line, and posterior molar cusps (reshaping live with CH).
   - Shaded Christensen's phenomenon wedge indicator between upper and lower molars showing live clearance in mm.
   - Pulsing coral/red "Interference Contact" warning badge directly on colliding posterior cusps when interference occurs.
   - Smooth Play/Pause protrusive sweep animation + direct horizontal drag on the lower arch.
3. Wire all 5 Hanau's Quint sliders, Protrusive scrubber, 3-way Occlusal Scheme Switch, 4 clinical presets, and dynamic Professor's Clinical Pearl.

Run `npm run test` and `npm run typecheck` and verify all 3 occlusal schemes visually.
```

---

## Prompt 7 — Value-Add Polish: Challenge Mode, URL Sharing, PNG Export & Final QA

```text
Read @AGENTS.md, @docs/PRD_AND_VALUE_STRATEGY.md, and @docs/UI_UX_DESIGN_SYSTEM.md.

Add the final high-value pedagogical features and run a full QA pass:
1. "Test Your Intuition" Challenge Mode (src/components/pedagogy/ChallengeBanner.tsx):
   - 3 hands-on biomechanical challenges per module (9 total) that evaluate live solver output (e.g., achieve bodily translation at 60% bone height; find the exact hinge-to-translation boundary; eliminate posterior interference in bilateral balanced denture occlusion).
   - Non-intrusive collapsible bar above the stage with live progress check and 1-sentence biomechanical feedback upon success.
2. URL State Synchronization (in useSimStore.ts):
   - Sync active module and key parameters to URL query parameters (debounced 200ms) and add a "Copy Scenario Link" button with subtle toast confirmation so professors can embed scenarios in slides.
3. High-Resolution PNG Snapshot Export (src/utils/exportSvgPng.ts):
   - Export the active dark-stage SVG + key numeric readouts + subtle educational watermark as a crisp 2x PNG.
4. Full EN/FR translation audit across all 3 modules (both Academic and Patient terminology modes).
5. Final QA:
   - Run `npm run typecheck`, `npm run test`, and `npm run build`.
   - Inspect desktop (1440×900) and mobile (390×844) views across all 3 modules to confirm zero overlapping leader lines, zero horizontal overflow, and crisp WCAG contrast.
```

---

## Common Vibe-Coding Pitfalls to Watch For

| Pitfall | How to Fix Immediately in Antigravity |
| :--- | :--- |
| **Inverted Y-axis in SVG** (tooth tips the wrong way or $C_{res}$ moves coronally on bone loss) | Remind Antigravity: *"Verify in `bracketSolver.ts` that `+y` is apical, so dropping bone height from 100% to 50% increases `cResYMm` downward toward the root apex."* |
| **Overlapping leader lines on dark stage** | Tell Antigravity: *"Align all anatomical labels into fixed left/right vertical columns with at least 22px vertical spacing and 45° elbow leader lines."* |
| **Generic SaaS dashboard look** | Tell Antigravity: *"Remove box shadows, colorful card backgrounds, and extra borders. Follow `UI_UX_DESIGN_SYSTEM.md`: warm `#FAF9F6` shell, `#07080A` specimen stage, thin `1px` borders, serif display titles."* |
| **Jittery webcam tracking in Jaw Live** | Tell Antigravity: *"Increase EMA smoothing (lower alpha to 0.2) and normalize lip distance by inter-ocular distance (`landmarks[33]` to `landmarks[263]`)."* |
| **Unrealistic molar overlap in Occlusion Live** | Tell Antigravity: *"When `posteriorClearanceMm < 0`, apply `anteriorLiftFulcrumMm` to pivot the mandible slightly open at the colliding molar cusp instead of letting SVG paths intersect."* |
