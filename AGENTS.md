# AGENTS.md — DentaMotion

> **Role of this file:** Place this file at the repository root. Google Antigravity (and any AI coding agent) must read and obey these rules on every task before writing or modifying code.

---

## 1. Project Identity & North Star

**DentaMotion** (*3D Dental Science & Simulation* — *See Anatomy. Understand Motion.*) is a browser-based interactive 3D & 2D dental science and biomechanical teaching platform for dental students, orthodontic and prosthodontic residents, university faculty, researchers, and clinicians performing chairside patient education.

It unifies four specialized modules inside one coherent web application (keeping internal `ModuleId` keys `'atlas' | 'bracket' | 'jaw' | 'occlusion'` unchanged for URL and state backward-compatibility):
1. **DentaAtlas** (`ModuleId: 'atlas'`) — Interactive 52-tooth (32 permanent + 20 primary) dental anatomy and morphology explorer with live FDI (ISO 3950), Universal (ADA), and Palmer nomenclature conversion, root/canal morphology, occlusal landmarks, and 3D cross-sections.
2. **OrthoMotion** (`ModuleId: 'bracket'`) — Orthodontic force systems, Center of Resistance ($C_{res}$), Center of Rotation ($C_{rot}$), $M/F$ ratio, alveolar bone loss mechanics, TAD/aligner attachments, and periodontal ligament (PDL) stress visualization.
3. **JawMotion** (`ModuleId: 'jaw'`) — Temporomandibular joint (TMJ) two-phase kinematics (hinge rotation + condylar translation), articular disc states (Healthy, Disc Displacement with Reduction, Closed Lock), Posselt's Envelope of Motion, and optional on-device webcam tracking.
4. **OccluSim** (`ModuleId: 'occlusion'`) — Hanau's Quint prosthodontic articulator simulation, protrusive/excursive sweep, Christensen's phenomenon, occlusal schemes (Canine-Guided, Group Function, Bilateral Balanced), and interference detection.

**Central Brand, Visual & Motion Reference:** `docs/reference/DentaMotion_Brand_Platform_Vision_and_UI_Motion_Guidelines.md`
- **Visual Direction — Luxury Scientific Editorial:** Warm Porcelain (`#F3F0E8`) and Porcelain Pure (`#FAF8F4`) light editorial shell with Deep Graphite (`#202A35`), Soft Limestone (`#D8CFC0`) hairline dividers, `2px–4px` architectural radii, and restrained Champagne Bronze (`#B58B59`) / Bronze Ink (`#7C5A32`) accents.
- **Pitch-Dark Anatomical Simulation Viewport:** `#07080A` Specimen obsidian canvas (`#030508` Radiograph, `#060A12` Blueprint) with razor-sharp vector anatomy, hairline leader lines, translucent anatomical shading, scientific amber/coral/cyan vector accents, and tabular monospace numeric readouts.
- **Zero-Friction, Instant-Load Web App:** No login wall, no backend, no database, no server-side data processing.

---

## 2. Mandatory Reference Documents

Before implementing any feature, consult the corresponding specification file:

| File | Purpose |
| :--- | :--- |
| `docs/reference/DentaMotion_Brand_Platform_Vision_and_UI_Motion_Guidelines.md` | **Central source of truth** for DentaMotion brand identity, Luxury Scientific Editorial visual system, palette, typography, motion rules, and scientific claim policy |
| `PRD_AND_VALUE_STRATEGY.md` | Product scope, user personas, clinical presets, Student/Patient mode, Challenge mode, and phased roadmap |
| `DENTAL_BIOMECHANICS_ENGINE_SPEC.md` | Authoritative dental physics formulas, coordinate systems, physiological bounds, and clinical state rules |
| `UI_UX_DESIGN_SYSTEM.md` | Stage anatomy styling, scientific data colors, slider/readout components, and responsive workspace layout |
| `ARCHITECTURE_AND_TECH_SPEC.md` | Tech stack, folder tree, TypeScript interfaces, SVG/3D rendering pattern, MediaPipe webcam isolation, and unit test matrix |
| `ANTIGRAVITY_VIBE_CODING_PLAYBOOK.md` | Ordered build prompts and acceptance checks for each milestone |

---

## 3. Tech Stack (Locked)

Do not swap libraries or introduce unrequested frameworks.

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript (strict mode enabled) |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS v4 + CSS custom properties in `src/styles/tokens.css` & `src/styles/index.css` |
| State Management | Zustand (with URL query-parameter sync for shareable clinical scenarios) |
| 2D & 3D Graphics | Precision parametric SVG for 2D anatomy, vectors, and draggable handles + lazy-loaded Three.js / React Three Fiber / Drei for 3D anatomical specimens |
| Optional Webcam Tracking | `@mediapipe/tasks-vision` (Face Landmarker), **strictly lazy-loaded** only when the user enables camera mode in *JawMotion* |
| Icons | `lucide-react` (thin `1.5px` stroke weight only) |
| Unit Testing | Vitest (mandatory for all biomechanical solvers in `src/engine/`) |
| Fonts | `Cormorant Garamond` (editorial display), `Manrope` (UI headlines & navigation), `Inter` (body & UI copy), `IBM Plex Mono` (technical labels & live numeric telemetry with `tabular-nums`) |

---

## 4. Non-Negotiable Engineering & Clinical Rules

