# 3D Anatomical Asset Credits & License Registry

**Download & Verification Date:** 2026-12-18  
**License Compliance Confirmation:** **Zero** `CC BY-NC`, `CC BY-NC-SA`, or `NoAI` assets are bundled in this application. All bundled `.glb` files in `public/models/bodyparts3d/` and `public/models/atlas/` have been inspected via binary GLB header/JSON verification and carry **Creative Commons Attribution / Share-Alike (`CC BY-SA 2.1 Japan` / `CC BY 4.0`)** licenses permitting educational and commercial use with attribution.

> **Rejection Notice (`dental-3d-models/mandible.glb`):** During initial GLB metadata inspection, the `mandible.glb` file hosted in `sameralseedbth-Dental/dental-3d-models` was found to carry `CC-BY-NC-4.0` (`https://sketchfab.com/3d-models/mandible-7a3c3b99916e481197e6f18fda107c15`) in its embedded `asset.extras.license`. It was **rejected and deleted immediately** and replaced by the verified **CC BY 4.0** human mandible model from NIH 3D (`3DPX-016800`) and the **CC BY-SA 2.1 Japan** single-donor BodyParts3D / Anatomography dataset.

---

## Required Attributions

### 1. BodyParts3D / Anatomography 4.3 — Primary Single-Donor Dentition & Craniofacial Set (`teeth.glb`)
> **BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI.**

- **Distribution Repository:** https://github.com/organui/teeth-3d (`public/models/bodyparts3d/teeth.glb`, `manifest.json`, `ATTRIBUTION.md`)
- **Original Source:** BodyParts3D / Anatomography 4.3 (object set 4.3, ontology tree FMA3.0), DBCLS — https://lifesciencedb.jp/bp3d/ (Mitsuhashi et al., *Nucleic Acids Research* 37, 2009, D782–D785, DOI: `10.1093/nar/gkn613`)
- **License:** Creative Commons Attribution-Share Alike 2.1 Japan (`CC BY-SA 2.1 Japan` — https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)
- **Single-Donor Anatomical Scope (33 FMA3.0 Structures):**
  - 28 permanent teeth: maxillary `11–17`, `21–27` and mandibular `31–37`, `41–47`
  - 2 gingival arches: `upper-gum` (`FMA59763`), `lower-gum` (`FMA59764`)
  - 3 craniofacial bone structures: `right-maxilla` (`FMA53649`), `left-maxilla` (`FMA53650`), `mandible` (`FMA52748`)
- **File Size & Inspected Geometry:** `1,518,540` bytes (`1,482.9 KB`), GLB v2, uncompressed buffers (`extensionsUsed: []`), 33 nodes / 33 meshes, `+X` patient left / `+Y` superior / `+Z` anterior, raw `scale: 0.025` (`1 mm = 0.025` raw units), raw all-33 bounds `[-1.33, -1.3965, -1.1772]` to `[1.33, 1.3965, 1.1772]` (size `[2.660, 2.793, 2.354]`), 28-tooth arch size `[1.640, 1.434, 1.425]`.
- **Share-Alike Notice:** `public/models/bodyparts3d/teeth.glb` and direct derivatives/screenshots of the BodyParts3D 3D meshes are distributed under `CC BY-SA 2.1 Japan`.

### 2. University of Dundee, School of Dentistry (29 Complementary Models)
> **3D tooth models © University of Dundee, School of Dentistry — licensed under Creative Commons Attribution (CC BY).**

