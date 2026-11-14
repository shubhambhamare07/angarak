# Project Risk Register — ANGARAK (अंगारक)

> **Document ID**: `DOC-08-RSK-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Project Risk Management & Mitigation

---

## 1. Risk Matrix & Severity Scale

Risk scores are evaluated as $\text{Risk Score} = \text{Probability (1–5)} \times \text{Impact (1–5)}$:
- **Low**: $1\text{–}6$
- **Medium**: $7\text{–}14$
- **High / Critical**: $15\text{–}25$

```mermaid
flowchart TD
    Identify["11 Mandated Project Risks Identified"] --> Score["Severity & Impact Scoring"]
    Score --> Mitigate["Codified Architectural & Process Mitigations"]
    Mitigate --> Monitor["Continuous Phase Gate Monitoring"]
```

---

## 2. Detailed Risk Ledger (11 Mandated Risk Vectors)

| Risk ID | Risk Vector | Prob (1-5) | Imp (1-5) | Score | Mitigation Strategy |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **RSK-01** | **Dataset Availability & Downtime**: NASA/USGS archive servers undergoing maintenance or throttling. | 3 | 4 | **12** | Mirror primary URLs with secondary PDS nodes (WUSTL, UA, USGS). Cache raw downloads in local `data/raw/` workspace immediately. |
| **RSK-02** | **DEM Download Size**: Full USGS Gale DEM v3 is $\sim 3.6\text{ GB}$, threatening bandwidth and memory limits. | 4 | 4 | **16** | Utilize GDAL `/vsicurl/` range requests or download only the $15 \times 15\text{ km}$ AOI extent rather than the full crater mosaic. |
| **RSK-03** | **Mars Coordinate & Datum Mismatches**: Mixing planetographic West with planetocentric East causing $3\text{–}5\text{ km}$ offsets. | 3 | 5 | **15** | Mandate IAU 2000 Mars Planetocentric East CRS in pipeline. Automate coordinate residual checks in [test_environment.py](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/tests/unit/test_environment.py). |
| **RSK-04** | **HiRISE Coverage Gaps**: HiRISE stereo DTMs do not cover 100% of the Gale Crater floor. | 5 | 3 | **15** | Architectural core feature: The Terrain Evidence Mask explicitly handles gaps by downgrading missing areas to Grade 1 (CTX) or Grade 2 (HRSC). |
| **RSK-05** | **Undocumented Endpoints**: PDS REST APIs changing parameters or returning 404s. | 3 | 3 | **9** | Avoid runtime API dependencies. Acquire static shapefiles and rasters during Phase 2 and package them locally. |
| **RSK-06** | **Asset Licensing Violations**: Using non-commercial or proprietary 3D models/textures. | 2 | 5 | **10** | Strict adherence to [AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md) Rule 19: Use only verified NASA 3D, Smithsonian 3D, CC0, or OFL assets cataloged in [ASSET_REGISTER.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/06_ASSETS/ASSET_REGISTER.md). |
| **RSK-07** | **Cesium Terrain Compatibility**: CesiumJS default WGS84 ellipsoid distorting Mars terrain meshes. | 2 | 5 | **10** | Explicitly initialize `Cesium.Ellipsoid` with IAU 2000 Mars semi-major/minor axes ($a=b=3396190\text{ m}, c=3376200\text{ m}$). |
| **RSK-08** | **Browser Performance Drops**: Heavy terrain meshes dropping frame rates below 45 FPS on lower-tier GPUs. | 3 | 4 | **12** | Restrict terrain tile loading to LOD 14; enforce strict LOD horizons; run pathfinding in Web Workers outside the render thread. |
| **RSK-09** | **Hackathon Deadline Compression**: Insufficient time to complete all complex features. | 3 | 4 | **12** | Strict 5-phase sequential lifecycle. Core MVP (Phases 1–3) established first; advanced features phased progressively. |
| **RSK-10** | **Scientific Overclaiming**: Claiming generated routes are "astronaut-safe" or "NASA-approved". | 2 | 5 | **10** | Codified in AGENTS.md Rules 8 & 9. Strict Epistemic Badges (`[ASSUMED]`, `[SIMULATED]`) on all route readouts. |
| **RSK-11** | **Scope Creep**: Attempting multi-site global Mars coverage or chatbot co-pilots. | 3 | 4 | **12** | Strict architectural scope bounding: Gale Crater Lower Mount Sharp AOI only; no generative chatbot features (AGENTS.md Rule 17). |

