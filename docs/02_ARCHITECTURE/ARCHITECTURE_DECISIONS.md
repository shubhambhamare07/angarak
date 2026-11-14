# Architecture Decision Records (ADR) — ANGARAK (अंगारक)

> **Document ID**: `DOC-02-ADR-07`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Architectural Governance

---

## ADR-001: Selection of CesiumJS as the Sole 3D Geospatial Engine

- **Status**: ACCEPTED
- **Context**: Visualizing planetary terrain on Mars requires accurate planetary ellipsoid configuration, horizon culling, camera controls, quantized-mesh terrain streaming, and imagery pyramiding. We evaluated Three.js, Babylon.js, MapLibre GL, and CesiumJS.
- **Decision**: Adopt **CesiumJS** as the sole 3D rendering engine. Reject Three.js, MapLibre, and dual-engine architectures.
- **Rationale**:
  1. CesiumJS natively supports custom planetary ellipsoids (IAU 2000 Mars triaxial model). Three.js requires custom planetary shader scaffolding.
  2. CesiumJS has first-class native support for Quantized-Mesh terrain and OGC tiling standards (TMS, WMS, WMTS).
  3. Running two rendering engines (e.g. Three.js for rover models and Cesium for terrain) introduces massive VRAM redundancy, synchronization bugs, and double the bundle size.
- **Consequences**: CesiumJS bundle size is large (~3 MB gzip), requiring code-splitting and asset base path configuration.

---

## ADR-002: Offline Python Processing vs Browser-Based Ingestion

- **Status**: ACCEPTED
- **Context**: Scientific raw rasters from USGS and PDS are massive (1–4 GB GeoTIFFs). We evaluated whether to parse GeoTIFFs client-side using `geotiff.js` or pre-process offline with Python GIS tools.
- **Decision**: Perform all heavy geospatial processing (reprojection, slope derivation, evidence rasterization, terrain mesh creation) offline in **Python 3.12+ (GDAL/Rasterio/NumPy)**.
- **Rationale**:
  1. Processing a 3.6 GB 1-meter GeoTIFF in a browser tab causes instant out-of-memory (OOM) crashes on standard user machines.
  2. Python's GDAL and NumPy pipelines allow deterministic, multi-threaded scientific math and verifiable checksum logging.
  3. The web client receives pre-tiled, lightweight LOD tiles and binary arrays, ensuring instant 4-second initial page load.
- **Consequences**: Phase 2 requires an environment with GDAL and Rasterio available.

---

## ADR-003: Client-Side Web Worker $A^*$ Engine vs Cloud Routing API

- **Status**: ACCEPTED
- **Context**: The route planning engine needs to compute least-cost paths across terrain. We considered hosting a cloud backend (FastAPI/OSRM) vs client-side Web Workers.
- **Decision**: Implement the pathfinding engine entirely in **client-side TypeScript inside native Web Workers**.
- **Rationale**:
  1. **Zero Infrastructure Cost**: The entire application remains 100% static, easily hosted on Cloudflare Pages or Vercel.
  2. **Zero Latency**: Eliminates round-trip HTTP request latencies and network failures. Path recalculations during interactive waypoint drags occur in $<500\text{ ms}$.
  3. **High Security & Privacy**: No user telemetry or route requests leave the client.
- **Consequences**: The elevation and cost grid for the Gale AOI must be compressed and pre-loaded into worker memory (~20–40 MB flat binary buffers).

---

## ADR-004: Evidence Uncertainty Cost in Route Objective Function

- **Status**: ACCEPTED
- **Context**: Conventional shortest-path or lowest-slope algorithms ignore data confidence, frequently routing explorers through unmapped or heavily interpolated data voids.
- **Decision**: Formally integrate the **Terrain Evidence Mask** as an explicit additive cost term ($w_u \cdot \mathcal{U}$) in the $A^*$ graph search objective.
- **Rationale**:
  1. Prevents routing humans through high-risk, unverified data voids when well-mapped corridors exist nearby.
  2. Represents the core scientific innovation of ANGARAK for the NASA Space Apps Challenge 2026.
- **Consequences**: The cost function requires transparent documentation and user-configurable weight presets to avoid presenting arbitrary penalties as physical truths.

