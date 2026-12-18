# DENTAMOTION
## Brand, Product Vision & Digital Experience Guidelines

**Document type:** Master brand and product experience reference  
**Version:** 1.0  
**Status:** Strategic baseline for product and design implementation  
**Brand:** DentaMotion  
**Category:** 3D Dental Science & Simulation  
**Primary slogan:** *See Anatomy. Understand Motion.*  
**Supporting line:** *Explore. Visualize. Understand.*  
**Proposed domain:** `dentamotion.ma` — subject to registration and legal clearance.

---

## 0. How to use this document

This file is the central reference for the identity, product direction, visual language, user experience and motion principles of DentaMotion. It is intended for the product owner, designers and coding agents working on the platform.

### Existing visual reference files

The current Stitch reference material is stored in the project at:

```text
docs/referances/stitch/
```

Use the **final luxury scientific editorial HTML** and its accompanying images in that folder as the primary visual reference for the landing page. The reference is a design direction and content/layout guide, not permission to replace the real application with a static mockup.

When editing the project:

1. Inspect the existing codebase, routes, assets and working interactions first.
2. Read the HTML and inspect the images in `docs/referances/stitch/` before changing the landing page.
3. Preserve existing working functionality and scientific content unless a change is explicitly required.
4. Treat this document as the source of truth for brand decisions. If a reference HTML detail conflicts with this document, follow this document and explain the conflict.
5. Do not invent product capabilities, scientific results, validated measurements, user numbers, institutional partnerships or clinical claims.

---

# PART I — BRAND STRATEGY

## 1. Brand definition

### 1.1 Brand name

**DentaMotion**

The name combines two ideas:

- **Denta** — dentistry, teeth, dental anatomy and oral structures.
- **Motion** — movement, biomechanics, kinematics and simulation.

The name is broad enough to cover more than one dental specialty. It should not be positioned as an orthodontics-only product or merely as a static dental atlas.

Use the brand name as one word, with this exact capitalization:

- Correct: `DentaMotion`
- Avoid: `DENTAMOTION`, `Denta Motion`, `Denta-Motion` except where uppercase is needed for a small technical label.

The domain `dentamotion.ma` is a proposed brand domain. Do not claim it is registered or available until confirmed by the registrar and relevant trademark checks.

### 1.2 Category

**3D Dental Science & Simulation**

This category line should accompany the logo in formal brand contexts, landing page metadata, presentations and product introductions.

### 1.3 Primary slogan

> **See Anatomy. Understand Motion.**

This slogan communicates the two essential dimensions of the product: understanding anatomical structures and understanding how they relate to movement and mechanics.

### 1.4 Supporting brand line

> **Explore. Visualize. Understand.**

Use this as a secondary line in the footer, introductory sections, launch materials or concise brand signatures. Do not put both slogans next to each other everywhere; use the primary slogan for the main identity.

### 1.5 One-sentence description

DentaMotion is an interactive 3D dental science platform for exploring dental anatomy, visualizing biomechanical principles and learning through structured simulations.

### 1.6 Short product description

DentaMotion brings dental anatomy and biomechanics into an interactive digital environment. It combines realistic anatomical visualization, engineering-style diagrams and educational simulations to help users explore complex structures and understand how they move and interact.

### 1.7 Mission

Make dental anatomy and biomechanical concepts easier to explore, teach and understand through clear, interactive and scientifically responsible digital visualization.

### 1.8 Vision

Develop DentaMotion into a modular digital environment for dental science education and visualization — bringing anatomy, biomechanics, occlusion and oral movement together in one coherent platform, with room to expand into additional dental and craniofacial domains.

### 1.9 Brand promise

**Complex dental structures become easier to see, explore and understand.**

The promise is educational clarity and interactive visualization. Do not imply diagnosis, treatment planning or clinical prediction unless those capabilities are separately developed, tested and validated.

---

## 2. Positioning and audience

### 2.1 Positioning statement

For dental students, educators, researchers and professionals who need to understand complex dental structures and mechanical relationships, DentaMotion is an interactive 3D dental science platform that connects anatomical models with scientific visualization and educational simulation.

Unlike a static collection of illustrations, DentaMotion aims to let users inspect structures, change viewpoints, explore layers and understand biomechanical concepts through interaction.

### 2.2 Primary audiences

| Audience | Main need | DentaMotion value |
|---|---|---|
| Dental students | Understand anatomy, occlusion, orthodontic mechanics and TMJ movement | Visual learning, model exploration and guided explanations |
| Dental educators | Demonstrate spatial and mechanical concepts | Clear 3D models and reusable teaching demonstrations |
| Researchers | Communicate anatomical and biomechanical concepts | Structured scientific visualization and clear model presentation |
| Dental professionals | Refresh or explain selected anatomical concepts | A visual educational reference, not a diagnostic system |

