# System Architecture Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-02-SYS-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: System Architecture Specification

---

## 1. High-Level Architecture Overview

ANGARAK implements a modern, decoupled architecture consisting of an **Offline Planetary Data Pipeline (Python)** and a **High-Performance Static Client Application (React + TypeScript + CesiumJS)**.

```mermaid
flowchart TB
    subgraph DataSources [NASA & Planetary Data Archives]
        USGS["USGS Astrogeology<br/>Gale DEM v3 (1m)"]
        HiRISE["HiRISE PDS Archive<br/>DTMs & RED Products"]
        CTX["CTX Beta Mosaics<br/>Murray Lab / PDS"]
        MSL["PDS Geosciences Node<br/>Curiosity Traverse Shapefiles"]
    end

    subgraph ScientificPipeline [Python Planetary Pipeline (Offline)]
        Ingest["1. Ingestion & Validation"]
        Align["2. Spatial Alignment & Clipping (AOI)"]
        SlopeEngine["3. Multi-Baseline Slope Derivation"]
        EvidenceGen["4. Evidence Mask Generation (Grades 0-3)"]
        Tiler["5. Quantized-Mesh & Tile Generation"]
        ManifestGen["6. Provenance Manifest Builder"]
    end

    subgraph StaticStorage [Static Asset Storage / Edge CDN]
        Tilesets["Terrain Quantized-Mesh Tilesets"]
        ImageryTiles["Orthophoto TMS/XYZ Tiles"]
        CostGrids["Pre-Computed Binary Cost Grids"]
        Manifests["JSON Metadata & Provenance Manifests"]
    end

    subgraph WebClient [Browser Single-Page Application]
        CesiumEngine["CesiumJS 3D Mars Engine<br/>(IAU Mars Ellipsoid)"]
        RouteWorker["Web Worker: A* Engine<br/>(Binary Heap / Typed Arrays)"]
        ZustandStore["Zustand State Manager"]
        ReactUI["React 18 Mission UI<br/>(Tailwind CSS / shadcn)"]
    end

    DataSources --> ScientificPipeline
    ScientificPipeline --> StaticStorage
    StaticStorage --> WebClient
```

---

## 2. Core Architectural Subsystems

### 2.1 Planetary Processing Pipeline (`pipeline/`)
- **Technology**: Python 3.12+, GDAL, Rasterio, NumPy, SciPy, Shapely, GeoPandas.
- **Role**: Handles raw data ingestion, CRS standardization (Mars IAU 2000), AOI clipping, multi-baseline slope computation, Evidence Mask generation, and export into browser-optimized quantized-mesh and binary cost formats.
- **Operational Boundary**: Strictly offline. No heavy GIS binaries or Python interpreters run in the user's browser.

### 2.2 3D Geospatial Engine (`src/cesium/`)
- **Technology**: CesiumJS 1.115+.
- **Configuration**: Customized Mars triaxial ellipsoid ($a = b = 3396190\text{ m}, c = 3376200\text{ m}$) referencing the MOLA Areoid vertical datum.
- **Rendering**: Quantized-mesh terrain streaming, imagery level-of-detail (LOD) pyramiding, 3D glTF/GLB models (astronaut, rover), clamped vector polylines, and interactive screen-space picking.

### 2.3 Pathfinding & Mission Intelligence Engine (`src/workers/`)
- **Technology**: TypeScript running inside dedicated Web Workers.
- **Data Structures**: Priority Queue (Binary Min-Heap), Flat 1D `Float32Array` cost grids, and `Int8Array` direction masks.
- **Role**: Computes optimal traverse paths, elevation gain/loss profiles, and reachability isochrones asynchronously without degrading the 60 FPS rendering loop.

### 2.4 Application State & User Interface (`src/store/`, `src/features/`)
- **Technology**: React 18, TypeScript, Tailwind CSS, Zustand.
- **Role**: Manages UI state (active layers, camera presets, active waypoints, rover sol scrubber, epistemic badge overlays) with minimal re-renders.

---

## 3. Separation of Concerns & Clean Architecture

| Subsystem | Responsibilities | Forbidden Actions |
| :--- | :--- | :--- |
| **Pipeline** | Raw raster math, reprojection, tiling, manifest creation. | No direct UI rendering or React dependencies. |
| **Cesium Engine** | 3D Mars rendering, camera management, visual overlays. | No business logic, no pathfinding graph traversal. |
| **Web Worker** | $A^*$ graph search, isochrone expansion, cost evaluations. | No DOM access, no Cesium scene references. |
| **UI Components** | Presentation, controls, charts, epistemic badges. | No heavy coordinate math or synchronous file parsing. |

---

## 4. Static Deployment & Zero-Backend Architecture

ANGARAK is designed to run entirely as a client-side Single-Page Application (SPA) deployable on Cloudflare Pages or Vercel. Static datasets (terrain tiles, imagery, and cost grids) are hosted on high-speed edge object stores (e.g. Cloudflare R2), eliminating server infrastructure maintenance and ensuring global low-latency access.

