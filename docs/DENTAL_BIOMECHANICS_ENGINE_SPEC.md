# Dental Biomechanics Engine Specification

> **Authoritative Clinical & Mathematical Spec:** This document defines the exact coordinate systems, anatomical proportions, equations, thresholds, and edge cases to implement in `src/engine/`. All units are standard clinical units ($\text{mm}$, degrees $^\circ$, centinewtons $\text{cN}$, $\text{cN}\cdot\text{mm}$).

---

## Global Conventions

- **Precision & Stability:** Clamp all slider inputs before computing. Guard every denominator against division by zero (use $\epsilon = 10^{-4}$).
- **SVG Coordinate Mapping:** Keep all biomechanical math in **anatomical millimeters** (right-handed or clearly documented clinical axes), and convert to SVG viewport pixels only inside `src/anatomy/` via a pure `mmToPx()` scale function.
- **Teaching Model Disclaimer:** Constants below represent well-established average adult anatomical values from orthodontic and prosthodontic literature (Proffit, Burstone, Okeson, Hanau) simplified for real-time 2D educational clarity.

---

## Module 1: Bracket Live — Orthodontic Force & Tooth Movement

### 1.1 Anatomical Coordinate System (Sagittal Cross-Section)
Place the origin $(0, 0)$ at the **cementoenamel junction (CEJ)** along the long axis of a maxillary central incisor:
- $+x$: Palatal / Lingual direction (direction of retraction force when pushing/pulling lingually)
- $-x$: Labial / Buccal direction (bracket sits on the labial surface)
- $+y$: Apical direction (toward the root apex)
- $-y$: Coronal / Incisal direction (toward the incisal edge)

**Standard Tooth Constants (Maxillary Central Incisor):**
- Crown height: $L_c = 10.5\text{ mm}$ (incisal edge at $y = -10.5\text{ mm}$)
- Root length: $L_r = 13.0\text{ mm}$ (root apex at $y = +13.0\text{ mm}$)
- Bracket slot height: $y_{bracket} = -4.5\text{ mm}$ (4.5 mm coronal to CEJ, on labial face $x_{bracket} = -3.8\text{ mm}$)
- Healthy alveolar crest offset from CEJ: $y_{crest,0} = +1.5\text{ mm}$ (leaving $L_{emb,0} = 11.5\text{ mm}$ embedded root at $100\%$ bone height)

### 1.2 Inputs & Physiological Bounds

| Parameter | Symbol | Range | Default | Unit |
| :--- | :--- | :--- | :--- | :--- |
| Applied Force Magnitude | $F$ | $25 \text{ to } 200$ | $100$ | $\text{cN}$ |
| Force Vector Angle | $\theta$ | $-45 \text{ to } +45$ | $0$ | $^\circ$ ($-$ intrusive, $+$ extrusive) |
| Power-Arm / Hook Height | $d_{arm}$ | $0 \text{ to } 10$ | $0$ | $\text{mm}$ (apical from bracket slot) |
| Applied Bracket Couple (optional) | $M_c$ | $0 \text{ to } 1500$ | $0$ | $\text{cN}\cdot\text{mm}$ (counter-tipping torque) |
| Alveolar Bone Height | $B$ | $40 \text{ to } 100$ | $100$ | $\%$ of healthy support |
| Periodontal State | `state` | `'healthy' \| 'perio'` | `'healthy'` | preset switch (`perio` defaults $B = 55\%$) |

### 1.3 Center of Resistance ($C_{res}$) with Alveolar Bone Loss
For a parabolic single-rooted tooth, $C_{res}$ sits approximately **38% of the embedded root length** apical to the alveolar crest:

$$L_{emb} = L_{emb,0} \times \frac{B}{100}$$

$$y_{crest} = L_r - L_{emb}$$

$$y_{Cres} = y_{crest} + 0.38 \times L_{emb}$$