### 2.3 Brand personality

DentaMotion should feel:

- **Scientific:** careful with terminology, anatomy and claims.
- **Precise:** organized, measured and deliberate.
- **Premium:** refined details, excellent imagery and restrained visual effects.
- **Modern:** capable of using advanced 3D technology without looking futuristic for its own sake.
- **Educational:** clear explanations, discoverable controls and meaningful interaction.
- **Confident:** communicate the value without exaggerated marketing language.

### 2.4 What DentaMotion is not

- Not a generic AI product landing page.
- Not a playful dental game.
- Not a conventional clinic or dental-practice website.
- Not merely a static anatomical image gallery.
- Not a medical diagnostic or treatment-planning device by default.
- Not a replacement for validated clinical systems or professional judgment.

---

# PART II — PRODUCT VISION & ARCHITECTURE

## 3. Global product vision

DentaMotion should develop as one coherent platform with a shared visual system and several focused modules.

The core experience has three connected layers:

1. **Anatomical layer** — realistic dental and oral structures users can inspect in 3D.
2. **Scientific layer** — diagrams, landmarks, axes, measurements, forces and explanations that make concepts understandable.
3. **Interactive layer** — controls that allow users to rotate, isolate, compare, adjust parameters or explore a simplified simulation.

The platform should not separate realistic anatomy from engineering diagrams. The strongest differentiator is the combination of both: anatomy provides context; scientific overlays explain what is happening.

### Product principle

> **Real anatomy is the visual foundation. Scientific overlays explain the mechanics. Interaction makes the concept understandable.**

## 4. Platform architecture and module names

The platform name remains **DentaMotion**. Module names are product areas beneath the master brand.

| Module | Domain | Main experience |
|---|---|---|
| **DentaAtlas** | Dental anatomy and morphology | Explore the dentition, individual teeth, tooth layers and anatomical landmarks |
| **OrthoMotion** | Orthodontic biomechanics | Explore force systems, moments, centers of resistance/rotation and tooth movement concepts |
| **JawMotion** | TMJ and mandibular kinematics | Explore the temporomandibular joint and mandibular movement patterns |
| **OccluSim** | Occlusion and articulation | Explore opposing arches, intercuspation, contacts and articulator-related concepts |

Keep these names consistent across navigation, landing page, app menus, internal routes, documentation and screenshots.

### 4.1 Future expansion

The architecture may later support additional modules, for example:

- Implant biomechanics.
- Prosthodontic visualization.
- Endodontic anatomy.
- Craniofacial anatomy.
- Digital dental design.

These are possible future directions, not promises about the current release. Do not show unavailable modules as if they already work.

## 5. Core user experience principles

1. **Start from the anatomy.** Show the anatomical structure before exposing advanced controls.
2. **Make interaction discoverable.** Use clear labels, concise tooltips and predictable controls.
3. **Keep scientific information readable.** The model must not be hidden behind excessive UI panels.
4. **Preserve context.** When a user selects a tooth or anatomical structure, clearly show what is selected and where it belongs.
5. **Separate illustration from calculation.** A visual animation is not automatically a biomechanical result.
6. **Support gradual learning.** Introduce basic exploration first, then advanced overlays and parameters.
7. **Respect user control.** Avoid forced movement, surprise camera changes and distracting automatic animations.

---

# PART III — VISUAL IDENTITY

## 6. Visual direction: Luxury Scientific Editorial

The official art direction is:

> **Luxury through restraint. Innovation through precision. Science through visualization.**

The visual identity combines:

- Premium editorial design.
- Contemporary scientific publishing.
- Architectural spacing and grid discipline.
- Realistic dental and craniofacial 3D imagery.
- Professional scientific software interfaces.

The result should feel like an established specialist technology company, not a template-driven SaaS startup.

### 6.1 Visual balance

The design should use a controlled contrast between light editorial surfaces and selected dark scientific environments:

- Warm light sections for introduction, audience, navigation and reading.
- Deep graphite sections for 3D visualization, module showcases and strong closing moments.
- Champagne bronze for small accents, not large decorative fills.
- Anatomical imagery as the main visual interest.

### 6.2 Avoid

- Purple/blue AI-style gradients.
- Neon glows and glowing outlines.
- Excessive glassmorphism.
- Overuse of rounded pill buttons and large rounded cards.
- Large quantities of decorative cards.
- Generic smiling-patient stock photography.
- Cartoon teeth, toy-like anatomy or primitive geometric tooth substitutes.
- Unnecessary parallax and constant motion.
- Random color changes between modules.
- Decorative scientific overlays that imply data or measurements that do not exist.

---

## 7. Official color system

The following values are taken from the final luxury scientific editorial HTML reference and are the current brand palette.

### 7.1 Core tokens

