# AGENTS.md — Dental Biomechanics Live

> **Role of this file:** Place this file at the repository root. Google Antigravity (and any AI coding agent) must read and obey these rules on every task before writing or modifying code.

---

## 1. Project Identity & North Star

**Dental Biomechanics Live** is a browser-based suite of interactive 2D biomechanical teaching simulators for dental students, orthodontic and prosthodontic residents, university faculty, and clinicians performing chairside patient education.

It consists of three unified modules inside one shared web application:
1. **Bracket Live** — Orthodontic force systems, Center of Resistance ($C_{res}$), Center of Rotation ($C_{rot}$), $M/F$ ratio, alveolar bone loss mechanics, and periodontal ligament (PDL) stress visualization.
2. **Jaw Live** — Temporomandibular joint (TMJ) two-phase kinematics (hinge rotation + condylar translation), articular disc states (Healthy, Disc Displacement with Reduction, Closed Lock), Posselt's Envelope of Motion, and optional on-device webcam tracking.
3. **Occlusion Live** — Hanau's Quint prosthodontic articulator simulation, protrusive/excursive sweep, Christensen's phenomenon, occlusal schemes (Canine-Guided, Group Function, Bilateral Balanced), and interference warnings.

**Visual & Experiential Benchmark:** Modeled on Swiss-medical interactive teaching tools (*Leg Live*, *Index Finger Live* by med.nexframe):
- Calm, editorial light-mode application shell (`#FAF9F6` gallery surface, serif display headlines, hairline borders).
- Pitch-dark anatomical simulation viewport (`#07080A` obsidian canvas) with razor-sharp vector anatomy, hairline leader lines, translucent anatomical shading, amber/coral/cyan mechanical accents, and tabular monospace numeric readouts.
- Zero-friction, instant-load web app. No login wall, no backend, no database, no server-side data processing.

---

## 2. Mandatory Reference Documents

Before implementing any feature, consult the corresponding specification file:

| File | Purpose |
| :--- | :--- |
| `PRD_AND_VALUE_STRATEGY.md` | Product scope, user personas, clinical presets, Student/Patient mode, Challenge mode, and phased roadmap |
| `DENTAL_BIOMECHANICS_ENGINE_SPEC.md` | Authoritative dental physics formulas, coordinate systems, physiological bounds, and clinical state rules |
| `UI_UX_DESIGN_SYSTEM.md` | Exact color tokens, typography scale, spacing, dark-canvas anatomy styling, slider/readout components, and responsive layout |
| `ARCHITECTURE_AND_TECH_SPEC.md` | Tech stack, folder tree, TypeScript interfaces, SVG/Canvas rendering pattern, MediaPipe webcam isolation, and unit test matrix |
| `ANTIGRAVITY_VIBE_CODING_PLAYBOOK.md` | Ordered build prompts and acceptance checks for each milestone |

---

## 3. Tech Stack (Locked)

Do not swap libraries or introduce unrequested frameworks.

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript (strict mode enabled) |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS v4 + CSS custom properties from `UI_UX_DESIGN_SYSTEM.md` |
| State Management | Zustand (with URL query-parameter sync for shareable clinical scenarios) |
| 2D Graphics | Precision parametric SVG for anatomy, vectors, and draggable handles (+ optional HTML5 Canvas layer for trails/heatmaps) |
| Optional Webcam Tracking | `@mediapipe/tasks-vision` (Face Landmarker), **strictly lazy-loaded** only when the user enables camera mode in *Jaw Live* |
| Icons | `lucide-react` (thin `1.5px` stroke weight only) |
| Unit Testing | Vitest (mandatory for all biomechanical solvers in `src/engine/`) |
| Fonts | `Source Serif 4` (editorial display), `Inter` (UI), `JetBrains Mono` (live numeric telemetry with `tabular-nums`) |

---

## 4. Non-Negotiable Engineering & Clinical Rules

### A. Clinical & Biomechanical Integrity
1. **Pure Math Decoupled from UI:** All biomechanical calculations MUST live in pure TypeScript modules inside `src/engine/` with zero React or DOM imports.
2. **Never Fake Physics:** Every movement type, $C_{res}$ shift, $C_{rot}$ coordinate, PDL stress gradient, disc click threshold, and Christensen's clearance value MUST come from the formulas defined in `DENTAL_BIOMECHANICS_ENGINE_SPEC.md`.
3. **Educational Disclaimer Required:** Every view must display a subtle, clear educational notice (*"Interactive teaching model for biomechanical intuition — not a clinical diagnostic or measuring device."*).
4. **Anatomical Coordinate Discipline:** Remember that SVG Y increases downward while anatomical coronal-to-apical or superior-to-inferior axes have explicit sign conventions. Define a single coordinate-transform helper per module and test boundary cases in Vitest.

