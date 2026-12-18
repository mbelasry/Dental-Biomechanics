# Dental Biomechanics Live — 3D Asset & Visual Upgrade Pack

**Purpose:** Give a coding agent a curated starting library of dental 3D assets and precise instructions for integrating realistic anatomy with the existing engineering diagrams in Dental Biomechanics Live.

**Target visual direction:** realistic 3D dental anatomy + scientific/biomechanical overlays + interactive educational controls.

> Important: These are candidate assets, not a claim that every model is clinically validated or ready for production. The coding agent must inspect each downloaded model, its geometry, mesh names, scale, textures, and license before integration.

---

## 1. Asset shortlist — start with these

The first sprint should focus on **Atlas Live** and the reusable 3D viewer. Do not download every asset at once.

| Priority | Asset | Best use | Preview / source | Download |
|---|---|---|---|---|
| P0 | Complete adult dentition, 32 teeth | Atlas Live overview; FDI selection candidate | [Innerscene asset page](https://www.innerscene.com/tools/library/3d-parts/adult-permanent-dentition-32-teeth-on-a-base-6443b623) | Use **Download GLB** on the page |
| P0 | Tooth cross-section in bone | Atlas Live tooth anatomy; enamel/dentin/pulp/PDL/bone | [Innerscene asset page](https://www.innerscene.com/tools/library/3d-parts/tooth-cross-section-enlarged-5x-molar-in-bone-9b8be664) | Use **Download GLB** on the page |
| P0 | Human upper dental arch | Atlas Live upper arch reference | [NIH 3D — Upper dental tooth model](https://3d.nih.gov/entries/3dpx-003002) | Use NIH 3D **Download** |
| P0 | Human lower dental arch | Atlas Live lower arch reference | [NIH 3D — Lower dental tooth model](https://3d.nih.gov/entries/3DPX-003003) | Use NIH 3D **Download** |
| P1 | Realistic tooth, gum and internal structures | Atlas Live cross-section / layer isolation | [Sketchfab — Inside my Tooth](https://sketchfab.com/3d-models/inside-my-tooth-5ebeadf0b40940ca93a4ced5cfe0abb2) | Download from Sketchfab; CC BY attribution required |
| P1 | Human gum and teeth, photorealistic PBR | Visual reference / possible arch model | [Sketchfab — Human Gum and Teeth](https://sketchfab.com/3d-models/human-gum-and-teeth-8b3c0252a52d48e19e6e7aa08d78a443) | Check download availability and NoAI restriction; do not use for generative-AI training |
| P1 | Mandible with teeth | Jaw Live / Occlusion Live | [Innerscene — Mandible with 16 teeth](https://www.innerscene.com/tools/library/3d-parts/mandible-lower-jaw-with-16-teeth-81cf74e8) | Use **Download GLB** on the page |
| P1 | Upper and lower jaw with teeth | Jaw / occlusion overview | [Mint — Human Jaw with Teeth](https://mint.gg/free-3d-models/human-jaw-with-teeth) | Page offers GLB; CC0 stated on page |
| P1 | Orthodontic bracket, archwire and ligature | Bracket Live | [Innerscene — Twin bracket with archwire and ligature](https://www.innerscene.com/tools/library/3d-parts/twin-bracket-with-archwire-and-ligature-true-size-73fb5f7d) | Use **Download GLB** on the page |
| P2 | TMJ supportive structures | Jaw Live | [Sketchfab — Supportive Structures of the TMJ](https://sketchfab.com/3d-models/supportive-structures-of-the-tmj-64f8463dbc8843a6846f6499c857fb70) | Download subject to CC BY-NC license; non-commercial only unless separately licensed |
| P2 | Mandible anatomy | Jaw Live | [Sketchfab — Mandible](https://sketchfab.com/3d-models/mandible-6bca562453fb44fcaa373f408a3fc856) | CC BY-NC-SA; non-commercial and share-alike restrictions apply |
| P2 | Upper jaw anatomy | Jaw Live | [Mint — Human Maxilla / Upper Jaw](https://mint.gg/free-3d-models/human-maxilla-upper-jaw) | Page states CC0; verify current terms and mesh suitability |

### Direct GLB candidate

One asset provider exposes a direct GLB URL:

- **Teeth Set (upper/lower gum arcs with teeth):**  
  https://cdn.3dassets.dev/assets/38949/v1/model.glb
- Asset page and description:  
  https://3dassets.dev/assets/human-anatomy-and-education-kit-teeth-set-ec630384

Treat this as a visual starting point only: its description says it is a static teeth set and does not claim to be 32 separately selectable anatomical teeth. Inspect it before using it for FDI interaction.

---

## 2. Individual tooth library — optional advanced route

A GitHub repository describes per-tooth GLB assets derived from University of Dundee School of Dentistry models, with **CC BY attribution required**:

- Repository and README: https://github.com/sameralseedbth-Dental/dental-3d-models
- CDN pattern documented by the repository:  
  `https://cdn.jsdelivr.net/gh/sameralseedbth-Dental/dental-3d-models@v1/<file>.glb`

The repository reports 28 models (permanent and primary teeth, plus first-molar variants). Inspect its file list and README to map available filenames to FDI identifiers. Do not assume all 32 adult permanent teeth are present.

**Attribution to preserve in the application:**  
`3D tooth models © University of Dundee, School of Dentistry — licensed under Creative Commons Attribution (CC BY).`

Repository: https://github.com/sameralseedbth-Dental/dental-3d-models

---

## 3. Asset-to-module mapping

### Atlas Live

**Use:**
1. Complete dentition model for the initial overview.
2. Individual tooth meshes for selection and isolation.
3. Tooth cross-section model for internal anatomy.
4. Gingiva and bone layers where separate meshes are available.

**Required UI:**
- FDI selector and labels.
- Frontal, lateral, occlusal and lingual camera presets.
- Select / highlight / isolate tooth.
- Show/hide gingiva, bone, enamel, dentin and pulp where the asset actually contains those separate meshes.
- Cross-section view.
- Reset camera.

**Important:** A single combined mesh cannot provide reliable individual-tooth selection unless the agent separates it in Blender or uses a different per-tooth asset set. Do not fake FDI selection by highlighting arbitrary geometry.

### Bracket Live

**Use:**
- Individual tooth model.
- Orthodontic bracket with archwire and ligature.
- PDL and alveolar bone from a suitable cross-section model.

**Required UI:**
- Force vector `F`.
- Moment vector `M`.
- Center of resistance `Cres`.
- Center of rotation `Crot`.
- Force application point.
- M/F ratio and existing calculations.
- Tooth movement animation.
- Anatomy-only / diagram-only / combined view.

**Important:** Do not present illustrative movement as a validated patient-specific prediction. Keep the current educational calculations and label simplified simulations accordingly.

### Jaw Live

**Use:**
- Mandible and maxilla.
- TMJ model with condyle, disc and temporal bone.
- Muscles only if suitable separate assets are available.

**Required UI:**
- Opening / closing.
- Protrusion / retrusion.
- Left / right lateral movement.
- Rotation and translation explanation.
- Condylar trajectory.

**Important:** A static TMJ model does not automatically provide correct joint kinematics. The agent must rig or animate it deliberately and explain any simplified motion.

### Occlusion Live

**Use:**
- Upper and lower dental arches.
- Mandible model.
- Separate tooth meshes if available.

**Required UI:**
- Upper/lower arch display.
- Intercuspation and contact visualization.
- Contact points and color overlays.
- Virtual articulator-inspired movements.
- Existing Hanau Quint explanations and parameters.

**Important:** Do not claim that contact intensity or bite force is measured unless there is a real calculation or input dataset supporting it. Label illustrative contact maps as simulated.

---

## 4. Recommended project asset structure

Use a consistent local asset library. Keep source files and license notes alongside the optimized files.

```text
public/
  models/
    atlas/
      complete-dentition/
      individual-teeth/
      tooth-cross-section/
      gingiva/
      maxilla/
      mandible/
    orthodontics/
      bracket/
      archwire/
      ligature/
    tmj/
      condyle/
      articular-disc/
      temporal-bone/
      capsule/
    occlusion/
      upper-arch/
      lower-arch/
  textures/
    enamel/
    dentin/
    gingiva/
    bone/
  licenses/
    ASSET_CREDITS.md
```

For each downloaded model, record:
- Original asset name and creator.
- Source URL.
- License and required attribution.
- Download date.
- Original filename.
- Whether it was modified.
- Whether it is suitable for commercial use.
- Whether the model has separate meshes and materials.

---

## 5. License and usage rules

**Do not assume “free download” means free commercial use.**

| License | General meaning | Project guidance |
|---|---|---|
| CC0 | Public-domain dedication / broad reuse | Usually the easiest option; retain source record |
| CC BY | Reuse, including commercial use, with attribution | Include creator, source and license credit |
| CC BY-SA | Attribution plus share-alike obligations | Check how adapted assets must be licensed |
| CC BY-NC | Non-commercial only | Do not use in a commercial product without separate permission |
| NoAI restriction | Restricts use in AI datasets / generative AI contexts | Do not use for AI training or as generative-AI input; check exact terms |

Specific cautions:
- Sketchfab **Inside my Tooth** is listed as CC BY: provide attribution.
- Sketchfab **Human Gum and Teeth** is marked **NoAI**: do not use it for AI training or generative-AI input; verify its full terms before use.
- Sketchfab **Supportive Structures of the TMJ** is CC BY-NC: not suitable for commercial use without permission.
- Sketchfab **Mandible** is CC BY-NC-SA: not suitable for commercial use without permission.
- The University of Dundee-derived per-tooth repository requires CC BY attribution.
- Verify current license details on the original source page at the time of download.

Keep an `ASSET_CREDITS.md` file in the application repository and, where required, show credits in an About / Credits section.

---

## 6. Technical integration requirements for the coding agent

Assuming the existing app is React-based:

- Use Three.js with `@react-three/fiber` and `@react-three/drei`.
- Load `.glb` / `.gltf` assets using `useGLTF` or `GLTFLoader`.
- Use named meshes for anatomical selection.
- Use separate materials for enamel, dentin, pulp, gingiva and bone where available.
- Add camera controls, view presets, selection highlighting and layer visibility.
- Lazy-load module-specific assets.
- Optimize textures and geometry without destroying anatomical detail.
- Add loading states and a fallback if WebGL or a model fails.
- Keep the existing 2D diagrams and calculations.
- Provide three display modes: **3D Anatomy**, **Engineering Diagram**, and **Combined**.
- Do not replace missing scientific data with fabricated measurements or false stress maps.

### Suggested reusable components

```text
Dental3DViewer
AnatomicalModel
DentalArchModel
IndividualTooth
ToothCrossSection
JawModel
TMJModel
OrthodonticAssembly
ForceVector
MomentVector
StressOverlay
AnatomicalLayerControls
FDIToothSelector
CameraPresetControls
```

---

## 7. Implementation order

1. Inspect the current codebase and identify the existing 2D components.
2. Download and inspect one complete dentition asset and one tooth cross-section.
3. Build the reusable 3D viewer.
4. Implement Atlas Live: rotate, zoom, camera presets and anatomical selection.
5. Add the FDI selector only after confirming that the teeth are individually selectable.
6. Integrate the engineering overlays without changing existing calculations.
7. Add the orthodontic bracket asset and upgrade Bracket Live.
8. Add jaw / TMJ assets and implement Jaw Live.
9. Add upper/lower arches and occlusal visualization.
10. Test model loading, responsiveness, performance, licensing credits and Vercel deployment.

### First sprint acceptance criteria

Atlas Live is considered ready for the first sprint when:
- A realistic dental arch loads in the browser.
- The user can rotate, zoom and reset the camera.
- At least one individual tooth can be selected and isolated.
- A tooth cross-section can be opened.
- Anatomical layers can be toggled when supported by separate meshes.
- Existing 2D engineering diagrams remain available.
- No fabricated clinical measurements are displayed.

---

## 8. Reference directories for finding additional models

- Sketchfab dental anatomy search: https://sketchfab.com/search?type=models&q=dental%20anatomy
- Sketchfab human tooth search: https://sketchfab.com/search?type=models&q=human%20tooth
- Sketchfab TMJ search: https://sketchfab.com/search?type=models&q=temporomandibular%20joint
- NIH 3D: https://3d.nih.gov/
- Blender: https://www.blender.org/
- Three.js GLTFLoader documentation: https://threejs.org/docs/#examples/en/loaders/GLTFLoader
- React Three Fiber: https://r3f.docs.pmnd.rs/
- Drei: https://drei.docs.pmnd.rs/

---

## Final instruction to the coding agent

Use this document as an **asset discovery and implementation brief**, not as permission to ignore licenses or substitute inaccurate models.

First inspect the existing application. Then download only the assets whose licenses permit the intended use, inspect their actual mesh structure, and integrate them progressively.

The desired result is a coherent educational platform where realistic 3D dental anatomy is the main visual layer and the existing engineering diagrams, forces, measurements and biomechanical explanations remain scientifically clear and interactive.
