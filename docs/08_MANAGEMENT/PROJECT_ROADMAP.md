# Master Project Roadmap — ANGARAK (अंगारक)

> **Document ID**: `DOC-08-RDM-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Project Management & Governance

---

## 1. Five-Phase Sequential Lifecycle

ANGARAK is strictly governed by a sequential, five-phase development lifecycle. Advancement from one phase to the next requires satisfying formal phase gate criteria and receiving explicit human authorization.

```mermaid
gantt
    title ANGARAK Five-Phase Development Schedule
    dateFormat  YYYY-MM-DD
    section Phase 1
    Foundation, Architecture & Env Setup :done, p1, 2026-11-14, 1d
    section Phase 2
    Data Acquisition, Gale DEM & Processing :active, p2, after p1, 3d
    section Phase 3
    3D Mars Platform & Cesium Digital Twin :p3, after p2, 4d
    section Phase 4
    Route Engine, Ground-Truth & Mission HUD :p4, after p3, 4d
    section Phase 5
    Verification, UI Polish, Demo & Submission :p5, after p4, 3d
```

---

## 2. Phase Breakdown & Deliverables

### PHASE 1: Project Foundation & Architecture (CURRENT — AUTHORIZED & COMPLETED)
- Deliverables: Complete repository structure, 20 permanent agent rules ([AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md)), software requirements (SRS), system & scientific architecture, data/asset registers, environment audit, foundation dependencies, task/risk registers.
- Exit Condition: Stop completely and await explicit user approval.

### PHASE 2: Scientific Data Acquisition & Processing (PENDING AUTHORIZATION)
- Deliverables: Download verified Gale DEM v3 (AOI extent), acquire Curiosity traverse shapefiles, clip rasters, derive Horn multi-baseline slopes, construct Terrain Evidence Mask (Grades 0–3), export quantized-mesh terrain and flat binary cost grids, build SHA-256 provenance manifest.

### PHASE 3: 3D Mars Platform & Planetary Visualization (PLANNED)
- Deliverables: CesiumJS Mars viewer instantiation (IAU 2000 Mars triaxial ellipsoid), local Gale quantized-mesh streaming, HiRISE/CTX orthophoto draping, Terrain Evidence Mask overlay, interactive Terrain Inspector, Layer Control drawer.

### PHASE 4: Mission Intelligence & Route Planning Engine (PLANNED)
- Deliverables: Web Worker $A^*$ route planning engine, multi-criteria cost evaluation ($w_d, w_s, w_h, w_u$), interactive elevation and evidence profile chart, walk-back reachability isochrones (Dijkstra flood fill), Curiosity Ground-Truth Replay with Sol timeline scrubber, Science Target Explorer.

### PHASE 5: Validation, Audit & Submission Package (PLANNED)
- Deliverables: Mathematical optimality tests, coordinate residual checks against landmark ground truth, comprehensive data provenance audit, performance profiling ($\ge 45\text{ FPS}$), final demo video recording, presentation slide deck, NASA Space Apps submission text.