**Clinical Verification Check:**
- At $B = 100\%$: $L_{emb} = 11.5\text{ mm}$, $y_{crest} = 1.5\text{ mm}$, $y_{Cres} = 1.5 + 4.37 = +5.87\text{ mm}$ apical to CEJ. Distance from bracket ($y_{bracket} = -4.5$) to $C_{res}$ is $d_0 = 10.37\text{ mm}$.
- At $B = 50\%$: $L_{emb} = 5.75\text{ mm}$, $y_{crest} = 7.25\text{ mm}$, $y_{Cres} = 7.25 + 2.185 = +9.435\text{ mm}$ apical to CEJ. $C_{res}$ shifted **3.57 mm apically**, increasing the bracket-to-$C_{res}$ lever arm to $d_0 = 13.94\text{ mm}$ (+34% tipping moment for the exact same force!).

### 1.4 Force System, Moments & Effective $M/F$ Ratio
Point of force application along the tooth axis (using power-arm hook extending apically from bracket):

$$y_{app} = y_{bracket} + d_{arm}$$

Horizontal (retraction/tipping) and vertical (intrusive/extrusive) force components:

$$F_x = F \cdot \cos(\theta), \qquad F_y = -F \cdot \sin(\theta)$$

(where negative $F_y$ = intrusive force toward $+y$? Keep sign consistent: let $\theta < 0$ be intrusive, meaning force points apically toward $+y$, so $F_{apical} = -F \cdot \sin(\theta)$).

Moment arm from point of force application to $C_{res}$:

$$d_{eff} = y_{Cres} - y_{app}$$

Tipping moment created by the force about $C_{res}$:

$$M_F = F_x \times d_{eff}$$

Equivalent counter-moment from power-arm shift + bracket wire couple:
To let students see the classical orthodontic $M/F$ ratio cleanly, express the **applied counter-moment equivalent** referenced to the bracket slot:

$$M_{applied} = M_c + F_x \times d_{arm}$$

$$\text{Effective } \frac{M}{F} = \frac{M_{applied}}{F_x} \quad (\text{mm})$$

And the **net moment at $C_{res}$**:

$$M_{net} = F_x \times (y_{Cres} - y_{bracket}) - M_{applied} = F_x \times d_{eff} - M_c$$

