# UI / UX Design System — Dental Biomechanics Live

> **Visual Reference:** Modeled on Swiss-medical editorial web apps (*Leg Live*, *Index Finger Live*, *Cell Atlas* by med.nexframe). The signature aesthetic pairs a calm, museum-grade **light editorial shell** with a high-contrast **pitch-dark anatomical canvas** where luminous bone, tissue, vectors, and hairline leader labels take center stage.

---

## 1. Visual Philosophy & Anti-Patterns

### Core Design Pillars
1. **Dual-Surface Drama:** Outer chrome is quiet warm gallery white (`#FAF9F6`), letting the deep obsidian simulation canvas (`#07080A`) command 100% of visual focus.
2. **Swiss-Medical Typography:** Pair an authoritative editorial serif (`Source Serif 4`) for module titles with crisp geometric sans (`Inter`) for controls and monospace tabular numerals (`JetBrains Mono`) for every live physical measurement.
3. **Hairline Precision:** Use `1px` structural borders, `0.75px` anatomical leader lines with `2.5px` terminal dots, and thin `3px` precision slider tracks (inspired directly by *Zeigfinger live*'s amber progress bars).
4. **Zero Cognitive Noise:** Never surround the canvas with marketing banners, heavy shadows, neon cyberpunk glows, or nested scrollbars. Every pixel either teaches anatomy or controls a physical parameter.

### Explicit Anti-Patterns (Never Build These)
- No dark-mode-only purple/blue SaaS gradients or glassmorphic blur cards.
- No cartoon teeth or flat clip-art colors—use subtle translucent anatomical fills (ivory dentin/enamel, trabecular bone texture/gradient, soft translucent PDL & disc layers).
- No jittery numeric readouts (always lock `font-variant-numeric: tabular-nums`).
- No unlabeled sliders—every control shows its symbol, clinical name, live value with unit, and a subtle double-click/button reset to default.

---

## 2. Design Tokens (`src/styles/tokens.css`)

```css
:root {
  /* === Editorial Light Shell (Gallery Surface) === */
  --bg-page: #FAF9F6;
  --bg-surface: #FFFFFF;
  --bg-subtle: #F2F0EB;
  --border-hairline: #E5E2DC;
  --border-strong: #CFCBC2;

  --ink-primary: #111318;
  --ink-secondary: #5A606A;
  --ink-muted: #8A9099;

  /* === Anatomical Dark Stage (Specimen Viewport) === */
  --stage-bg: #07080A;
  --stage-grid: rgba(255, 255, 255, 0.045);
  --stage-surface: #111318;
  --stage-border: #23262E;
  --stage-ink: #F5F5F7;
  --stage-ink-muted: #9BA1AE;
  --stage-leader: rgba(245, 245, 247, 0.55);

  /* === Anatomical Tissue Palette (Inside Dark Stage) === */
  --anat-enamel: #F3EFE6;
  --anat-dentin: #DFD5C3;
  --anat-pulp: #C96A63;
  --anat-bone-cortical: #BEB5A4;
  --anat-bone-trabecular: #6E685E;
  --anat-disc-healthy: #7DD3FC;
  --anat-disc-displaced: #F59E0B;
  --anat-disc-locked: #EF4444;
  --anat-muscle: #C84B43;

  /* === Biomechanical Semantic Accents === */
  --accent-primary: #D97706;       /* Warm clinical amber (active sliders, force vector) */
  --accent-amber-bright: #F59E0B;  /* Stage active highlights & Posselt cursor */
  --stress-compression: #E85D4A;   /* PDL compression / interference warning */
  --stress-tension: #38BDF8;       /* PDL tension / clearance */
  --status-optimal: #10B981;       /* Balanced / physiological optimal */
  --status-caution: #F59E0B;       /* Heavy force / DDwR click / caution */
  --status-danger: #EF4444;        /* Hyalinization risk / closed lock / interference */

  /* === Typography === */
  --font-display: 'Source Serif 4', Georgia, serif;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* === Radii & Spacing === */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-pill: 9999px;
}
```

---

## 3. Unified Layout Architecture

All three modules share one consistent, calm spatial grid so users never relearn navigation.

### Desktop (`>= 1024px`) — Split Specimen Workspace
- **Top Header Bar (`56px` height, sticky, `#FAF9F6` with bottom `1px solid #E5E2DC`):**
  - **Left:** Minimal Swiss brand mark (`dental.biomech` with subtle geometric tooth/axis icon).
  - **Center:** 3-Tab Module Switcher (`Bracket Live` | `Jaw Live` | `Occlusion Live`) with crisp bottom underline indicator (`2px solid #111318`).
  - **Right:** Compact utility controls:
    - Terminology toggle pill: `Academic` / `Patient`
    - Language switcher: `EN` / `FR`
    - Challenge Mode button (`Quiz` / `Test Intuition`)
    - Export PNG icon button + Fullscreen stage toggle
- **Main Workspace (`calc(100vh - 56px - 36px)`, max-width `1600px`, centered, `16px` padding, `16px` gap):**
  - **Left / Center Column (~66% width):** **Dark Anatomical Stage** (`#07080A`, `rounded-[12px]`, subtle `1px solid #23262E`).
    - *Top-left overlay inside stage:* Module title in `Source Serif 4` (`22px`, white) + active state badge.
    - *Top-right overlay inside stage:* One-click **Clinical Preset Pills** (e.g., `Healthy`, `Bone Loss 50%`, `Bodily`, `Root Torque`) + subtle `Reset` icon.
    - *Center:* Full-bleed responsive SVG anatomical cross-section with direct pointer manipulation handles and clean leader lines.
    - *Bottom-left overlay inside stage:* Calibrated `10 mm` anatomical scale bar + active coordinate legend (e.g., red = compression, blue = tension).
    - *Bottom-right overlay inside stage (module-specific):* Posselt's Envelope inset (*Jaw Live*) or Protrusive Play/Pause scrubber (*Occlusion Live*) or $C_{rot}$ location indicator (*Bracket Live*).
  - **Right Column (~34% width, min `340px`, max `430px`, scrollable independently):** **Telemetry & Control Dock** (`#FFFFFF`, `1px solid #E5E2DC`, `rounded-[12px]`, `20px` internal padding):
    1. **Live Telemetry Grid** (2x2 compact numeric tiles with `JetBrains Mono` `22px` tabular values, unit suffix, and color-coded status dot).
    2. **Clinical State Switch** (Segmented control: e.g., `Healthy` / `Perio Compromised` or `Healthy Disc` / `Click (DDwR)` / `Closed Lock`).
    3. **Precision Control Sliders** (Grouped logically with symbol, label, live numeric value, thin `3px` amber track, and tactile thumb).
    4. **Professor's Clinical Pearl** (Soft `#F2F0EB` editorial callout card with serif heading `"Clinical Insight"` and 2–3 crisp, live-updating sentences).
- **Bottom Disclaimer Bar (`36px` height):**
  - Centered muted caption (`11px`, `#8A9099`): *"Dental Biomechanics Live — Interactive educational teaching model for biomechanical intuition. Not a clinical diagnostic or measuring device. Runs 100% locally in your browser."*

### Mobile & Tablet (`< 1024px`)
- **Top Header:** Brand + compact 3-tab horizontal bar below.
- **Sticky Anatomical Stage (`46vh` height):** Remains visible at the top of the screen while the user adjusts sliders below, so cause-and-effect is never scrolled out of view.
- **Scrollable Control Sheet (`54vh`):** Compact horizontal readout strip first, followed by State Switch, Sliders, and Clinical Pearl.

---

## 4. Component Design Specifications

### A. Precision Slider (`PrecisionSlider.tsx`)
Inspired by *Zeigfinger live*'s clean numeric-bar aesthetic:
- **Top Row:** Left = parameter label + math symbol in muted badge (e.g., `Force Magnitude` `F`); Right = monospace tabular value (`100 cN`) + subtle reset dot when modified from default.
- **Track:** `3px` height, `#E5E2DC` unfilled track, `#D97706` (amber) active fill from left (or center zero-point for bipolar sliders like `-45° to +45°`).
- **Thumb:** `14px` crisp white circle with `2px solid #111318` border; expands to `16px` with subtle amber ring on hover/drag.
- **Interaction:** Full keyboard arrow support (`Step` + `Shift+Arrow` for fine `0.1` step), touch-friendly `32px` invisible hit target height.

### B. Direct-Manipulation Canvas Handles
- **Visual Language:** Circular interactive grab handle (`10px` radius) with amber ring (`#F59E0B`), pulsing softly once on first load to invite dragging (`cursor: grab` / `cursor: grabbing`).
- **Bracket Live:** Dragging the tip of the force arrow adjusts both magnitude $F$ (arrow length) and angle $\theta$ (arrow direction) in real time. Dragging the hook node vertically along the power arm adjusts $d_{arm}$.
- **Jaw Live:** Dragging the chin/incisal handle opens/closes the mandible smoothly along its physiological path; toggling "Unlock Translation" allows dragging the condyle independently along the eminence.
- **Occlusion Live:** Dragging the lower arch horizontally scrubs the protrusive excursion ($0\text{–}6\text{ mm}$) directly.

### C. Anatomical Leader Lines & Labeling Rules
- **Hairline Strokes:** `0.75px` solid `rgba(245, 245, 247, 0.50)` with a `2.5px` filled white circle anchored directly on the anatomical landmark.
- **Horizontal Shelf Alignment:** All leader lines bend cleanly at `45°` into a horizontal shelf aligned to left or right margins—never crossing over the primary anatomical structure or colliding with another label.
- **Typography:** `11px` `Inter` Medium, `#F5F5F7` (`letter-spacing: 0.01em`), italic Latin terms in Academic Mode (e.g., *Centrum resistentiae*), switching seamlessly to plain English/French in Patient Mode.

### D. Accessibility & Motion Discipline
- **Colorblind-Safe Indicators:** Never rely on red/blue alone for PDL compression vs. tension—pair warm coral compression with subtle hatch/minus (`−`) ticks and cool cyan tension with plus (`+`) ticks.
- **Reduced Motion:** Respect `prefers-reduced-motion: reduce` by disabling automatic protrusive loop autoplay and dampening pulse transitions.
- **WCAG Contrast:** All light-shell text meets `>= 7:1` (`#111318` on `#FAF9F6`/`#FFFFFF`); all dark-stage labels meet `>= 12:1` (`#F5F5F7` on `#07080A`).