### B. Privacy & Zero-Friction Execution
5. **100% Client-Side:** Never send user data, webcam frames, or analytics to external servers. MediaPipe models must run strictly on-device in the browser.
6. **Camera Permission Hygiene:** Never request webcam permission on page load. Request it only after an explicit click on the camera toggle inside *Jaw Live*, and immediately release all `MediaStream` tracks when switching tabs or disabling camera mode.

### C. UI / UX Craftsmanship
7. **No Generic SaaS Dashboards:** Never add sidebars full of clutter, fake user avatars, neon cyberpunk glows, gradients on cards, or unnecessary modal popups. Keep the workspace spacious, clinical, and museum-grade.
8. **Direct Manipulation + Precision Sliders:** Every primary parameter must feel alive at 60fps. Support dragging directly on the anatomical canvas (force vector tip in *Bracket Live*, chin/incisor handle in *Jaw Live*, mandibular protrusion handle in *Occlusion Live*) synchronized bi-directionally with precision sliders.
9. **Tabular Numbers Only for Live Data:** Always apply `font-variant-numeric: tabular-nums` to live readouts so numbers never jitter horizontally while dragging sliders.
10. **Bilingual Ready (`en` / `fr`) + Student/Patient Terminology Toggle:** Keep all UI copy, clinical pearls, and anatomical labels in typed translation dictionaries (`src/i18n/`) with both **Academic (Latin/Clinical)** and **Patient (Plain Language)** label sets.

---

## 5. Repository Structure

```text
dental-biomechanics-live/
├── AGENTS.md
├── docs/
│   ├── PRD_AND_VALUE_STRATEGY.md
│   ├── DENTAL_BIOMECHANICS_ENGINE_SPEC.md
│   ├── UI_UX_DESIGN_SYSTEM.md
│   ├── ARCHITECTURE_AND_TECH_SPEC.md
│   └── ANTIGRAVITY_VIBE_CODING_PLAYBOOK.md
├── public/
├── src/
│   ├── engine/               # Pure TS physics & biomechanics solvers + Vitest specs
│   │   ├── bracketSolver.ts
│   │   ├── bracketSolver.test.ts
│   │   ├── jawKinematics.ts
│   │   ├── jawKinematics.test.ts
│   │   ├── occlusionSolver.ts
│   │   └── occlusionSolver.test.ts
│   ├── anatomy/              # Parametric SVG geometry builders & landmarks
│   │   ├── toothGeometry.ts
│   │   ├── tmjGeometry.ts
│   │   └── articulatorGeometry.ts
│   ├── vision/               # Lazy-loaded on-device MediaPipe Face Landmarker wrapper
│   │   └── jawTracker.ts
│   ├── store/                # Zustand state, clinical presets & URL state sync
│   │   ├── useSimStore.ts
│   │   └── presets.ts
│   ├── i18n/                 # EN/FR copy + Academic vs. Patient anatomical labels
│   │   ├── index.ts
│   │   ├── en.ts
│   │   └── fr.ts
│   ├── components/
│   │   ├── shell/            # Header, ModuleTabs, DisclaimerFooter, FullscreenToggle
│   │   ├── controls/         # PrecisionSlider, StateSwitch, ScenarioBar, ReadoutTile
│   │   ├── pedagogy/         # ClinicalPearlDrawer, ChallengeBanner
│   │   └── modules/
│   │       ├── bracket/      # BracketStage, ToothSVG, ForceVectorHandle, BracketPanel
│   │       ├── jaw/          # JawStage, TmjSVG, PosseltInset, CameraControl, JawPanel
│   │       └── occlusion/    # OcclusionStage, ArticulatorSVG, OcclusionPanel
│   ├── styles/
│   │   └── tokens.css        # Design tokens from UI_UX_DESIGN_SYSTEM.md
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 6. Verification Checklist Before Marking Any Task Done

Before completing any prompt or milestone, the agent must verify:
- [ ] `npm run typecheck` (`tsc --noEmit`) passes with zero errors.
- [ ] `npm run test` (`vitest run`) passes all biomechanical unit tests.
- [ ] `npm run build` succeeds with zero warnings or bundle bloat (MediaPipe remains a separate async chunk).
- [ ] Visual browser check at desktop (`1440×900`) and mobile (`390×844`): zero overlapping anatomical leader lines, zero clipped readouts, smooth 60fps pointer dragging, and readable WCAG contrast on both light shell and dark anatomical stage.
- [ ] All slider extremes (min/max) and state switches produce anatomically plausible, non-NaN, non-overlapping visuals.
