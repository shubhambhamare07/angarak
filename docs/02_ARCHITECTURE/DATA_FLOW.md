# Data Flow Architecture — ANGARAK (अंगारक)

> **Document ID**: `DOC-02-FLW-06`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Data Architecture Specification

---

## 1. Global Data Lifecycle

The movement of planetary data in ANGARAK traces an unbroken, mathematically auditable path from official NASA/USGS/ESA mission archives to the astronaut's browser display:

```mermaid
sequenceDiagram
    autonumber
    participant NASA as NASA / USGS Archives
    participant Pipe as Python Pipeline (Phase 2)
    participant CDN as Static Asset CDN / Storage
    participant App as React / Cesium Client
    participant Worker as Pathfinding Web Worker
    actor User as User / Explorer

    NASA->>Pipe: Download Official GeoTIFFs, Labels & Shapefiles
    Note over Pipe: Validate Checksums, Inspect CRS, Verify Footprints
    Pipe->>Pipe: Clip to Gale AOI, Derive Slopes, Generate Evidence Mask
    Pipe->>Pipe: Generate Quantized-Mesh & Tile Pyramids
    Pipe->>CDN: Deploy Optimized Static Assets & Manifests
    
    User->>App: Launch ANGARAK Application
    App->>CDN: Fetch Gale Manifest (JSON) & Initial Basemap Tiles
    CDN-->>App: Return Manifest & LOD 0-12 Tilesets
    App->>Worker: Pre-load Binary Elevation & Evidence Grids
    
    User->>App: Set Start & End Waypoints
    App->>Worker: Dispatch A* Routing Request
    Worker->>Worker: Traverse Graph using Binary Min-Heap
    Worker-->>App: Stream Route Coordinates, Profile & Evidence Stats
    App->>User: Render 3D Surface Path & Interactive Chart
```

---

## 2. Ingestion & Transformation Stages

### Stage 1: Official Acquisition
- **Sources**: USGS Astrogeology Astropedia, NASA PDS Geosciences Node, University of Arizona HiRISE PDS node.
- **Verification**: SHA-256 hash validation, PDS3/PDS4 XML/LBL label verification.

### Stage 2: Spatial Normalization
- All incoming rasters are standardized to:
  - **Datum**: IAU 2000 Mars
  - **Projection**: Equirectangular (Plate Carrée) centered on Gale Crater ($\phi_0 = -5.0^\circ, \lambda_0 = 137.5^\circ$) or Polar Stereographic if polar.
  - **Vertical Reference**: Elevation above MOLA Areoid ($0\text{ m}$).

### Stage 3: Feature Extraction & Derivation
- Generation of the primary **Digital Elevation Raster** ($1\text{–}5\text{ m/px}$).
- Derivation of the **Slope Gradient Raster** (degrees, $0^\circ\text{–}90^\circ$).
- Intersection of sensor footprint polygons to generate the **Terrain Evidence Mask** (Categorical values 0, 1, 2, 3).
- Assembly of the **Curiosity Historical Traverse Layer** from PDS Analyst's Notebook shapefiles.

### Stage 4: Tiling & Packaging
- Conversion of GeoTIFF elevation into **Quantized-Mesh 1.0** format with terrain skirts.
- Pyramiding of visual mosaics (HiRISE, CTX) into standard TMS/XYZ PNG/JPEG tile trees.
- Packing of elevation, slope, and evidence matrices into raw binary buffers (`.bin`) for high-speed transfer to Web Workers.
- Generation of `provenance_manifest.json` detailing every source dataset, URL, version, and license.

---

## 3. Client-Side Runtime Data Flow

Within the browser, data flows across three distinct tiers without circular dependencies:

```mermaid
flowchart LR
    subgraph DataServices [Static Data Services]
        ManifestLoader["ManifestLoader"]
        TileProvider["CesiumTerrainProvider"]
        GridLoader["BinaryGridLoader"]
    end

    subgraph StateTier [Zustand State Store]
        LayerState["Layer & Camera State"]
        RouteState["Active Route & Waypoints"]
        ReplayState["Curiosity Sol & Traverse"]
    end

    subgraph PresentationTier [UI & Viewport]
        CesiumView["CesiumJS 3D Viewport"]
        HUD["Astronaut HUD & Profile Chart"]
        Inspector["Terrain Inspector Panel"]
    end

    DataServices --> StateTier
    StateTier --> PresentationTier
```