| Token | HEX | Intended use |
|---|---|---|
| `warm-porcelain` | `#F3F0E8` | Main page background and light editorial sections |
| `porcelain-pure` | `#FAF8F4` | Clean content surfaces, panels and image frames |
| `deep-graphite` | `#202A35` | Primary dark brand surface, navigation text and major dark sections |
| `graphite-surface` | `#273340` | Secondary dark surfaces, scientific viewer frames |
| `champagne-bronze` | `#B58B59` | Premium accent, selected actions and small highlights |
| `bronze-ink` | `#7C5A32` | Bronze text on light backgrounds where contrast is needed |
| `soft-limestone` | `#D8CFC0` | Borders, dividers and secondary surfaces |
| `limestone-tint` | `#EAE4D8` | Soft background variation |
| `muted-sage` | `#8C9A9B` | Secondary scientific labels and restrained status cues |
| `sage-ink` | `#4F5A5B` | Darker sage text where contrast is required |
| `obsidian` | `#34383B` | Main body text on light backgrounds |
| `obsidian-muted` | `#555B60` | Secondary body text on light backgrounds |

### 7.2 Usage proportions

Use these as visual guidance rather than a strict calculation:

- 60–70% warm light surfaces.
- 15–25% deep graphite and graphite surfaces.
- 8–12% limestone and neutral supporting surfaces.
- 3–5% champagne bronze accents.
- Muted sage only for limited secondary indicators.

### 7.3 Color rules

- Champagne bronze is an accent, not a background color for entire sections.
- Bronze text on light backgrounds should use `bronze-ink` when the lighter bronze is not sufficiently legible.
- Deep graphite should be used for meaningful contrast, not every section.
- Do not assign a different brand color to every module. The modules share one visual identity.
- In scientific diagrams, force/vector colors may follow technical conventions, but their meaning must be labelled. Do not confuse scientific data colors with brand accents.

---

## 8. Typography system

The final HTML reference uses four type families. Keep this hierarchy consistent.

| Typeface | Role | Guidance |
|---|---|---|
| **Cormorant Garamond** | Editorial display headlines | Large hero statements, selected section headlines and expressive short phrases |
| **Manrope** | Interface headings and navigation | Navigation, controls, module titles and functional headings |
| **Inter** | Body and UI copy | Paragraphs, descriptions, buttons and explanatory content |
| **IBM Plex Mono** | Technical metadata | Module indices, labels, measurements, units and small technical annotations |

### Typography rules

- Use Cormorant Garamond selectively. It should create an editorial signature, not make the entire interface look like a magazine.
- Use Manrope for interface clarity and professional structure.
- Use Inter for long-form readability.
- Use IBM Plex Mono sparingly for technical information, not for paragraphs.
- Use sentence case for most headings. Avoid unnecessary all-caps text.
- Use all-caps only for short technical overlines, module numbers and compact metadata.
- Keep paragraphs reasonably narrow and avoid very light low-contrast text.
- Do not use more than these four families without a clear design reason.

### Suggested hierarchy

| Level | Font | Desktop guidance |
|---|---|---|
| Hero headline | Cormorant Garamond | 54–68 px, regular/medium |
| Section headline | Cormorant Garamond | 40–48 px, regular/medium |
| Feature heading | Manrope | 20–24 px, semibold |
| Body large | Inter | 16–17 px, line-height 1.6 |
| Body standard | Inter | 14–15 px, line-height 1.55–1.65 |
| Technical label | IBM Plex Mono | 10–12 px, modest letter spacing |

Scale fluidly for mobile and preserve good line breaks.

---

## 9. Layout, spacing and components

### 9.1 Layout principles

- Maximum main content width: approximately 1200–1280 px.
- Use a consistent horizontal grid and alignment across sections.
- Give sections generous vertical spacing.
- Prefer editorial asymmetry over a repetitive grid of identical cards.
- Use thin borders and subtle dividers instead of heavy shadows.
- Use mostly square or slightly rounded corners. The final reference uses very small radii (approximately 2–4 px) for an architectural feel.
- Ensure the layout adapts cleanly to desktop, tablet and mobile.

### 9.2 Buttons

Primary action:
- Deep graphite background.
- Warm porcelain text.
- Small corner radius.
- Clear concise label.
- Bronze reserved for a small hover/focus detail where appropriate.

Secondary action:
- Text link with a thin bronze underline, or a simple outlined control.
- Avoid multiple competing primary buttons in one viewport.

### 9.3 Cards and panels

- Use cards only when they help structure real content.
- Avoid wrapping every paragraph or link in a card.
- Module previews may use image-led editorial blocks with varying widths.
- Technical workspaces may use denser panels, but that is a different context from the public landing page.

---

# PART IV — LANDING PAGE EXPERIENCE

## 10. Landing page objective