### A. Clinical & Biomechanical Integrity
1. **Pure Math Decoupled from UI:** All biomechanical calculations MUST live in pure TypeScript modules inside `src/engine/` with zero React or DOM imports.
2. **Never Fake Physics:** Every movement type, $C_{res}$ shift, $C_{rot}$ coordinate, PDL stress gradient, disc click threshold, and Christensen's clearance value MUST come from the formulas defined in `DENTAL_BIOMECHANICS_ENGINE_SPEC.md`. Do not invent unverified clinical claims, calibrated measurements, or diagnostic statements.
3. **Educational Disclaimer Required:** Every view must display a subtle, clear educational notice (*"Interactive teaching model for biomechanical intuition — not a clinical diagnostic or measuring device."*).
4. **Anatomical Coordinate Discipline:** Remember that SVG Y increases downward while anatomical coronal-to-apical or superior-to-inferior axes have explicit sign conventions. Define a single coordinate-transform helper per module and test boundary cases in Vitest.

### B. Privacy & Zero-Friction Execution
5. **100% Client-Side:** Never send user data, webcam frames, or analytics to external servers. MediaPipe models must run strictly on-device in the browser.
6. **Camera Permission Hygiene:** Never request webcam permission on page load. Request it only after an explicit click on the camera toggle inside *JawMotion*, and immediately release all `MediaStream` tracks when switching tabs or disabling camera mode.

### C. UI / UX Craftsmanship & Motion Restraint
7. **No Generic SaaS Dashboards:** Never add sidebars full of clutter, fake user avatars, neon cyberpunk glows, gradients on cards, or unnecessary modal popups. Follow DentaMotion's Luxury Scientific Editorial restraint (`2px–4px` architectural radii, hairline borders, spacious layout).
8. **Direct Manipulation + Precision Sliders:** Every primary parameter must feel alive at 60fps. Support dragging directly on the anatomical canvas (force vector tip in *OrthoMotion*, chin/incisor handle in *JawMotion*, mandibular protrusion handle in *OccluSim*) synchronized bi-directionally with precision sliders.
9. **Tabular Numbers Only for Live Data:** Always apply `font-variant-numeric: tabular-nums` to live readouts so numbers never jitter horizontally while dragging sliders.
10. **Bilingual Ready (`fr` default / `en`) + Academic/Patient Terminology Toggle:** Keep all UI copy, clinical pearls, and anatomical labels in typed translation dictionaries (`src/i18n/`) with both **Academic (Latin/Clinical)** and **Patient (Plain Language)** label sets.
11. **Immutable Internal IDs & Storage Keys:** Never rename `ModuleId` (`'bracket' | 'jaw' | 'occlusion' | 'atlas'`), URL query parameters (`?m=...`, `t=`, `l=`, etc.), or `localStorage` keys (`dental.biomech.exam.v1`, `dental.biomech.prefs.v1`, `dental.biomech.hintDismissed`).

---

## 5. Repository Structure

```text
DentalSoul/
├── AGENTS.md
├── docs/
│   └── reference/
│       └── DentaMotion_Brand_Platform_Vision_and_UI_Motion_Guidelines.md
├── public/
│   ├── images/landing/       # 7 curated local landing imagery assets
│   ├── licenses/ASSET_CREDITS.md
│   └── models/               # CC BY / CC BY-SA 3D GLB assets + Draco decoder
├── src/
│   ├── engine/               # Pure TS physics & biomechanics solvers + Vitest specs
│   │   ├── bracketSolver.ts
│   │   ├── bracketSolver.test.ts
│   │   ├── jawKinematics.ts
│   │   ├── jawKinematics.test.ts
│   │   ├── occlusionSolver.ts
│   │   └── occlusionSolver.test.ts
│   ├── anatomy/              # Parametric SVG geometry builders & dental nomenclature
│   ├── vision/               # Lazy-loaded on-device MediaPipe Face Landmarker wrapper
│   │   └── jawTracker.ts
│   ├── store/                # Zustand state, clinical presets & URL state sync
│   │   ├── useSimStore.ts
│   │   └── presets.ts
│   ├── i18n/                 # FR/EN copy + Academic vs. Patient anatomical labels
│   │   ├── index.ts
│   │   ├── en.ts
│   │   ├── fr.ts
│   │   ├── atlas.en.ts
│   │   └── atlas.fr.ts
│   ├── components/
│   │   ├── home/             # DentaMotion editorial homepage + interactive HeroSpecimenStage
│   │   ├── shell/            # Header, ModuleTabs, DisclaimerFooter, FullscreenToggle, Modals
│   │   ├── controls/         # PrecisionSlider, StateSwitch, ScenarioBar, ReadoutTile
│   │   ├── pedagogy/         # ClinicalPearlDrawer, ChallengeBanner
│   │   └── modules/
│   │       ├── atlas/        # DentaAtlas stage, odontogram, 3D viewer, inspector
│   │       ├── bracket/      # OrthoMotion stage, ToothSVG, ForceVectorHandle, BracketPanel
│   │       ├── jaw/          # JawMotion stage, TmjSVG, PosseltInset, CameraControl, JawPanel
│   │       └── occlusion/    # OccluSim stage, ArticulatorSVG, OcclusionPanel
│   ├── styles/
│   │   ├── tokens.css        # DentaMotion brand + scientific dark-stage design tokens
│   │   └── index.css         # Tailwind v4 @theme mappings & stage rendering utilities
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
- [ ] `npm run build` succeeds with zero warnings or bundle bloat (`three-vendor` and `vision_bundle` remain separate lazy async chunks).
- [ ] Visual browser check at desktop (`1440×900`) and mobile (`390×844`): zero overlapping anatomical leader lines, zero clipped readouts, smooth 60fps pointer dragging, and readable WCAG contrast on both light shell and dark anatomical stage.
- [ ] All slider extremes (min/max) and state switches produce anatomically plausible, non-NaN, non-overlapping visuals, and `prefers-reduced-motion: reduce` is respected.
