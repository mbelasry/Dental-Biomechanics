# V3 Jury Critique, Product Ideas & Clinical Roadmap — Dental Biomechanics Live

> **Date:** 2026-12-17  
> **Context:** Multidisciplinary review of v2 (`7845c38`, live on `https://dental-biomechanics-live.vercel.app`) conducted from four clinical and product perspectives: Orthodontist/Clinician, Prosthodontist/Lab Technician, Dental Student/Faculty, and MedTech/EdTech Founder.

---

## 1. Jury Critique Summary (Baseline v2 Audit)

### 1.1 Orthodontist & Chairside Clinician
- **Strengths:** Academic vs. Patient toggle, apical $C_{res}$ migration under alveolar bone loss, colorblind-safe PDL stress profile, and on-device webcam tracking in *Jaw Live* for explaining DDwR clicks and closed lock.
- **Gaps:**
  - *Bracket Live* models a single isolated tooth without real-world anchorage mechanics (TAD / miniscrew line-of-action, aligner attachment vs. conventional bracket).
  - Patient Mode still exposes advanced numeric sliders (e.g., counter-moment $M_c$ in $\text{cN}\cdot\text{mm}$) that can overwhelm patients during chairside explanations.

### 1.2 Prosthodontist & Occlusion Specialist
- **Strengths:** Interactive Hanau's Quint articulator, live Christensen's phenomenon wedge, posterior fulcrum interference detection, and Radiograph (X-Ray) rendering mode.
- **Gaps:**
  - *Occlusion Live* currently covers protrusive excursion in the sagittal plane only — **lateral excursion (laterotrusion / mediotrusion)** in the frontal plane is essential for teaching Canine Guidance vs. Group Function vs. non-working (balancing) interferences.
  - *Atlas Live* covers all 32 permanent teeth (`FDI` / `Universal` / `Palmer`) well, but lacks **primary / deciduous dentition** (20 teeth: FDI `51–85`, Universal `A–T`, Palmer `A–E`) and an **occlusal/cusp morphology view** (cusp count, marginal ridges, fossae).

### 1.3 Dental Student (Years 3–6) & University Lecturer
- **Strengths:** Zero-friction browser access, shareable scenario URLs, 2× PNG snapshot export, 9 live challenges, and instant tooth search in *Atlas Live*.
- **Gaps:**
  - 9 challenges are completed quickly — sustained exam preparation (Internat / INBDE / clinical OSCEs) requires a deeper **Clinical Exam / Flash-Case Mode** (20–30 curated clinical vignettes with scoring and explanations).
  - No **A/B Reference Comparison ("Pin Ghost")** to compare healthy vs. compromised states side-by-side or overlaid live during lectures.
  - No **Live Substituted Equation Drawer** showing the exact formula ($M/F$, $M_{net}$, $C_{res}$, Thielemann's Quint) populated with the current slider numbers.

### 1.4 MedTech / EdTech Founder
- **Strengths:** Authentic Swiss-medical editorial craft (`#FAF9F6` shell + `#07080A` obsidian stage), zero backend cost, zero GDPR/HIPAA server risk (100% client-side, on-device MediaPipe).
- **Gaps:**
  - Needs a built-in **chairside & lecture distribution loop**: a **Patient QR Code Share** modal that lets a clinician configure a patient's exact case (e.g., TMJ click or 50% bone loss) and generate a local, on-device SVG QR code opening directly into a clean locked Patient View on the patient's smartphone.

---

## 2. Prioritized Feature Backlog (P1 → P3)

| ID | Priority | Feature | Primary Users | Complexity |
| :--- | :---: | :--- | :--- | :---: |
| **F1** | P1 | **True Chairside Patient Mode** (simplified UI hiding advanced couples/muscles when `Patient` mode is active, surfacing 1-click visual state cards + reassuring 2-sentence takeaway) | Clinicians & Patients | Low |
| **F2** | P1 | **Live A/B Reference Overlay ("Pin Reference")** (freeze current biomechanical state as a translucent ghost + delta readouts comparing Reference vs. Live in Bracket, Jaw, and Occlusion) | Lecturers & Students | Low–Med |
| **F3** | P1 | **Live Equation Inspector Drawer** (collapsible monospace formula readout showing live substituted physics values for $C_{res}$, $M/F$, TMJ hinge/slide, and Hanau's Quint) | Students & Faculty | Low |
| **F4** | P1 | **On-Device Chairside QR Code Share** (generate crisp client-side SVG QR code for the current scenario URL, with toggle `"Open in Patient Mode"`, printable/scannable directly from iPad/desktop — zero external APIs) | Clinicians & Lecturers | Low |
| **F5** | P2 | **Primary (Deciduous) Dentition + Occlusal Cusp View in Atlas Live** (switch Permanent 32 teeth ↔ Primary 20 teeth: FDI `51–85`, Universal `A–T`, Palmer `A–E` + occlusal surface diagram with cusps/fossae) | Students (Pedodontics) & Prosthodontists | Med |
| **F6** | P2 | **Bracket Live — Appliance Mode: Conventional Bracket vs. TAD Miniscrew vs. Clear Aligner** (pure physics extensions: draggable TAD anchor point altering force line-of-action relative to $C_{res}$, and aligner attachment couple efficiency factor) | Orthodontists & Residents | Med–High |
| **F7** | P2 | **Occlusion Live — Frontal Plane & Lateral Excursion (Laterotrusion)** (toggle Sagittal Protrusive ↔ Frontal Lateral Sweep showing working-side Canine Guidance / Group Function vs. non-working/balancing interference) | Prosthodontists & Students | Med–High |
| **F8** | P3 | **Clinical Exam / Flash-Case Bank (24 Cases: Internat / INBDE style)** (structured clinical vignettes across all 4 modules, optional timer, instant solver-verified pass/fail, streak/score tracker stored locally in `localStorage`) | Dental Students | Med |

---

## 3. Non-Negotiable Architecture Rules (Inherited from `AGENTS.md`)
1. **100% Client-Side & Privacy-First:** Even QR code generation (`F4`) MUST be pure client-side SVG (no external QR image APIs).
2. **Pure Math in `src/engine/`:** All TAD/Aligner physics (`F6`), Frontal Lateral Occlusion kinematics (`F7`), Primary Dentition nomenclature (`F5`), and Exam Case evaluators (`F8`) MUST live in pure TypeScript modules with comprehensive Vitest suites.
3. **Swiss-Medical Editorial Craft:** Every new UI element obeys `docs/UI_UX_DESIGN_SYSTEM.md` (`#FAF9F6`, `#07080A`, `1px` hairlines, `Source Serif 4` / `Inter` / `JetBrains Mono`, `tabular-nums`, bilingual `FR` default + `EN`, `Academic` / `Patient` terminology).
4. **Bundle Discipline:** Keep `@mediapipe/tasks-vision` strictly lazy-loaded and avoid heavy dependencies.