The landing page is the public introduction to DentaMotion. Its job is to communicate, within a few seconds:

1. What DentaMotion is.
2. What makes it different.
3. What can be explored in the platform.
4. Who it is designed for.
5. Where to start.

It should not look like the technical dashboard itself. It should present the platform with confidence, clarity and carefully curated visual evidence.

## 11. Recommended landing page structure

The final Stitch HTML provides the approved structure. Preserve the structure unless analytics or usability testing later gives a clear reason to change it.

### 11.1 Navigation

Content:
- DentaMotion wordmark.
- Platform.
- Modules.
- About.
- Language selector.
- Open Platform CTA.

Visual behavior:
- Warm Porcelain background.
- Thin Soft Limestone bottom border.
- Compact height.
- No oversized floating pill navigation.
- Sticky behavior may remain, but the header should not cast a heavy shadow.

### 11.2 Hero section

**Primary headline:**

> See dental anatomy & motion in 3D

The existing alternative “See Anatomy. Understand Motion.” may be used as the broader brand statement. Keep one dominant headline rather than stacking multiple competing slogans.

**Supporting copy:**

> Explore dental morphology, orthodontic force vectors, TMJ kinematics, and occlusal articulation in one scientific visualization environment.

**Primary CTA:** Explore the Platform  
**Secondary CTA:** Discover Modules

Visual:
- Large realistic 3D dental arch or anatomical jaw model.
- Model should be the visual centre of attention.
- Warm Porcelain or a very subtle neutral studio background.
- Avoid placing the main model inside a generic dashboard card.
- If a real interactive model is not ready, use a high-quality still image as a fallback. Do not fake interactivity.

### 11.3 Capability / metric strip

The current HTML includes four compact items:
- Morphology.
- Architecture / modules.
- Mechanics / force vectors.
- Scientific or educational focus.

Keep this strip only if the values and capabilities are true in the current release. Do not use fabricated metrics or unverified claims such as “clinical precision”, “calibrated” or “live stress readouts”. Better to use capability labels than impressive but unsupported claims.

### 11.4 Unified platform showcase

Use an editorial showcase with selectable module tabs:
- DentaAtlas.
- OrthoMotion.
- JawMotion.
- OccluSim.

When a tab is selected:
- Update the module title, description, short feature list and preview visual.
- Use a short crossfade or gentle image transition.
- Keep the active state clearly visible using Deep Graphite and Warm Porcelain.
- Do not recolor each tab using a different module color.
- Ensure keyboard support and correct tab semantics.

### 11.5 Editorial module showcase

Use the asymmetric editorial grid from the final Stitch reference:
- Mix wider and narrower module previews.
- Use authentic module-specific visual assets.
- Show the module name, domain label and a concise description.
- Make each module destination obvious.
- Keep the section dark (Deep Graphite) to create a strong visual contrast with the warm sections.

### 11.6 Audience section

Present the platform for:
- Dental students.
- Dental educators.
- Researchers and professionals, where the current functionality supports their needs.

Use concise descriptions and avoid exaggerated outcomes.

### 11.7 Guidance band

A short, quiet navigation aid can help visitors choose a starting module. Keep it useful and restrained. It should not feel like an additional promotional banner competing with the hero.

### 11.8 FAQ

Use a simple editorial accordion. Keep questions focused on actual product capabilities, supported devices, educational scope and available modules.

### 11.9 Final CTA and footer

Use Deep Graphite for the closing CTA and footer. Keep the copy brief, with a single clear action. Include the domain only when it is actually controlled by the project.

---

# PART V — MOTION & 3D INTERACTION LANGUAGE

## 12. Motion philosophy

DentaMotion's motion design must feel controlled, physical and intentional.

> **The model should move like a carefully presented scientific specimen, not like a rotating product advertisement.**

Motion exists to reveal anatomy, show spatial relationships and help users understand movement. It must never become visual decoration that distracts from the content.

### 12.1 Motion principles

- Slow rather than fast.
- Subtle rather than dramatic.
- User-led rather than forced.
- Physically plausible rather than arbitrary.
- Consistent across the platform.
- Pausable and accessible.
- Optimized for low-power devices.

### 12.2 Motion categories

Use three distinct categories and do not mix their meaning:

1. **Ambient motion:** decorative, subtle idle movement of a model on the public landing page.
2. **Interface motion:** transitions between sections, tabs, buttons and visual states.
3. **Scientific motion:** explicit movement that represents a dental or biomechanical concept. This must follow the educational model and be labelled appropriately.

An ambient hero rotation must never be presented as a scientifically meaningful mandibular or tooth movement.

---

## 13. Hero 3D motion specification

The hero is the most important motion experience on the landing page. It should be memorable but quiet.

### 13.1 Preferred hero model

