# Scientific Processing Pipeline Architecture — ANGARAK

> **Document ID**: `DOC-02-SCI-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Planetary Data Engineering Specification

---

## 1. Pipeline Architectural Principles

The ANGARAK scientific pipeline is an offline, reproducible data processing framework implemented in Python 3.12+. It is designed to transform raw, heterogeneous planetary rasters from NASA and USGS archives into mathematically rigorous, browser-ready terrain and uncertainty layers.

### Cardinal Engineering Directives:
1. **Zero Runtime Processing**: All compute-heavy geospatial operations (reprojection, slope derivation, raster clipping, mesh generation) occur offline during Phase 2.
2. **Explicit Provenance Logging**: Every intermediate raster artifact produces a JSON metadata sidecar documenting the exact source product IDs, processing steps, timestamp, and GDAL command flags.
3. **Strict Boundary Adherence**: The pipeline runs only in Phase 2 upon explicit user authorization. In Phase 1, only pipeline architecture, directory structures, and schemas are established.

---

## 2. End-to-End Processing Workflow

```mermaid
flowchart TD
    subgraph Phase2Ingestion [Data Ingestion & Extraction]
        DEM["USGS Gale Merged DEM v3 (GeoTIFF)"]
        HiRISE["HiRISE DTMs & Footprints (PDS)"]
        Traverse["Curiosity Traverse Shapefiles (PDS Analyst's Notebook)"]
    end

    subgraph SpatialStandardization [Spatial Alignment]
        Clip["Clip to Gale AOI Bounding Box"]
        Reproject["Standardize CRS to Mars Equirectangular IAU 2000"]
        AlignGrid["Pixel-Grid Co-Registration (1.0m / 5.0m baselines)"]
    end

    subgraph ScientificDerivation [Scientific Product Derivation]
        SlopeCalc["Multi-Baseline Slope Derivation (Horn 1981)"]
        RoughnessCalc["Terrain Roughness / TRI Calculation"]
        EvidenceEngine["Terrain Evidence Mask Generation (Grades 0-3)"]
    end

    subgraph ExportOptimization [Export & Web Tiling]
        QuantMesh["Quantized-Mesh Terrain Generation (CTB / Cesium Tools)"]
        RasterTiles["TMS / XYZ Imagery & Mask Tile Pyramids"]
        BinaryGrids["Pre-Computed Flat Binary Cost Arrays (Float32 / Int8)"]
        Manifest["Provenance & Metadata Manifest Generation"]
    end

    Phase2Ingestion --> SpatialStandardization
    SpatialStandardization --> ScientificDerivation
    ScientificDerivation --> ExportOptimization
```

---

## 3. Detailed Pipeline Modules (`pipeline/`)

```text
pipeline/
├── acquisition/          # Automated NASA/USGS/PDS download manifests & fetchers
├── inspection/           # Raster metadata inspection, CRS audit, and header validation
├── processing/           # Grid clipping, pixel co-registration, and reprojection
├── terrain/              # Multi-baseline slope, aspect, and roughness calculation
├── evidence/             # Footprint intersection and Terrain Evidence Mask rasterization
├── tiling/               # Quantized-mesh creation and TMS tile pyramiding
├── manifests/            # Data provenance manifest generation and JSON validation
└── tests/                # Automated pytest unit tests for raster math
```

---

## 4. Slope Calculation & Baseline Methodology

Slopes are computed using Horn's 8-neighbor second-order finite difference method over the elevation grid $Z$:
$$\frac{\partial Z}{\partial x} = \frac{(z_{i-1, j+1} + 2z_{i, j+1} + z_{i+1, j+1}) - (z_{i-1, j-1} + 2z_{i, j-1} + z_{i+1, j-1})}{8 \cdot \Delta x}$$
$$\frac{\partial Z}{\partial y} = \frac{(z_{i+1, j-1} + 2z_{i+1, j} + z_{i+1, j+1}) - (z_{i-1, j-1} + 2z_{i-1, j} + z_{i-1, j+1})}{8 \cdot \Delta y}$$
$$\text{Slope Gradient } \theta = \arctan \sqrt{\left(\frac{\partial Z}{\partial x}\right)^2 + \left(\frac{\partial Z}{\partial y}\right)^2}$$

### Multi-Baseline Consideration:
- **Astronaut Stride Baseline ($1\text{–}2\text{ m}$)**: Evaluates local micro-topographic hazards (boulders, ledges, cracks). Derived from Grade 0 (HiRISE) coverage.
- **Regional Baseline ($10\text{–}20\text{ m}$)**: Evaluates gross geological slopes, steep scarps, and valley walls. Derived across the entire AOI from merged DEM coverage.

