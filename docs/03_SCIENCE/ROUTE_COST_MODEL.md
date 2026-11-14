# Route Traversal Cost Model — ANGARAK (अंगारक)

> **Document ID**: `DOC-03-CST-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Mathematical Formulation & Algorithm Specification

---

## 1. General Traversal Cost Equation

The cost of traversing an edge between cell $u$ and neighbor cell $v$ on the terrain graph is formulated as a multi-criteria objective function:

$$\mathcal{C}(u, v) = w_d \cdot D(u, v) + w_s \cdot \mathcal{S}(u, v) + w_h \cdot \mathcal{H}(v) + w_u \cdot \mathcal{U}(v)$$

```mermaid
flowchart LR
    Cost["Total Edge Cost C(u, v)"]
    Cost --> D["Distance: wd * D"]
    Cost --> S["Slope Penalty: ws * S"]
    Cost --> H["Hazard Penalty: wh * H"]
    Cost --> U["Uncertainty Penalty: wu * U"]
```

### Epistemic Status of Variables:
- $D(u, v)$ `[DERIVED]`: 3D Euclidean step distance (meters).
- $\mathcal{S}(u, v)$ `[DERIVED]`: Biomechanical slope penalty.
- $\mathcal{H}(v)$ `[DERIVED]`: Local terrain roughness / hazard index.
- $\mathcal{U}(v)$ `[DERIVED]`: Categorical evidence uncertainty penalty from Evidence Mask.
- $w_d, w_s, w_h, w_u$ `[ASSUMED]`: User-configurable scenario weighting coefficients.

---

## 2. Formulation of Cost Components

### 2.1 3D Step Distance ($D$)
$$D(u, v) = \sqrt{\Delta x^2 + \Delta y^2 + (z_v - z_u)^2}$$
For a regular grid with spacing $\Delta$:
- Orthogonal neighbor: $\sqrt{\Delta^2 + (z_v - z_u)^2}$
- Diagonal neighbor: $\sqrt{2\Delta^2 + (z_v - z_u)^2}$

### 2.2 Biomechanical Slope Penalty ($\mathcal{S}$)
Human biomechanics under $0.38g$ gravity in pressurized EVA suits exhibit sharp metabolic increases as slope climbs beyond $10^\circ$, with an operational safety limit around $15^\circ\text{–}20^\circ$ and absolute physical unassisted climb limits around $25^\circ\text{–}30^\circ$.

$$\mathcal{S}(u, v) = \begin{cases}
0 & \text{if } \theta \le \theta_{\text{flat}} \quad (\theta_{\text{flat}} = 5^\circ) \\
\left(\frac{\theta - \theta_{\text{flat}}}{\theta_{\text{limit}} - \theta_{\text{flat}}}\right)^2 & \text{if } \theta_{\text{flat}} < \theta \le \theta_{\text{limit}} \quad (\theta_{\text{limit}} = 15^\circ) \\
10 \cdot \left(\frac{\theta}{\theta_{\text{limit}}}\right)^3 & \text{if } \theta_{\text{limit}} < \theta \le \theta_{\text{max}} \quad (\theta_{\text{max}} = 25^\circ) \\
+\infty & \text{if } \theta > \theta_{\text{max}} \quad (\text{Impassable scarp})
\end{cases}$$

### 2.3 Sourced Terrain Hazard Index ($\mathcal{H}$)
Computed from local terrain roughness (standard deviation of elevation within a $3 \times 3$ window) or Terrain Ruggedness Index (TRI):
$$\mathcal{H}(v) = \frac{\text{TRI}(v)}{\text{TRI}_{\text{nominal}}}$$

### 2.4 Evidence Uncertainty Cost ($\mathcal{U}$)
Values mapped directly from the Terrain Evidence Mask:
$$\mathcal{U}(v) = \begin{cases}
0 & \text{Grade 0: HiRISE Stereo DTM} \\
1 & \text{Grade 1: CTX Stereo DTM} \\
3 & \text{Grade 2: HRSC Regional DTM} \\
8 & \text{Grade 3: MOLA Altimetry Baseline / Void}
\end{cases}$$

---

## 3. Weight Presets & User Configuration

ANGARAK defines three provisional presets representing different operational EVA doctrines:

| Preset Name | $w_d$ (Distance) | $w_s$ (Slope) | $w_h$ (Hazard) | $w_u$ (Uncertainty) | Operational Doctrine |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Shortest Path** | $1.0$ | $0.0$ | $0.0$ | $0.0$ | Pure geometric Euclidean least-distance. Ignores slope and evidence. High risk. |
| **Lower-Slope** | $1.0$ | $6.0$ | $1.0$ | $1.0$ | Strongly avoids ascents, descents, and steep scarp slopes. Prioritizes flat benches. |
| **Balanced (Default)**| $1.0$ | $2.0$ | $1.0$ | $1.0$ | Balances distance against moderate slope penalties and avoids unmapped data voids. |

*DISCLAIMER: These presets are stated modelling assumptions and do not represent NASA-validated astronaut survival guarantees.*

