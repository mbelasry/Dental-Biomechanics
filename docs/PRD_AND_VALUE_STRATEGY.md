# PRD & Value Strategy — Dental Biomechanics Live

## 1. Product Vision

**Dental Biomechanics Live** transforms three of the hardest, most abstract topics in dental education—orthodontic tooth movement, temporomandibular joint (TMJ) kinematics, and prosthodontic occlusion—into tactile, real-time 2D interactive teaching models in the browser.

Inspired by Swiss-medical interactive learning tools (*Leg Live*, *Index Finger Live*, *Cell Atlas*), the platform replaces static textbook cross-sections with direct manipulation, instant biomechanical telemetry, and clinical state switching—running 100% locally in any modern browser with zero installation and zero sign-up friction.

### Core Product Principles
- **Pedagogical Clarity Over 3D Gimmicks:** Clean 2D sagittal cross-sections let learners immediately see internal vectors ($C_{res}$, $C_{rot}$, PDL compression/tension, articular disc position, Christensen's wedge) that 3D meshes often obscure.
- **Explicit Educational Framing:** Clearly communicated as an interactive teaching model for building clinical intuition—never a diagnostic, cephalometric, or clinical measuring device.
- **Zero-Friction Access:** Instant browser launch, responsive on laptops, tablets, lecture projectors, and mobile phones, with zero server-side processing or account walls.
- **Natural Input per Module:** Direct pointer drag + precision sliders for orthodontic vectors and articulator sweeps; sliders + optional strictly on-device webcam tracking for *Jaw Live*.

---

## 2. Target Audience & Core Jobs-to-be-Done

| Persona | Primary Context | Core Problem Solved | Highest-Value Module |
| :--- | :--- | :--- | :--- |
| **Dental Student (Years 3–6)** | Studying for ortho, prostho, and occlusion exams | Memorizing $M/F$ ratios, Posselt's envelope, and Hanau's Quint without intuitive spatial understanding | Bracket Live & Occlusion Live |
| **Ortho / Prostho Resident** | Case planning & seminar prep | Visualizing how alveolar bone loss shifts $C_{res}$ apically or how power-arm height alters root torque | Bracket Live |
| **University Professor / Lecturer** | Live classroom projection & slide embeds | Static PowerPoint arrows fail to demonstrate dynamic cause-and-effect during lectures | All 3 Modules (Fullscreen + Shareable URLs) |
| **Practicing Clinician** | Chairside patient education (iPad / desktop) | Explaining TMJ clicking ("disc recapture"), closed lock, or orthodontic anchorage to patients in plain language | Jaw Live (Patient Mode + Webcam) |

---

## 3. High-Value Differentiators (How We Add Real Value)

Beyond basic sliders and animations, five focused features turn this from a neat demo into an indispensable teaching platform:

### 1. One-Click Clinical Case Presets ("Load Scenario")
Students rarely know which slider combination illustrates a textbook clinical problem. Each module ships with 3–4 curated presets at the top of the stage:
- **Bracket Live:** *Uncontrolled Tipping (Simple Spring)*, *Bodily Translation (Healthy Bone)*, *Perio-Compromised Bone Loss (50%)*, *Power-Arm Root Torque*.
- **Jaw Live:** *Healthy Opening Cycle*, *Anterior Disc Displacement with Reduction (Click)*, *Acute Closed Lock*, *Pure Hinge Phase (0–20 mm)*.
- **Occlusion Live:** *Canine-Guided Disclusion*, *Group Function Working Contact*, *Complete Denture Bilateral Balance*, *Protrusive Posterior Interference*.

### 2. Live "Professor's Clinical Pearl" Panel
A concise, context-sensitive teaching card below the readouts that dynamically explains *what is happening biologically and mechanically right now*.
- Example (Bracket Live): *"At 50% alveolar bone height, $C_{res}$ has shifted apically by 2.5 mm. The same 100 cN bracket force now generates a 34% larger tipping moment—raising the $M/F$ ratio required for bodily translation."*
- Example (Jaw Live): *"Interincisal opening crossed 21 mm: the condyle has slipped past the posterior band of the displaced disc (audible/visual recapture click) and now translates smoothly along the articular eminence."*

### 3. Academic Mode vs. Patient Mode Toggle
A single header switch transforms the entire canvas for its audience:
- **Academic Mode (Default):** Full clinical and Latin terminology (*Center of Resistance $C_{res}$*, *Discus articularis*, *Eminentia articularis*, *Christensen's Phenomenon*, $M/F$ ratio in $\text{mm}$).
- **Patient Mode:** Plain, reassuring everyday labels ("Tooth pivot point", "Jaw cushion disc", "Joint socket slope", "Back teeth separation") and simplified visual clutter—ideal for chairside iPad explanations.

### 4. "Test Your Intuition" Micro-Challenges (Optional Toggle)
A lightweight, zero-account exam-prep mode offering 3–4 hands-on biomechanical goals per module:
- *Bracket Live:* "Adjust the power-arm height or counter-moment to achieve **Bodily Translation** when alveolar bone is reduced to **60%**."
- *Jaw Live:* "Open the mandible to the exact boundary where **pure hinge rotation** transitions into **condylar translation**."
- *Occlusion Live:* "In **Bilateral Balanced Occlusion** with a $40^\circ$ condylar guidance, balance the occlusal plane and cusp inclination to eliminate posterior interference."
Gives instant visual pass/fail feedback with a 1-sentence biomechanical explanation.

### 5. Shareable Scenario URLs + Clean Lecture Export
- Every slider and state switch syncs silently to the URL query string (e.g., `?m=bracket&f=100&ang=0&arm=6&bone=60&state=perio`). Professors can paste exact clinical states into lecture slides or syllabi.
- One-click **Export Snapshot (PNG)** saves a clean, high-resolution dark-stage diagram with current telemetry and teaching watermark for study notes or presentations.

---

## 4. Functional Requirements by Module

### Module 1: Bracket Live (Orthodontic Force & Tooth Movement)
- **Role:** Primary retention and repeat-use module.
- **Interactive Stage:** Sagittal cross-section of a maxillary central incisor in alveolar bone with periodontal ligament (PDL) space, labial orthodontic bracket, adjustable power-arm hook, draggable force vector arrow, live $C_{res}$ marker, live $C_{rot}$ crosshair/infinity indicator, and color-coded PDL compression/tension stress map.
- **Controls:**
  - Force magnitude $F$: $25\text{–}200\text{ cN}$ (default $100\text{ cN}$)
  - Force vector angle $\theta$: $-45^\circ$ (intrusive) to $+45^\circ$ (extrusive) (default $0^\circ$)
  - Power-arm / hook height $d_{arm}$: $0\text{–}10\text{ mm}$ apical to bracket slot (default $0\text{ mm}$)
  - Applied counter-moment $M_c$: $0\text{–}1500\text{ cN}\cdot\text{mm}$ (optional advanced toggle or linked couple control)
  - Alveolar bone height: $100\%$ healthy down to $40\%$ support (default $100\%$)
  - State Switch: **Healthy Periodontium** vs. **Periodontally Compromised** (automatically shifts bone level to $55\%$ and highlights apical $C_{res}$ migration + reduced PDL area warning)
- **Live Readouts:**
  - Effective $M/F$ ratio ($\text{mm}$)
  - Net moment at $C_{res}$ ($\text{cN}\cdot\text{mm}$)
  - Predicted movement classification badge (*Uncontrolled Tipping*, *Controlled Tipping*, *Bodily Translation*, *Root Torque*)
  - $C_{rot}$ location description + apical shift of $C_{res}$ ($\text{mm}$)
  - Peak PDL compressive stress indicator (Optimal / Caution / Hyalinization Risk)

### Module 2: Jaw Live (TMJ & Mandibular Kinematics)
- **Role:** Viral showcase & chairside patient education module.
- **Interactive Stage:** Sagittal cross-section of the temporal bone (glenoid fossa + articular eminence), mandibular condyle, biconcave articular disc with retrodiscal bilaminar zone, mandibular ramus/body, maxillary/mandibular incisors, muscle force lines (Masseter, Temporalis, Lateral Pterygoid), and an inset **Posselt's Envelope of Motion** with live glowing incisal trace.
- **Controls:**
  - Master Mandibular Opening / Condylar Rotation ($\alpha$: $0^\circ\text{–}35^\circ$)
  - Condylar Anterior Translation ($T_x$: $0\text{–}15\text{ mm}$, auto-coupled in physiological mode or unlocked for independent exploration)
  - Protrusion / Retrusion Offset ($-1\text{ mm}$ CR to $+8\text{ mm}$ max protrusion)
  - Muscle Activation Balance sliders (Masseter, Temporalis, Lateral Pterygoid activation $\%$ — shows dynamic vector thickness and moment arms)
  - State Switch: **Healthy Disc** | **Disc Displacement w/ Reduction (DDwR)** | **Closed Lock (DDwoR)**
  - Optional **Live Camera Control** toggle (on-device MediaPipe Face Landmarker with calibration button, live privacy badge *"100% on-device — no video leaves your browser"*, and smoothing).
- **Live Readouts:**
  - Interincisal Opening ($\text{mm}$)
  - Rotation vs. Translation Split ($\%$ Hinge / $\%$ Slide)
  - Condylar Path Position & Disc Status Badge (including animated "CLICK / RECAPTURE" pulse in DDwR)
  - Active Phase of Posselt's Envelope

### Module 3: Occlusion Live (Hanau's Quint & Prosthodontic Articulator)
- **Role:** Prosthodontics & occlusion exam mastery module.
- **Interactive Stage:** Sagittal semi-adjustable articulator cross-section showing the condylar guidance slot (angle $CG$), maxillary & mandibular anterior teeth (incisal guidance angle $IG$), Curve of Spee compensating arc ($CS$), occlusal plane inclination ($OP$), and posterior molar cusps ($CH$), with an interactive **Protrusive / Excursive Sweep** scrubber and play/pause animation.
- **Controls:**
  - Protrusive Excursion Scrub ($0\%\text{–}100\%$, $0\text{–}6\text{ mm}$) + Play/Pause loop button
  - Condylar Guidance Angle ($CG$: $20^\circ\text{–}50^\circ$, default $30^\circ$)
  - Incisal Guidance Angle ($IG$: $0^\circ\text{–}45^\circ$, default $20^\circ$)
  - Curve of Spee Depth ($CS$: $0\text{–}4\text{ mm}$, default $1.5\text{ mm}$)
  - Posterior Cusp Inclination ($CH$: $0^\circ\text{–}33^\circ$, default $20^\circ$)
  - Occlusal Plane Inclination ($OP$: $-5^\circ\text{ to }+15^\circ$, default $8^\circ$)
  - State Switch: **Canine-Guided Occlusion** | **Group Function** | **Bilateral Balanced Occlusion**
- **Live Readouts:**
  - Posterior Disclusion Clearance / **Christensen's Phenomenon** ($\text{mm}$)
  - Hanau's Quint Balance Status (*Balanced* / *Posterior Disclusion* / *Interference Risk*)
  - Balancing-Side / Protrusive Interference Warning Badge
  - Live Condyle-to-Tooth Arc Alignment indicator

---

## 5. Phased Execution Roadmap

| Phase | Milestone | Deliverable | Exit Criteria |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Foundation & Swiss-Medical Shell | Vite + React + Tailwind v4 setup, design tokens, header tabs, Academic/Patient toggle, EN/FR i18n, disclaimer footer | Clean responsive shell matching `UI_UX_DESIGN_SYSTEM.md` |
| **Phase 1** | **Bracket Live (MVP)** | `bracketSolver.ts` + Vitest tests, interactive tooth/bone/PDL SVG, draggable force vector, presets, Clinical Pearl | All 4 movement types & bone-loss $C_{res}$ shift verified mathematically and visually |
| **Phase 2** | **Jaw Live + Optional Webcam** | `jawKinematics.ts` + Vitest tests, TMJ sagittal SVG, 3 disc states + click pulse, Posselt inset, lazy-loaded MediaPipe tracker | Smooth 60fps opening cycle, accurate closed-lock cap, clean camera release on tab switch |
| **Phase 3** | **Occlusion Live** | `occlusionSolver.ts` + Vitest tests, Hanau's Quint articulator SVG, protrusive sweep animation, Christensen's wedge & interference alert | Balanced vs. discluded vs. interference states react accurately to all 5 Quint parameters |
| **Phase 4** | Value-Add & Launch Polish | "Test Your Intuition" Challenge mode, URL state sync, PNG snapshot export, mobile drawer polish, keyboard accessibility | Zero TypeScript errors, 100% test pass, verified on desktop & mobile viewports |
