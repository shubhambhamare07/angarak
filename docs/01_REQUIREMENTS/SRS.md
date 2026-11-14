# Software Requirements Specification (SRS) — ANGARAK (अंगारक)

> **Document ID**: `DOC-01-SRS-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Systems Engineering Specification  
> **Standard**: Adapted from IEEE/ISO/IEC 29148:2018

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) delineates the complete functional, performance, scientific, and interface requirements for **ANGARAK**, an evidence-graded Martian exploration intelligence platform developed for the NASA Space Apps Challenge 2026.

### 1.2 Scope of the Software
ANGARAK provides an interactive 3D digital twin of Gale Crater (Mount Sharp / Aeolis Mons) on Mars, featuring:
1. Multi-resolution terrain visualization using authentic orbital elevation and imagery datasets.
2. A quantitative **Terrain Evidence Mask** conveying data provenance and spatial resolution.
3. An evidence-weighted $A^*$ pathfinding engine for simulated human Marswalks.
4. Reachability isochrone modeling for walk-back safety analysis.
5. **Curiosity Ground-Truth Replay** comparing algorithmic predictions against historical rover traverses.
6. A curated Science Target Explorer referencing authentic mission observations.

### 1.3 Definitions, Acronyms & Abbreviations
- **AOI**: Area of Interest (specifically Gale Crater / Lower Mount Sharp).
- **DEM / DTM**: Digital Elevation Model / Digital Terrain Model.
- **EVA**: Extravehicular Activity ("Marswalk").
- **HiRISE**: High Resolution Imaging Science Experiment ($0.25\text{–}1.0\text{ m/px}$).
- **CTX**: Context Camera ($5\text{–}6\text{ m/px}$ imagery, $18\text{–}24\text{ m/px}$ DTM).
- **HRSC**: High Resolution Stereo Camera ($12.5\text{–}50\text{ m/px}$).
- **MOLA**: Mars Orbiter Laser Altimeter ($463\text{ m/px}$ global grid).
- **MSL**: Mars Science Laboratory (*Curiosity* rover).
- **PDS**: NASA Planetary Data System.

---

## 2. Overall Description

### 2.1 Product Perspective
ANGARAK is a web-based, client-heavy spatial intelligence workstation. Scientific rasters and vector products are prepared offline in a Python-based processing pipeline, tiled into optimized formats (quantized-mesh terrain and XYZ/TMS raster tiles), and served statically to a React + CesiumJS frontend. Pathfinding and isochrone algorithms execute in client-side Web Workers.

```mermaid
flowchart LR
    subgraph Offline Pipeline [Python Science Pipeline]
        PDS["PDS / USGS Raw Data"] --> GDAL["GDAL/Rasterio Processing"]
        GDAL --> Tiles["Optimized Tilesets & JSON Grids"]
    end

    subgraph Client Application [React + CesiumJS Browser App]
        Tiles --> Cesium["CesiumJS 3D Mars Engine"]
        Tiles --> Worker["Web Worker A* Solver"]
        Worker --> UI["Interactive Mission UI"]
        Cesium --> UI
    end
```

### 2.2 User Classes and Characteristics
1. **Astronaut / Field Evaluator**: Requires rapid visual identification of traversable terrain, slope thresholds ($<15^\circ$), and unmapped blind spots.
2. **Flight Dynamics / EVA Officer**: Focuses on distance, elevation profiles, slope histograms, and walk-back margins.
3. **Planetary Science Evaluator**: Requires data provenance, instrument citations, and geological context.

### 2.3 Operating Environment
- Modern desktop web browser supporting WebGL 2.0 and WebAssembly (Chrome 110+, Edge 110+, Firefox 115+, Safari 17+).
- Minimum recommended hardware: 4-core CPU, 8 GB RAM, dedicated or modern integrated GPU.

---

## 3. System Features & Requirements Traceability

The detailed system requirements are organized into functional and non-functional specifications:
- [FUNCTIONAL_REQUIREMENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/01_REQUIREMENTS/FUNCTIONAL_REQUIREMENTS.md): Complete breakdown of features (FR-01 through FR-07).
- [NON_FUNCTIONAL_REQUIREMENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/01_REQUIREMENTS/NON_FUNCTIONAL_REQUIREMENTS.md): Performance, usability, reliability, and precision criteria.
- [USER_WORKFLOWS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/01_REQUIREMENTS/USER_WORKFLOWS.md): Detailed end-to-end mission planning flows.