Use a high-quality GLB/GLTF model of a complete upper and lower dental arch, ideally with natural gingiva and anatomically credible teeth.

Preferred presentation:
- Three-quarter front view.
- Slightly elevated camera angle.
- Full arches visible with enough negative space around the model.
- Warm, soft studio lighting.
- Natural ivory enamel and restrained pink gingiva.
- Subtle contact shadow or grounding plane.
- No neon outline, glitter, particles or excessive bloom.

The model must be the actual interactive asset where practical, not a flat image pretending to be 3D.

### 13.2 Idle movement

When the hero enters the viewport:

- Fade the model in gently after the page's initial content is readable.
- Allow a very slow horizontal orbit or yaw movement of approximately ±3° to ±5° around the model's vertical axis.
- Use a full idle cycle of roughly 18–28 seconds; do not make the model spin continuously at a visible speed.
- Add only a very slight vertical float (approximately 2–4 px) if it improves depth. Avoid a noticeable bouncing motion.
- Do not change the model scale continuously.
- Keep the camera stable and the anatomy centred.

Preferred behavior: ambient movement begins only when the hero is visible. Pause it when the hero is outside the viewport or the page tab is hidden.

### 13.3 Pointer interaction

On desktop:
- Allow very subtle pointer-based parallax or model tilt, capped at approximately 1–2°.
- The cursor should not cause large camera displacement.
- If the user drags the model, temporarily suspend the automatic idle motion.
- Return gently to the composed resting view after the user stops interacting, without snapping.

On touch devices:
- Do not create pointer-following camera movement.
- Allow ordinary touch drag to rotate only if the model is presented as interactive.
- Do not hijack page scrolling.
- Keep a clear reset affordance if rotation is enabled.

### 13.4 Optional scroll-linked composition

A restrained scroll-linked transition may be used as the visitor moves from the hero to the next section:

- The model may rotate by a small additional amount (approximately 8–12°) to reveal another perspective.
- The model may move slightly toward the side to make room for the next content block.
- The change must be gradual and tied to scroll progress, not a sudden camera jump.
- Do not pin the entire page for a long cinematic sequence.
- Do not make the user scroll through an animation before they can access the content.

If this effect causes performance or usability problems, remove it. A stable hero is better than an unreliable cinematic effect.

### 13.5 Hero loading states

- Display a local optimized poster image immediately.
- Load the 3D model asynchronously after the page's initial content.
- Transition from poster to WebGL model without a layout shift.
- Show a discreet loading indicator only if loading takes long enough to be noticed.
- If WebGL or the model fails, retain the poster image and working page layout.

---

## 14. Motion for each landing page section

| Section | Recommended motion | Avoid |
|---|---|---|
| Navigation | Color/underline transition, 140–200 ms | Large slide-in header or elastic movement |
| Hero | Slow 3D yaw, tiny float, controlled pointer response | Full spinning model, exaggerated parallax |
| Capability strip | Small opacity reveal once on entry | Count-up numbers for unverified metrics |
| Platform tabs | Crossfade preview and copy, 250–400 ms | Flashing colors or large card movement |
| Module showcase | Image opacity reveal; tiny image scale of 1.01–1.02 on hover | Tilt-card effects and constant floating cards |
| Audience | Gentle opacity/vertical reveal once | Sequential long delays that slow reading |
| FAQ | Smooth height/opacity transition | Bouncy accordion motion |
| Final CTA | Small color transition | Large zoom or animated gradient |

### 14.1 Reveal behavior

Use restrained reveal-on-scroll only for selected sections:
- Opacity: 0 to 1.
- Vertical displacement: approximately 10–18 px maximum.
- Duration: approximately 450–700 ms.
- Stagger: very short and only for related items.
- Run once, not every time the user scrolls up and down.

Do not animate every paragraph and every divider. Motion should establish hierarchy, not become the content.

### 14.2 Timing and easing

Recommended starting points:

| Motion type | Duration | Easing |
|---|---:|---|
| Button hover/focus | 140–200 ms | ease-out |
| Tab switch | 250–400 ms | ease-in-out |
| Image reveal | 450–650 ms | cubic-bezier(0.22, 1, 0.36, 1) |
| Section reveal | 450–700 ms | cubic-bezier(0.22, 1, 0.36, 1) |
| Hero idle cycle | 18–28 s | smooth, continuous, low amplitude |
| Camera return after drag | 500–800 ms | ease-out |

These are design starting points. Adjust them after testing on real devices.

---

## 15. Scientific motion inside the modules

Scientific animations belong to the application workspace and should use explicit controls and labels.

### DentaAtlas

- User-controlled rotation and zoom.
- Select and isolate a tooth where the model geometry supports it.
- Cross-section or layer reveal only if the model contains the required separate structures.
- Use camera presets for frontal, lateral, occlusal and lingual views where available.
- Avoid rotating the model automatically after a user has started inspecting it.