### 1.5 Center of Rotation ($C_{rot}$) & Movement Classification
Using the radius of gyration of the embedded PDL/root ($k \approx 0.29 \times L_{emb}$, Burstone's parabolic root approximation):

$$\Delta y_{Crot} = y_{Crot} - y_{Cres} = \frac{k^2}{\frac{M_{net}}{F_x}} \quad \text{when } \left|\frac{M_{net}}{F_x}\right| > 0.25\text{ mm}$$

When $\left|\frac{M_{net}}{F_x}\right| \le 0.25\text{ mm}$, $C_{rot} \to \infty$ (**Pure Bodily Translation**).

Define normalized moment ratio $\rho = \frac{M_{applied}}{F_x \cdot d_0}$ (where $d_0 = y_{Cres} - y_{bracket}$ is the bone-dependent translation threshold, $\approx 10.4\text{ mm}$ in healthy bone and $\approx 13.9\text{ mm}$ at $50\%$ bone):

| Condition on $\rho$ | Movement Type | $C_{rot}$ Visual Location | Clinical Meaning |
| :--- | :--- | :--- | :--- |
| $\rho < 0.35$ | **Uncontrolled Tipping** | Slightly apical to $C_{res}$ | Crown moves lingually, root apex kicks labially; high stress peaks at crest & apex |
| $0.35 \le \rho < 0.85$ | **Controlled Tipping** | Near the root apex ($y \approx L_r$) | Crown tips lingually while root apex stays stationary |
| $0.85 \le \rho \le 1.15$ | **Bodily Translation** | At infinity ($\infty$ badge) | Uniform PDL compression on lingual side, uniform tension on labial side |
| $\rho > 1.15$ | **Root Torque** | Near bracket / incisal edge | Crown stays anchored while root apex moves lingually |

### 1.6 PDL Stress Map & Hyalinization Risk
Sample 16 points $y_i \in [y_{crest}, L_r]$ along the lingual ($+x$) and labial ($-x$) root surfaces.
Normalized stress at depth $y_i$ combines translation stress + rotational bending stress:

$$\sigma(y_i) = \frac{F_x}{A_{PDL}} + \frac{M_{net} \cdot (y_{Cres} - y_i)}{I_{PDL}}$$

where effective PDL area scales with bone support: $A_{PDL} = A_0 \cdot (B / 100)^{1.2}$ ($A_0 = 1.2\text{ cm}^2$ for a maxillary central incisor) and $I_{PDL} = A_{PDL} \cdot k^2$.
- Positive $\sigma$ on the lingual side = **Compression** (warm coral/red `#E85D4A`).
- Negative $\sigma$ on the lingual side = **Tension** (cool cyan/blue `#38BDF8`).
- **Clinical Stress Thresholds (Peak Compressive Stress):**
  - $< 15\text{ cN/cm}^2$: Light / Sub-optimal
  - $15\text{–}80\text{ cN/cm}^2$: Optimal Orthodontic Zone (green/emerald)
  - $80\text{–}140\text{ cN/cm}^2$: Heavy Force — Hyalinization Caution (amber)
  - $> 140\text{ cN/cm}^2$: Excessive — High Hyalinization & Root Resorption Risk (red)

---

## Module 2: Jaw Live — TMJ & Mandibular Kinematics

### 2.1 Anatomical Coordinate System (Sagittal View, Facing Left)
Place the origin $(0, 0)$ at the **Centric Relation (CR) condylar center** inside the glenoid fossa:
- $-x$: Anterior (toward the nose/incisors)
- $+x$: Posterior (toward the ear/external auditory meatus)
- $+y$: Inferior (downward opening)
- $-y$: Superior (cranial)

**Standard Mandibular Constants:**
- Condyle-to-lower-incisor vector at closed rest (ICP): $\vec{r}_{inc} = (-88\text{ mm}, +42\text{ mm})$ (diagonal length $R_{mand} \approx 97.5\text{ mm}$)
- Articular eminence path $y_{em}(t)$ as a function of anterior translation $t \in [0, 15]\text{ mm}$:
  $$y_{em}(t) = H_{em} \cdot \left(0.5 - 0.5 \cos\left(\frac{\pi \cdot t}{13.0}\right)\right)$$
  where eminence height $H_{em} = 7.5\text{ mm}$ (smooth sigmoidal slope peaking at $t = 13\text{ mm}$, slight anterior crest flatten to $15\text{ mm}$).

### 2.2 Inputs & Physiological Bounds

| Parameter | Symbol | Range | Default | Unit |
| :--- | :--- | :--- | :--- | :--- |
| Opening Rotation Angle | $\alpha$ | $0 \text{ to } 34$ | $0$ | $^\circ$ |
| Anterior Condylar Translation | $T_x$ | $0 \text{ to } 15$ | auto-coupled | $\text{mm}$ |
| Protrusion / Retrusion Offset | $P_{off}$ | $-1 \text{ to } +8$ | $0$ | $\text{mm}$ |
| Masseter Activation | $E_{mass}$ | $0 \text{ to } 100$ | $20$ | $\%$ |
| Temporalis Activation | $E_{temp}$ | $0 \text{ to } 100$ | $15$ | $\%$ |
| Lateral Pterygoid Activation | $E_{latP}$ | $0 \text{ to } 100$ | $10$ | $\%$ |
| TMJ Disc State | `discState` | `'healthy' \| 'ddwr' \| 'closed_lock'` | `'healthy'` | State Switch |

### 2.3 Two-Phase Rotation + Translation Coupling
In normal physiological opening (when translation is coupled to opening $\alpha$):
- **Phase 1 (Pure Hinge, $\alpha \in [0^\circ, 12^\circ]$):** $T_x = 0\text{ mm}$ (lower joint compartment rotation only; yields $\sim 0\text{–}20\text{ mm}$ interincisal opening).
- **Phase 2 (Rotation + Translation, $\alpha \in (12^\circ, 34^\circ]$):**
  $$T_x(\alpha) = T_{max} \cdot \left(\frac{\alpha - 12}{22}\right)^{1.15}$$
  where $T_{max} = 14.5\text{ mm}$ in `'healthy'` and `'ddwr'`, but **capped at $T_{max} = 3.0\text{ mm}$** (and $\alpha_{max} = 16^\circ$) in `'closed_lock'`.

### 2.4 Rigid-Body Incisor Position & Interincisal Opening
Given condylar center $(c_x, c_y) = (-(T_x + P_{off}),\; y_{em}(T_x + P_{off}))$ and rotation $\alpha$ (radians, opening counter-clockwise when facing left):

$$x_{inc} = c_x + r_x \cos\alpha - r_y \sin\alpha$$

$$y_{inc} = c_y + r_x \sin\alpha + r_y \cos\alpha$$

Interincisal opening (Euclidean distance between resting maxillary incisal reference and current mandibular incisor position, minus normal $2\text{ mm}$ vertical overbite clearance):

$$MIO = \max\left(0,\; \sqrt{(x_{inc} - x_{inc,0})^2 + (y_{inc} - y_{inc,0})^2}\right)$$

**Rotation vs. Translation Percentage Split:**
- Hinge contribution: $MIO_{rot} = 2 R_{mand} \sin(\alpha / 2)$
- Slide contribution: $MIO_{trans} = \sqrt{T_x^2 + y_{em}(T_x)^2}$
- Display percentages: $\%\text{ Hinge} = \frac{MIO_{rot}}{MIO_{rot} + MIO_{trans}} \times 100$, $\%\text{ Slide} = 100 - \%\text{ Hinge}$.

### 2.5 Articular Disc State Machine
Track disc relative angle $\phi_{disc}$ (relative to condylar head, where $0^\circ$ = intermediate zone centered on anterior-superior condyle):
1. **Healthy Disc (`'healthy'`):** $\phi_{disc} \approx 0^\circ$ smoothly throughout opening; retrodiscal lamina stretches smoothly as $T_x$ increases.
2. **Disc Displacement with Reduction (`'ddwr'`):**
   - For $MIO < 20\text{ mm}$: Disc is anteriorly displaced ($\phi_{disc} = -38^\circ$, posterior band sits anterior to condyle).
   - At $MIO \in [20, 23]\text{ mm}$: Rapid snap recapture ($\phi_{disc}$ transitions from $-38^\circ \to 0^\circ$), triggering a **visual "CLICK — Disc Recaptured" pulse** on the canvas and a brief lateral/sagittal deflection blip on Posselt's trace.
   - For $MIO > 23\text{ mm}$: Disc rides normally on the condyle through full opening ($\sim 46\text{ mm}$).
3. **Closed Lock (`'closed_lock'`):**
   - Disc remains anteriorly displaced and folded ($\phi_{disc} = -45^\circ$ to $-55^\circ$) throughout opening.
   - Mechanically blocks condylar translation at $T_x \le 3.0\text{ mm}$, restricting maximum interincisal opening to $\sim 24\text{–}27\text{ mm}$ with $>85\%$ hinge dominance.

### 2.6 Posselt's Envelope of Motion (Sagittal Inset)
Render the canonical 2D sagittal border envelope in millimeter coordinates relative to ICP $(0, 0)$:
- **ICP (Intercuspal Position):** $(0, 0)$
- **CR (Centric Relation / Retruded Contact):** $(+1.0, +0.5)$
- **End of Pure Hinge Arc (H):** $(+4.5, +21.0)$ (circular arc from CR)
- **Maximal Opening (MO):** $(+14.0, +48.0)$ (arc from H)
- **Edge-to-Edge (E):** $(-2.5, +3.0)$
- **Maximal Protrusion (MP):** $(-8.5, +1.5)$
- **Anterior Border Curve:** Smooth cubic Bezier from MP $(-8.5, +1.5)$ to MO $(+14.0, +48.0)$.
Plot the live lower incisor point $(x_{inc} - x_{inc,0},\; y_{inc} - y_{inc,0})$ as an illuminated amber beacon inside the envelope.

### 2.7 On-Device MediaPipe Face Landmarker Mapping (Optional)
- Use facial landmarks: Upper lip inner center (`13`), Lower lip inner center (`14`), Nose tip (`1`), Chin menton (`152`), Left/Right outer eye corners (`33`, `263`) for scale-invariant Inter-Ocular Distance (`IOD`).
- Raw normalized aperture: $a_{raw} = \frac{\|\text{p}_{14} - \text{p}_{13}\|}{\text{IOD}}$.
- Calibrate closed-mouth baseline $a_0$ (default $0.04$, user can click "Calibrate Closed") and max open $a_{max} \approx 0.48$.
- Apply Exponential Moving Average (EMA, $\beta = 0.25$) or One-Euro filter to prevent jitter, then map $[0, 1] \to \alpha \in [0^\circ, 34^\circ]$ (respecting `closed_lock` cap).

---

## Module 3: Occlusion Live — Hanau's Quint & Prosthodontic Articulator

### 3.1 Mathematical Formulation (Thielemann's Equation of Hanau's Quint)
Hanau's Five Factors of Balanced Articulation:
1. **Condylar Guidance ($CG$):** $20^\circ\text{–}50^\circ$ (default $30^\circ$) — patient fixed anatomical factor.
2. **Incisal Guidance ($IG$):** $0^\circ\text{–}45^\circ$ (default $20^\circ$) — clinician controlled.
3. **Plane of Occlusion ($OP$):** $-5^\circ\text{ to }+15^\circ$ (default $8^\circ$) — clinician controlled.
4. **Posterior Cusp Inclination ($CH$):** $0^\circ\text{–}33^\circ$ (default $20^\circ$) — clinician controlled.
5. **Compensating Curve of Spee ($CS$):** $0\text{–}4\text{ mm}$ depth (default $1.5\text{ mm}$, equivalent angular contribution $\theta_{CS} \approx 4.5 \times CS$ degrees) — clinician controlled.

**Thielemann's Balance Relation:**

$$\text{Effective Posterior Separation Angle } \Delta\theta = \underbrace{\left(0.55 \cdot CG + 0.45 \cdot IG\right)}_{\text{Guiding Determinants}} - \underbrace{\left(CH + 0.7 \cdot OP + 4.5 \cdot CS\right)}_{\text{Compensating Determinants}}$$

### 3.2 Protrusive Sweep Kinematics & Christensen's Phenomenon
Let protrusive sweep parameter $p \in [0, 1]$ correspond to $s = 6.0 \cdot p\text{ mm}$ of anterior mandibular translation:
- Condylar pin translates anteriorly by $s$ and inferiorly by $s \tan(CG)$.
- Lower incisal edge translates anteriorly by $s$ and inferiorly by $s \tan(IG)$.
- At the second molar position (approx. $60\%$ of the distance from incisor to condyle), the **mandibular posterior drop** is:
  $$y_{drop}(s) = s \cdot \left(0.55 \tan(CG) + 0.45 \tan(IG)\right)$$
- The **effective posterior cusp + curve + occlusal plane rise** is:
  $$y_{rise}(s) = s \cdot \tan\left(\max(0^\circ,\; CH + 0.7 \cdot OP + 4.5 \cdot CS)\right)$$
- **Posterior Disclusion Clearance (Christensen's Wedge Gap in mm):**
  $$\text{Clearance} = y_{drop}(s) - y_{rise}(s)$$

### 3.3 Occlusal Scheme Evaluation Rules

| Occlusal Scheme | Clinical Goal in Excursion ($p > 0.1$) | Status Evaluation |
| :--- | :--- | :--- |
| **Canine-Guided Occlusion** | Immediate posterior disclusion ($\text{Clearance} \ge 0.8\text{ mm}$ at full excursion) | **Optimal** if $\text{Clearance} \ge 0.8\text{ mm}$; **Interference Warning** if $\text{Clearance} \le 0.05\text{ mm}$ |
| **Group Function** | Controlled working-side sharing, non-working clearance ($\text{Clearance} \in [0.2, 1.2]\text{ mm}$) | **Optimal** if $0.2 \le \text{Clearance} \le 1.2\text{ mm}$; **Interference** if $\text{Clearance} < 0\text{ mm}$ |
| **Bilateral Balanced Occlusion** | Simultaneous anterior + posterior gliding contact for complete denture stability ($\left|\text{Clearance}\right| \le 0.35\text{ mm}$) | **Balanced** if $\left|\text{Clearance}\right| \le 0.35\text{ mm}$; **Christensen Gap (Denture Tipping Risk)** if $\text{Clearance} > 0.35\text{ mm}$; **Posterior Interference** if $\text{Clearance} < -0.15\text{ mm}$ |

When $\text{Clearance} < -0.10\text{ mm}$, clamp the visual molar teeth from physically intersecting by lifting the anterior incisal guide slightly (simulating a real **posterior fulcrum interference**) and illuminate a pulsing coral/red **"Interference Contact"** marker at the colliding molar cusps!
