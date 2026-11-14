# Terrain Evidence Model Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-03-EVD-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Scientific Algorithm Specification

---

## 1. The Need for Evidence-Graded Topography

Standard Digital Elevation Models (DEMs) represent terrain as continuous elevation grids without encoding the confidence or native resolution of the underlying instruments. In Gale Crater, composite datasets (such as the USGS Gale Merged DEM v3) seamlessly merge 1-meter HiRISE stereo models, 20-meter CTX DTMs, 50-meter HRSC rasters, and MOLA baselines.

While photogrammetrically blended, an interpolated cell in an HRSC region possesses fundamentally different uncertainty characteristics than a cell derived from sub-meter HiRISE stereo pairs.

> **Definition**: The **Terrain Evidence Mask** is a spatial categorical raster $\mathcal{E}(x, y) \in \{0, 1, 2, 3\}$ that quantifies the sensor lineage, spatial resolution, and elevation confidence of every cell in the study area.

---

## 2. Evidence Grading Scheme (Provisional Baseline)

```mermaid
flowchart TD
    G0["Grade 0: HiRISE Stereo DTM<br/>Resolution: 1.0 - 2.0 m/px<br/>Uncertainty Penalty: U = 0"]
    G1["Grade 1: CTX Stereogrammetry<br/>Resolution: ~18 - 24 m/px<br/>Uncertainty Penalty: U = 1"]
    G2["Grade 2: HRSC Regional DTM<br/>Resolution: ~50 - 100 m/px<br/>Uncertainty Penalty: U = 3"]
    G3["Grade 3: MOLA / Interpolated Void<br/>Resolution: ~463 m/px<br/>Uncertainty Penalty: U = 8"]
```

| Grade | Primary Instrument | Spacecraft | Native Resolution | Uncertainty Penalty ($\mathcal{U}$) | Scientific Interpretation |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **Grade 0** | **HiRISE Stereo DTM** | MRO | $1.0\text{–}2.0\text{ m/px}$ | $0$ | **Highest Confidence**: Sub-meter features, individual boulders $>1.5\text{ m}$, small fractures, and precise slopes directly resolved. |
| **Grade 1** | **CTX Stereo DTM** | MRO | $18\text{–}24\text{ m/px}$ | $1$ | **High Confidence**: Morphological slopes, large scarp faces, and broad ridges resolved. Sub-resolution boulders undetectable. |
| **Grade 2** | **HRSC Stereo DTM** | Mars Express | $50\text{–}100\text{ m/px}$ | $3$ | **Regional Confidence**: Broad crater topography resolved; micro-topography heavily smoothed or interpolated. |
| **Grade 3** | **MOLA / Void** | MGS | $463\text{ m/px}$ | $8$ | **Baseline / Unknown**: Sparse laser spots with regional bicubic interpolation. High hazard risk for pedestrian navigation. |

*NOTE: Grade definitions and uncertainty values are provisional engineering baselines and will be refined during Phase 2 upon physical inspection of source raster footprints.*

---

## 3. Mask Derivation Algorithm (Phase 2 Target)

The Evidence Mask raster is constructed by intersecting verified spatial footprint polygons $\mathcal{P}_i$ of the contributing instruments against the target AOI grid:

```mermaid
flowchart LR
    Init["Initialize Grid with Grade 3 (MOLA Default)"] --> HRSC["Burn HRSC Footprint Polygons (Set to Grade 2)"]
    HRSC --> CTX["Burn CTX Stereo Footprint Polygons (Set to Grade 1)"]
    CTX --> HiRISE["Burn HiRISE DTM Footprint Polygons (Set to Grade 0)"]
    HiRISE --> Export["Export Categorical Mask (Uint8 GeoTIFF)"]
```

### Mathematical Rule:
For every grid coordinate $(x, y)$:
$$\mathcal{E}(x, y) = \begin{cases}
0 & \text{if } (x, y) \in \mathcal{P}_{\text{HiRISE}} \\
1 & \text{if } (x, y) \in \mathcal{P}_{\text{CTX}} \land (x, y) \notin \mathcal{P}_{\text{HiRISE}} \\
2 & \text{if } (x, y) \in \mathcal{P}_{\text{HRSC}} \land (x, y) \notin (\mathcal{P}_{\text{HiRISE}} \cup \mathcal{P}_{\text{CTX}}) \\
3 & \text{otherwise}
\end{cases}$$

---

## 4. Integration with Pathfinding

When the route planning engine evaluates adjacent cell candidates, the uncertainty penalty $w_u \cdot \mathcal{U}(v)$ is added directly to the edge cost. 
- In flat terrain where slope costs are negligible, the algorithm naturally paths through Grade 0 (HiRISE) corridors.
- If a high-grade detour requires an excessive distance detour, the weighted cost function allows the user to balance detour length against map confidence.