### OrthoMotion

- Show forces, moments and movement axes only when supported by the module's actual educational model/calculation.
- Tooth movement should be slow enough to inspect and should have play/pause/reset controls.
- Distinguish a simplified illustrative movement from a validated finite-element result.
- Do not display stress heatmaps unless actual calculation/data supports them.

### JawMotion

- Show opening/closing, protrusion/retrusion and lateral movement when implemented.
- Make rotation and translation understandable through labels and optional trajectory traces.
- Do not animate a TMJ disc or condyle as if it were a patient-specific clinical result unless the underlying model supports that interpretation.

### OccluSim

- Show upper and lower arches with controlled approach/separation.
- Highlight contacts only if they are produced by the actual model/intersection or a clearly described educational approximation.
- Label illustrative contact intensity separately from measured bite force.

---

# PART VI — TECHNICAL IMPLEMENTATION & QUALITY

## 16. 3D technology direction

Use the technology already present in the project where possible. Do not replace the application stack merely to implement a landing-page animation.

For a React-based implementation, a suitable 3D stack is:

- Three.js as the rendering engine.
- React Three Fiber for 3D scenes in React.
- Drei for common controls and helpers where useful.
- GLB/GLTF for optimized 3D model delivery.
- Blender for asset inspection, cleanup, naming, material setup and export.

Official documentation:

- React Three Fiber Canvas: https://r3f.docs.pmnd.rs/api/canvas
- React Three Fiber hooks and `useFrame`: https://r3f.docs.pmnd.rs/api/hooks
- React Three Fiber performance guidance: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Three.js GLTFLoader: https://threejs.org/docs/#GLTFLoader
- MDN reduced motion: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion

### 16.1 Component concepts

Potential reusable components (adapt names to the current architecture):

```text
BrandWordmark
LandingNavigation
HeroDentalScene
HeroDentalModel
ModelPosterFallback
CapabilityStrip
PlatformModuleTabs
ModulePreview
EditorialModuleGrid
AudienceSection
FAQAccordion
FinalCallToAction
SiteFooter

Dental3DViewer
DentalArchModel
IndividualToothModel
ToothCrossSection
JawModel
TMJModel
OrthodonticAssembly
ForceVectorOverlay
AnatomicalLayerControls
CameraPresetControls
```

Keep the landing page's 3D hero isolated from the scientific simulation components. Share asset-loading and visual utilities where appropriate, but do not couple marketing-page animation logic to module simulation state.

## 17. Performance requirements

Luxury must not come at the expense of responsiveness.

- Load only the hero model initially; lazy-load models for lower sections and application modules.
- Use a poster image while the model loads.
- Optimize geometry and textures before deployment.
- Use compressed GLB assets where suitable (for example, geometry/texture compression after validating quality).
- Avoid loading multiple high-detail scenes at the same time.
- Pause or reduce rendering when the scene is off-screen or the tab is not visible.
- Consider on-demand rendering for scenes that do not need continuous animation.
- Cap device pixel ratio appropriately; do not render unnecessarily at very high resolution.
- Avoid expensive post-processing unless it provides a visible benefit.
- Test on an ordinary laptop and a mid-range mobile device, not only a powerful development machine.
- Monitor frame rate, memory use and load time during real interaction.

For React Three Fiber, use the render-loop tools responsibly. The official documentation describes `frameloop="demand"` for scenes that only need to render when something changes, and warns against setting React state inside per-frame callbacks. Keep frame-loop work minimal.

## 18. Accessibility and reduced motion

Respect the user's system preference for reduced motion.

When `prefers-reduced-motion: reduce` is active:
- Disable automatic hero rotation and floating.
- Disable scroll-linked camera movement and large parallax.
- Replace animated reveals with immediate or near-immediate visibility.
- Keep direct user-controlled rotation available only where it is essential and not forced.
- Show the same high-quality still image/poster so no content is lost.

Also:
- Ensure keyboard access for tabs, navigation, FAQ and model controls.
- Provide visible focus states.
- Keep sufficient text/background contrast.
- Never communicate important information only through motion or color.
- Give meaningful alt text to informative images; use empty alt text for purely decorative visuals.

## 19. Asset and image rules

### 19.1 Image hierarchy

Prefer, in order:

1. Real project screenshots or renders from actual models.
2. Anatomically credible 3D assets with documented origin and licence.
3. Commissioned or internally created visual assets.
4. Carefully selected licensed stock images only for non-core supporting visuals.

Do not use a generated collage as a replacement for individual image assets or a working 3D model.

### 19.2 Asset consistency

All image assets should share:
- Similar lighting direction and softness.
- Natural anatomical colors.
- Consistent background treatment.
- Comparable image quality and crop discipline.
- Clear subject framing.

