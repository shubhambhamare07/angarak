# Planetary Data Dictionary — ANGARAK (अंगारक)

> **Document ID**: `DOC-04-DIC-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Data Schema & Architecture Specification

---

## 1. Schema Definitions & Units

ANGARAK enforces strict data schemas and SI units across all internal data representations and file formats:

| Variable Name | Symbol | Units | Permitted Range | Data Type | Epistemic Badge | Description |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `latitude` | $\phi$ | Degrees ($^\circ$) | $-90.0$ to $+90.0$ | `Float64` | `[DERIVED]` / `[MEASURED]` | Planetocentric latitude North positive. |
| `longitude` | $\lambda$ | Degrees ($^\circ$) | $0.0$ to $360.0$ | `Float64` | `[DERIVED]` / `[MEASURED]` | Planetocentric longitude East positive. |
| `elevation` | $z$ | Meters ($\text{m}$) | $-5000.0$ to $+5000.0$ | `Float32` | `[DERIVED]` | Surface orthometric height relative to MOLA Areoid. |
| `slope_deg` | $\theta$ | Degrees ($^\circ$) | $0.0$ to $90.0$ | `Float32` | `[DERIVED]` | Surface slope calculated via Horn 8-neighbor gradient. |
| `evidence_grade`| $\mathcal{E}$ | Integer | $0, 1, 2, 3$ | `Uint8` | `[DERIVED]` | Categorical elevation provenance tier (0=HiRISE, 1=CTX, 2=HRSC, 3=MOLA). |
| `step_distance` | $D$ | Meters ($\text{m}$) | $\ge 0.0$ | `Float32` | `[DERIVED]` | 3D Euclidean distance between adjacent path nodes. |
| `walking_speed` | $v$ | Meters/second | $0.0$ to $2.0$ | `Float32` | `[ASSUMED]` | Terrain-adjusted astronaut walk speed under $0.38g$. |
| `traversal_time`| $T$ | Seconds ($\text{s}$) | $\ge 0.0$ | `Float32` | `[SIMULATED]` | Cumulative walk-back time calculated by pathfinder. |
| `rover_sol` | $\text{Sol}$ | Integer | $\ge 0$ | `Int32` | `[MEASURED]` | Martian solar day of MSL Curiosity mission. |

---

## 2. File Format Standards

1. **Terrain Meshes**: Quantized-Mesh 1.0 (`.terrain`) containing gzip-compressed TIN geometry.
2. **Imagery & Raster Tiles**: Web Mercator / Equirectangular TMS directory tree (`.png` / `.webp`).
3. **Flat Cost Grids**: Raw little-endian binary buffers (`.bin`) accompanied by JSON metadata sidecars defining grid width, height, origin coordinates, and pixel spacing.
4. **Mission Route Export**: RFC 7946 GeoJSON `FeatureCollection` with embedded elevation, slope, and provenance properties on every coordinate vertex.

