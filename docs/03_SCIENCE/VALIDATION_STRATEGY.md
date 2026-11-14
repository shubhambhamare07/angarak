# Scientific Validation Strategy — ANGARAK (अंगारक)

> **Document ID**: `DOC-03-VAL-06`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Quality Assurance & Mathematical Verification

---

## 1. Multi-Tiered Verification Framework

To ensure that ANGARAK produces scientifically sound, mathematically verifiable results, the platform adopts a 4-tier validation strategy:

```mermaid
flowchart TD
    T1["Tier 1: Coordinate & Datum Verification<br/>Residuals between USGS DEM, PDS shapefiles, & Cesium ECEF"]
    T2["Tier 2: Mathematical Pathfinding Benchmarks<br/>A* vs Dijkstra optimality, heuristic admissibility, grid resolution invariance"]
    T3["Tier 3: Curiosity Ground-Truth Comparison<br/>Cross-referencing orbital slopes against rover tilt telemetry & drive track"]
    T4["Tier 4: Provenance & Attribution Audit<br/>100% of data products matched to authentic PDS/USGS manifests"]

    T1 --> Engine["Validated ANGARAK Intelligence Core"]
    T2 --> Engine
    T3 --> Engine
    T4 --> Engine
```

---

## 2. Tier 1: Coordinate & Geodesy Verification

- **Objective**: Ensure that a coordinate $(\phi, \lambda, z)$ in the USGS Gale DEM maps to the identical physical location in Curiosity's traverse shapefile and Cesium's 3D Mars viewport.
- **Protocol**:
  1. Select 5 prominent geomorphic reference landmarks (e.g. Yellowknife Bay scarp edge, Kimberley outcrop, Vera Rubin Ridge summit, Namib Dune crest).
  2. Measure pixel coordinates in raw GeoTIFF vs projected Cesium coordinates.
  3. Acceptance threshold: Geodetic residual error $\Delta r < 10.0\text{ meters}$ across the entire $15 \times 15\text{ km}$ AOI.

---

## 3. Tier 2: Pathfinding Engine Verification

- **Objective**: Verify that the $A^*$ pathfinding implementation in Web Workers finds strictly optimal least-cost paths without graph cycles or memory leaks.
- **Protocol**:
  1. **Synthetic Flat Terrain Test**: Path must equal a straight line ($0.0\%$ directional deviation).
  2. **Synthetic Gaussian Hill Test**: Path must smoothly skirt steep slopes according to the configured slope penalty $w_s$.
  3. **Admissibility Check**: Verify that the heuristic function $h(n)$ never exceeds the true remaining cost $h^*(n)$ on test graphs.

---

## 4. Tier 3: Curiosity Ground-Truth Replay Benchmarking

- **Objective**: Evaluate how well the orbital slope model predicts traversability compared to Curiosity's actual driven path.
- **Protocol**:
  1. Ingest Curiosity waypoints for the Boxwork exploration campaign (Sols 4534–4844).
  2. Extract orbital slope values along the rover's actual driven path.
  3. Run the ANGARAK $A^*$ planner between waypoint pairs using the `Lower-Slope` preset.
  4. Compare the planner's route length and slope profile with the rover's driven path:
     - Document where the paths coincide.
     - Document where the paths diverge and explain divergences (e.g. rover detouring to avoid loose sand ripples not resolved by orbital DEM).