- **Distribution Repository:** https://github.com/sameralseedbth-Dental/dental-3d-models  
- **Original Author:** University of Dundee, School of Dentistry (https://sketchfab.com/DundeeDental)  
- **License:** Creative Commons Attribution 4.0 International (`CC-BY-4.0` — http://creativecommons.org/licenses/by/4.0/)  
- **Role in App:** Complementary third molars (`18, 28, 38, 48`), maxillary first-molar variants (`Cusp of Carabelli`, `Two Root Canals`), and all 20 primary (deciduous) teeth (`51–85`), plus isolated cross-section studies.  
- **Modified:** No (stored verbatim as `.glb` with `KHR_draco_mesh_compression` and `EXT_texture_webp`)

### 3. NIH 3D / My Segmenter — Human Mandible (`mandible.glb`, Legacy Reference)
> **Mandible_Human Skeleton (3DPX-016800) © My Segmenter / NIH 3D — licensed under Creative Commons Attribution (CC BY 4.0).**

- **Source Entry:** https://3d.nih.gov/entries/3DPX-016800  
- **Direct File API:** https://3d.nih.gov/api/files/1058018 (`mandible-nih3d.glb`, stored locally as `public/models/atlas/mandible/mandible.glb`)  
- **Original Author / Submitter:** My Segmenter (`3DPX-016800`, NIH 3D Anatomy workflow, CT modality)  
- **License:** Creative Commons Attribution (`CC BY` — http://creativecommons.org/licenses/by/4.0/)  
- **Modified:** No (stored verbatim; note dark grey default material `grey_mat` `[0.20, 0.20, 0.20]` in GLB, tinted to cortical bone in viewer)

---

## Complete Asset Inventory (31 `.glb` Files)

All `WorldSize` values below are in raw GLB world units after applying node hierarchy transforms (`X × Y × Z`).

### Primary Unified Single-Donor Specimen (1)

| Local Path (`public/models/...`) | License | Size | Meshes | Total Vertices | Inspected `WorldSize` `[X, Y, Z]` | Orientation & Notes | Source |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- | :--- |
| `bodyparts3d/teeth.glb` | CC-BY-SA-2.1-JP | 1,482.9 KB (1,518,540 B) | 33 | 32,176 | `[2.660, 2.793, 2.354]` | `+Y` superior, `+Z` anterior, `+X` patient left; 28 permanent teeth + `upper-gum` + `lower-gum` + `right-maxilla` + `left-maxilla` + `mandible` | [OrganUI / BodyParts3D](https://github.com/organui/teeth-3d) |

### Jaw Structures (2)

| Local Path (`public/models/...`) | License | Size | Meshes | Vertices | Inspected `WorldSize` `[X, Y, Z]` | Orientation & Notes | Source |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- | :--- |
| `atlas/maxilla/maxilla_and_palatine.glb` | CC-BY-4.0 | 374.5 KB (383,524 B) | 24 | 28,578 | `[9.593, 7.590, 6.004]` | `+Y` superior, `+Z` anterior, `+X` patient left; multi-mesh (16 upper teeth + maxilla/palatine bones); Draco + WebP | [Sketchfab](https://sketchfab.com/3d-models/maxilla-and-palatine-15695c339e1743ae982879462280687b) |
| `atlas/mandible/mandible.glb` | CC-BY (4.0) | 4,129.2 KB (4,228,296 B) | 1 | 150,957 | `[112.247, 106.255, 80.672]` | `+Y` superior (condyles), `+Z` anterior (symphysis), mm units; single mesh `mandible`; uncompressed glTF | [NIH 3D 3DPX-016800](https://3d.nih.gov/entries/3DPX-016800) |

### Permanent Individual Teeth & Variants (18)

| Local Path (`public/models/...`) | License | Size | Meshes | Vertices | Inspected `WorldSize` `[X, Y, Z]` | Crown/Root (`Y`) & Notes | Source |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- | :--- |
| `atlas/individual-teeth/maxillary_left_central_incisor.glb` | CC-BY-4.0 | 12.8 KB (13,132 B) | 1 | 249 | `[0.318, 0.872, 0.362]` | Crown `-Y`, Root `+Y`; arch-aligned (`+Z` labial) | [Sketchfab](https://sketchfab.com/3d-models/maxillary-left-central-incisor-c8a7c2d9280d4c92bc651cfa1459866a) |
| `atlas/individual-teeth/maxillary_lateral_incisor.glb` | CC-BY-4.0 | 12.7 KB (12,972 B) | 1 | 241 | `[0.310, 0.882, 0.348]` | Crown `-Y`, Root `+Y`; arch-aligned | [Sketchfab](https://sketchfab.com/3d-models/maxillary-lateral-incisor-5e89ddbfc6454e2e8e09c645574b8932) |
| `atlas/individual-teeth/maxillary_canine.glb` | CC-BY-4.0 | 9.9 KB (10,088 B) | 1 | 220 | `[0.278, 0.915, 0.375]` | Crown `-Y`, Root `+Y`; arch-aligned | [Sketchfab](https://sketchfab.com/3d-models/maxillary-canine-bd930c9b9da14f2a9a8c9b130b0e08a2) |
| `atlas/individual-teeth/maxillary_first_premolar.glb` | CC-BY-4.0 | 11.8 KB (12,040 B) | 1 | 367 | `[0.394, 0.860, 0.312]` | Crown `-Y`, Root `+Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/maxillary-first-premolar-f9b48a29d34f4923b683433f030c5c70) |
| `atlas/individual-teeth/maxillary_second_premolar.glb` | CC-BY-4.0 | 13.8 KB (14,140 B) | 1 | 282 | `[0.395, 0.854, 0.331]` | Crown `-Y`, Root `+Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/maxillary-second-premolar-69f3142830064588b000b04bea0ee09f) |
| `atlas/individual-teeth/maxillary_first_molar.glb` | CC-BY-4.0 | 18.3 KB (18,736 B) | 1 | 531 | `[0.451, 0.777, 0.430]` | Crown `-Y`, Root `+Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/maxillary-first-molar-e719a474ef7e4bd7abec508f85f1e984) |
| `atlas/individual-teeth/maxillary_second_molar.glb` | CC-BY-4.0 | 13.2 KB (13,536 B) | 1 | 503 | `[0.928, 1.580, 0.851]` | Crown `-Y`, Root `+Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/maxillary-second-molar-e035713849d1438791306e25235ac452) |
| `atlas/individual-teeth/maxillary_third_molar.glb` | CC-BY-4.0 | 12.4 KB (12,728 B) | 1 | 475 | `[1.045, 1.704, 1.214]` | Crown `-Y`, Root `+Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/maxillary-third-molar-1b3c50ded70c4b6297d4526a733a9cf1) |
| `atlas/individual-teeth/maxillary_first_molar_with_cusp_of_carabelli.glb` | CC-BY-4.0 | 26.3 KB (26,964 B) | 3 | 1,364 | `[0.403, 0.781, 0.469]` | **Inverted in GLB (`Crown +Y`, `Root -Y`)** due to `180°` Z flip in source root node; requires `rotZ = π` to align with arch | [Sketchfab](https://sketchfab.com/3d-models/maxillary-first-molar-with-cusp-of-carabelli-9117c7a9bf0848f29bc4e85931697e7b) |
| `atlas/individual-teeth/maxillary_first_molar_with_two_root_canals.glb` | CC-BY-4.0 | 11.5 KB (11,732 B) | 3 | 1,229 | `[1.513, 2.956, 1.704]` | **Inverted in GLB (`Crown +Y`, `Root -Y`)** due to `180°` Z flip in source root node; translucent shell + red canal meshes | [Sketchfab](https://sketchfab.com/3d-models/maxillary-first-molar-with-two-root-canals-9481d0b5150b44f2bfbbb53b688cdf87) |
| `atlas/individual-teeth/mandibular_left_central_incisor.glb` | CC-BY-4.0 | 9.8 KB (10,064 B) | 1 | 223 | `[0.238, 0.889, 0.380]` | Crown `+Y`, Root `-Y`; arch-aligned (`+Z` labial) | [Sketchfab](https://sketchfab.com/3d-models/mandibular-left-central-incisor-90dcbf474e5a4d97b8783b7eb2b9c4b7) |
| `atlas/individual-teeth/mandibular_left_lateral_incisor.glb` | CC-BY-4.0 | 9.3 KB (9,508 B) | 1 | 203 | `[0.239, 0.885, 0.394]` | Crown `+Y`, Root `-Y`; arch-aligned | [Sketchfab](https://sketchfab.com/3d-models/mandibular-left-lateral-incisor-00fa4f74e10b4769830bf60469c65e27) |
| `atlas/individual-teeth/mandibular_left_canine.glb` | CC-BY-4.0 | 13.1 KB (13,400 B) | 1 | 251 | `[0.263, 0.901, 0.335]` | Crown `+Y`, Root `-Y`; arch-aligned | [Sketchfab](https://sketchfab.com/3d-models/mandibular-left-canine-1082011ab5aa46bb96b2af6a02a4ec0c) |
| `atlas/individual-teeth/mandibular_first_premolar.glb` | CC-BY-4.0 | 12.8 KB (13,108 B) | 1 | 265 | `[0.339, 0.878, 0.331]` | Crown `+Y`, Root `-Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/mandibular-first-premolar-935637a703dc49eb9eeec9b15a8a5c4c) |
| `atlas/individual-teeth/mandibular_left_second_premolar.glb` | CC-BY-4.0 | 9.9 KB (10,140 B) | 1 | 277 | `[0.754, 1.918, 0.679]` | Crown `+Y`, Root `-Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/mandibular-left-second-premolar-fe59fe04725446479bc1115bb12d0ad8) |
| `atlas/individual-teeth/mandibular_first_molar.glb` | CC-BY-4.0 | 13.5 KB (13,860 B) | 1 | 512 | `[1.346, 1.974, 1.650]` | Crown `+Y`, Root `-Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/mandibular-first-molar-e1c919d6603846eca873154eeededdd6) |
| `atlas/individual-teeth/mandibular_second_molar.glb` | CC-BY-4.0 | 17.0 KB (17,376 B) | 1 | 433 | `[0.961, 1.770, 0.957]` | Crown `+Y`, Root `-Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/mandibular-second-molar-b77dcbc5052e4740b87cdb1964649742) |
| `atlas/individual-teeth/mandibular_third_molar.glb` | CC-BY-4.0 | 17.1 KB (17,468 B) | 1 | 462 | `[1.179, 1.632, 1.423]` | Crown `+Y`, Root `-Y`; arch-aligned (`+X` buccal) | [Sketchfab](https://sketchfab.com/3d-models/mandibular-third-molar-561bb06b3b084b84978163906de1c2b5) |

### Primary (Deciduous) Teeth (10)

| Local Path (`public/models/...`) | License | Size | Meshes | Vertices | Inspected `WorldSize` `[X, Y, Z]` | Crown/Root (`Y`) & Notes | Source |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- | :--- |
| `atlas/primary-teeth/primary_upper_left_central_incisor_fdi_61.glb` | CC-BY-4.0 | 10.6 KB (10,844 B) | 1 | 231 | `[3.644, 7.355, 3.263]` | Crown `-Y`, Root `+Y`; `Node[0]` yaw `-64.9°` | [Sketchfab](https://sketchfab.com/3d-models/primary-upper-left-central-incisor-fdi-61-608b92d539504e7c849b0bb5096301a1) |
| `atlas/primary-teeth/primary_upper_left_lateral_incisor_fdi_62.glb` | CC-BY-4.0 | 39.7 KB (40,612 B) | 2 | 2,247 | `[2.789, 6.553, 2.840]` | Crown `-Y`, Root `+Y`; `Node[0]` yaw `-48.2°` | [Sketchfab](https://sketchfab.com/3d-models/primary-upper-left-lateral-incisor-fdi-62-81ff650c0fe14c308c13fc3b4ffd7dc5) |
| `atlas/primary-teeth/primary_upper_left_canine_fdi_63.glb` | CC-BY-4.0 | 12.9 KB (13,184 B) | 1 | 199 | `[4.366, 10.473, 4.285]` | Crown `-Y`, Root `+Y`; `Node[0]` yaw `-54.5°` | [Sketchfab](https://sketchfab.com/3d-models/primary-upper-left-canine-fdi-63-905b91b732504abc8e0923c70cbe7efa) |
| `atlas/primary-teeth/primary_upper_left_first_molar_fdi_64.glb` | CC-BY-4.0 | 119.7 KB (122,580 B) | 6 | 8,002 | `[7.764, 8.973, 7.634]` | Crown `-Y`, Root `+Y`; `Node[0]` yaw `-52.5°`; 6 root/crown sub-meshes | [Sketchfab](https://sketchfab.com/3d-models/primary-upper-left-first-molar-fdi-64-3a097dbbf59b45e380452cc473c1136f) |
| `atlas/primary-teeth/primary_upper_left_second_molar_fdi_65.glb` | CC-BY-4.0 | 126.5 KB (129,504 B) | 6 | 8,408 | `[8.833, 9.866, 9.482]` | Crown `-Y`, Root `+Y`; `Node[0]` yaw `-47.4°`; 6 root/crown sub-meshes | [Sketchfab](https://sketchfab.com/3d-models/primary-upper-left-second-molar-fdi-65-2a1f94a0b3c14ffea25adba6c4ad0c21) |
| `atlas/primary-teeth/primary_lower_left_central_incisor_fdi_71.glb` | CC-BY-4.0 | 9.0 KB (9,176 B) | 1 | 187 | `[2.168, 6.044, 2.171]` | Crown `+Y`, Root `-Y`; `Node[0]` yaw `-43.8°` | [Sketchfab](https://sketchfab.com/3d-models/primary-lower-left-central-incisor-fdi-71-14f64de96c2b40bebaceb04ff582686f) |
| `atlas/primary-teeth/primary_lower_left_lateral_incisor_fdi_72.glb` | CC-BY-4.0 | 3.7 KB (3,756 B) | 1 | 157 | `[2.507, 6.288, 2.240]` | Crown `+Y`, Root `-Y`; `Node[0]` yaw `-29.3°` | [Sketchfab](https://sketchfab.com/3d-models/primary-lower-left-lateral-incisor-fdi-72-5db37732979d42858a63835c448ae938) |
| `atlas/primary-teeth/primary_lower_left_canine_fdi_73.glb` | CC-BY-4.0 | 3.8 KB (3,852 B) | 1 | 172 | `[2.907, 7.312, 2.859]` | Crown `+Y`, Root `-Y`; `Node[0]` yaw `-71.0°` | [Sketchfab](https://sketchfab.com/3d-models/primary-lower-left-canine-fdi-73-7af5b4caf60f4453a4142b6845b9d898) |
| `atlas/primary-teeth/primary_lower_left_first_molar_fdi_74.glb` | CC-BY-4.0 | 135.2 KB (138,412 B) | 6 | 15,824 | `[6.772, 7.983, 6.262]` | Crown `+Y`, Root `-Y`; `Node[0]` yaw `-57.6°`; 6 sub-meshes | [Sketchfab](https://sketchfab.com/3d-models/primary-lower-left-first-molar-fdi-74-4b693b87f0504c5c8b507bf4b9360ad0) |
| `atlas/primary-teeth/primary_lower_left_second_molar_fdi_75.glb` | CC-BY-4.0 | 97.4 KB (99,760 B) | 4 | 6,323 | `[8.056, 9.527, 8.819]` | Crown `+Y`, Root `-Y`; **`Node[0]` yaw `+147.1°` (~200° rotated vs `74`)**; corrected in `dental3dManifest.ts` | [Sketchfab](https://sketchfab.com/3d-models/primary-lower-left-second-molar-fdi-75-3499c29351e94e96b7b5983ab4bc1a23) |
