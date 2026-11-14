# Information Architecture — ANGARAK (अंगारक)

> **Document ID**: `DOC-05-INF-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Information Architecture Specification

---

## 1. System Navigation Hierarchy

```mermaid
flowchart TD
    Root["ANGARAK Workspace"]
    
    Root --> Globe["3D Mars Globe Viewport"]
    Globe --> Terrain["Terrain & Surface Layers (HiRISE, CTX, HRSC, MOLA)"]
    Globe --> Overlays["Overlays (Evidence Mask, Slope Gradient, Isochrones)"]
    Globe --> Vectors["Vector Tracks (Active Route, Curiosity Historical Traverse)"]
    
    Root --> PlannerNav["Mission Planner Toolbar"]
    PlannerNav --> WP["Waypoint Selector (Start, Target, Stops)"]
    PlannerNav --> Presets["Weight Presets (Shortest, Lower-Slope, Balanced)"]
    PlannerNav --> Iso["Reachability Controls (15m, 30m, 45m, 60m)"]
    PlannerNav --> Export["Plan Exporter (GeoJSON, JSON)"]
    
    Root --> ReplayNav["Curiosity Ground-Truth Toolbar"]
    ReplayNav --> SolScrub["Sol Timeline Scrubber (Sols 0 - 4844)"]
    ReplayNav --> Benchmark["Benchmark Solver (Rover vs Planner)"]
    
    Root --> ScienceNav["Science Target Drawer"]
    ScienceNav --> TargetList["Target Directory (Drill, ChemCam, Outcrop)"]
    ScienceNav --> PDSLink["PDS Observation Details"]
    
    Root --> InspectorNav["Terrain & Provenance Inspector"]
    InspectorNav --> CellData["Coordinate, Elevation, Slope, Evidence Grade"]
    InspectorNav --> ManifestData["Source Archive, Product ID, Checksum"]
```

---

## 2. Modal & Drawer Hierarchy

1. **Layer Control Drawer**: Slide-out panel for raster layer toggles, blending modes, and opacity sliders.
2. **Terrain Inspector Flyout**: Non-modal persistent inspector displaying live telemetry under the cursor.
3. **Mission Export Dialog**: Modal providing copyable GeoJSON, coordinate tables, and formatted citations.
4. **Methodology & Help Dialog**: In-app documentation explaining Epistemic Badges, cost function weights, and dataset limitations.