Avoid mixing cartoon illustrations, clinical photographs, stylized renders and unrelated stock imagery in the same module grid.

### 19.3 Suggested image structure

Adapt to the actual project, but a clean folder structure could be:

```text
public/
  images/
    brand/
    landing/
      hero-poster.webp
      atlas-preview.webp
      orthomotion-preview.webp
      jawmotion-preview.webp
      occlusim-preview.webp
      biomechanics-preview.webp
      platform-screenshot.webp
  models/
    landing/
      dental-arch-hero.glb
    atlas/
    orthodontics/
    tmj/
    occlusion/
```

Keep model licences and attribution information in a dedicated file, for example `docs/ASSET_CREDITS.md`.

---

# PART VII — CONTENT ACCURACY & TRUST

## 20. Scientific and marketing claims

The current landing-page reference contains capability-style statements such as:
- 32 anatomical teeth.
- Four specialized modules.
- Force vectors.
- Clinical precision.
- Calibrated anatomical proportions.
- Real-time biomechanical stress readouts.
- Layer-by-layer inspection.

Before using these statements in public copy, verify that the feature actually exists and works in the deployed product.

### 20.1 Claim policy

- Do not say “32 individually selectable teeth” unless all relevant teeth can actually be selected individually.
- Do not say “calibrated” unless calibration and the underlying reference values are documented.
- Do not say “clinical precision” merely because a model looks realistic.
- Do not say “real-time stress analysis” unless a real calculation is implemented and its assumptions are documented.
- Do not call an illustrative contact map a measured bite-force map.
- Do not describe an animation as a validated biological prediction.
- Do not imply diagnosis, treatment recommendations or patient-specific planning unless the product is specifically developed, assessed and authorized for that purpose.

Prefer clear wording such as:
- “Explore dental anatomy in interactive 3D.”
- “Visualize selected biomechanical concepts.”
- “Explore simplified educational simulations.”
- “Inspect anatomical structures and spatial relationships.”

### 20.2 Educational disclaimer

Use a clear, proportionate disclaimer in the footer or About section:

> DentaMotion is an educational and visualization platform. It is not intended to provide a medical diagnosis or replace professional clinical judgment.

Adjust the wording if the product's intended use changes in the future.

---

# PART VIII — IMPLEMENTATION ORDER

## 21. Recommended roadmap

### Phase 1 — Stabilize the brand and landing page

- Treat this document and the final Stitch HTML as the references.
- Confirm the module names, brand copy, colors and typography.
- Replace temporary or unreliable remote image links with properly licensed local assets.
- Ensure all navigation and CTA links lead to real destinations.
- Verify every product claim against the working application.

### Phase 2 — Build the hero 3D experience

- Select one high-quality complete dental arch model.
- Inspect anatomy, origin, file size, mesh names and licence.
- Prepare an optimized GLB and a matching poster image.
- Implement slow idle yaw and optional subtle pointer interaction.
- Add loading, error and reduced-motion fallbacks.
- Test performance on desktop and mobile.

### Phase 3 — Complete the module showcase

- Use a coherent visual per module.
- Implement functional tabs.
- Use a restrained transition between module previews.
- Link each module to its actual route.

### Phase 4 — Connect real product experiences

- Add authentic screenshots or recordings from the application.
- Show only working features.
- Keep the marketing landing page distinct from the full simulation workspace.

### Phase 5 — QA and refinement

- Check responsive layouts.
- Check keyboard and screen-reader behavior.
- Check reduced-motion mode.
- Check page loading and image/3D asset performance.
- Check all links and CTA actions.
- Check scientific copy and licence attributions.

---

## 22. Definition of done

The landing page is ready for release when:

- [ ] DentaMotion brand name and slogan are consistent throughout.
- [ ] Official colors and typography are applied consistently.
- [ ] The landing page follows the Luxury Scientific Editorial direction.
- [ ] The hero has a high-quality real 3D model or a high-quality static fallback.
- [ ] Hero motion is slow, subtle and user-respectful.
- [ ] The hero stops or reduces motion when off-screen or when reduced motion is requested.
- [ ] Tabs and navigation work with mouse, touch and keyboard.
- [ ] Module previews use consistent and properly licensed assets.
- [ ] All links and CTAs lead to real pages or actions.
- [ ] No unimplemented features or unverified metrics are advertised.
- [ ] No clinical or diagnostic claim is implied by decorative visualizations.
- [ ] Desktop, tablet and mobile layouts have been tested.
- [ ] 3D loading does not block the main page content.
- [ ] WebGL/model failures have a graceful fallback.
- [ ] The final experience has been checked on a typical mobile device and laptop.

---

# PART IX — MASTER PROMPT FOR A CODING AGENT

Use this section when asking a coding agent to implement or refine the platform using the project repository.

```text
You are the senior product designer and frontend/3D engineering lead for DentaMotion.

Before making changes, inspect the existing repository and read:
- this DentaMotion brand and product guidelines document;
- the final Stitch HTML and image references in docs/referances/stitch/;
- the existing application routes, components, working interactions and assets.

DentaMotion is a 3D Dental Science & Simulation platform. Its primary slogan is:
"See Anatomy. Understand Motion."
Its supporting line is:
"Explore. Visualize. Understand."

The official visual direction is Luxury Scientific Editorial: premium editorial restraint, realistic dental anatomy, scientific precision, warm light surfaces and selected deep graphite visualization environments.

Use the official palette:
- Warm Porcelain #F3F0E8
- Porcelain Pure #FAF8F4
- Deep Graphite #202A35
- Graphite Surface #273340
- Champagne Bronze #B58B59
- Bronze Ink #7C5A32
- Soft Limestone #D8CFC0
- Limestone Tint #EAE4D8
- Muted Sage #8C9A9B
- Sage Ink #4F5A5B
- Obsidian #34383B
- Obsidian Muted #555B60

Use:
- Cormorant Garamond for editorial display headlines;
- Manrope for interface headings and navigation;
- Inter for body and UI text;
- IBM Plex Mono for technical labels and measurements.

The product modules are:
- DentaAtlas — Dental anatomy and morphology;
- OrthoMotion — Orthodontic biomechanics;
- JawMotion — TMJ and mandibular kinematics;
- OccluSim — Dental occlusion and articulation.

Important implementation rules:
1. Do not rebuild the application from scratch.
2. Preserve existing routes, working interactions and validated calculations.
3. Treat docs/referances/stitch/ as the landing-page design reference, not the production source of truth for runtime behavior.
4. Use realistic anatomical assets, not cartoon teeth or primitive placeholder geometry presented as real anatomy.
5. Keep the 3D anatomy as the visual foundation and use engineering overlays to explain scientific concepts.
6. Do not invent clinical measurements, calibrated values, stress analyses, user numbers or features.
7. Clearly distinguish ambient marketing motion from educational scientific motion.

Landing-page motion requirements:
- Use one high-quality dental arch GLB/GLTF model in the hero when available.
- Show a static poster immediately while the 3D asset loads.
- Use a slow, subtle idle yaw of about ±3–5 degrees over approximately 18–28 seconds.
- Optional vertical drift must be extremely small (about 2–4 px).
- Optional pointer tilt must be capped around 1–2 degrees and disabled on touch devices.
- Stop idle motion while the user drags/interacts, when the hero is off-screen, and when the document is hidden.
- If scroll-linked movement is used, keep it limited to a small camera/model adjustment; never pin the page for a long animation.
- Use short crossfades for module tabs and subtle reveals for selected sections.
- Avoid spinning models, excessive parallax, glowing effects, continuous floating cards and heavy post-processing.
- Respect prefers-reduced-motion and provide a still-image mode.

Performance requirements:
- Lazy-load all non-hero 3D assets.
- Optimize GLB geometry and textures.
- Avoid multiple heavy canvases running simultaneously.
- Pause or reduce rendering when scenes are not visible.
- Use on-demand rendering for scenes that do not require continuous animation.
- Keep frame-loop work small; do not trigger React state updates on every rendered frame.
- Provide graceful WebGL and asset-loading fallbacks.

Implementation process:
1. Audit the codebase and identify what already works.
2. Map the existing page to the brand guidelines.
3. Implement the design tokens and typography consistently.
4. Refine the landing-page layout without destroying its current information architecture.
5. Integrate the hero 3D model and motion system.
6. Refine module previews and real product screenshots.
7. Validate links, responsiveness, accessibility, scientific claims and asset licences.
8. Report what was implemented, what remains a placeholder and what needs a real anatomical asset.

The final result must feel like a credible international scientific technology platform: elegant, calm, precise, educational and genuinely interactive.

Design principle:
"Luxury through restraint. Innovation through precision. Science through visualization."
```

---

# PART X — REFERENCE LINKS

Technical references used for the 3D and motion recommendations:

- React Three Fiber Canvas and renderer configuration: https://r3f.docs.pmnd.rs/api/canvas
- React Three Fiber hooks, `useFrame` and asset loading: https://r3f.docs.pmnd.rs/api/hooks
- React Three Fiber performance and demand rendering: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Three.js GLTFLoader: https://threejs.org/docs/#GLTFLoader
- MDN `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion

These references support implementation decisions; they do not replace testing in the actual DentaMotion codebase.

---

## Final brand statement

**DentaMotion** is a 3D Dental Science & Simulation platform built around a simple idea: anatomy should be explored, biomechanics should be understood, and scientific concepts should be made visible through meaningful interaction.

**See Anatomy. Understand Motion.**
