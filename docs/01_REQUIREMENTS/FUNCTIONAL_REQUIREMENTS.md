# Functional Requirements Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-01-REQ-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Systems Engineering Specification

---

## 1. Feature Group FR-01: 3D Mars & Regional Digital Twin

- **FR-01.1**: The system shall render an interactive 3D Mars globe using CesiumJS configured with the IAU 2000 Mars triaxial ellipsoid ($a = b = 3396190\text{ m}, c = 3376200\text{ m}$).
- **FR-01.2**: The system shall support smooth transition (zooming) from global planetary view down to sub-meter regional terrain in Gale Crater.
- **FR-01.3**: The system shall render high-resolution digital elevation models of Gale Crater / Lower Mount Sharp using Cesium terrain provider formats.
- **FR-01.4**: The system shall drape authentic orbital imagery (HiRISE, CTX, and HRSC mosaics) over 3D terrain geometry with dynamic level-of-detail (LOD) tiling.
- **FR-01.5**: The system shall provide smooth camera controls (pan, tilt, orbit, zoom) constrained to prevent subterranean clipping.

---

## 2. Feature Group FR-02: Terrain Evidence Mask & Inspector

- **FR-02.1**: The system shall generate and render a multi-tier spatial raster mask overlay representing terrain elevation provenance:
  - **Grade 0**: HiRISE Stereo DTM ($1\text{–}2\text{ m}$ native resolution).
  - **Grade 1**: CTX Stereogrammetry ($18\text{–}24\text{ m}$ native resolution).
  - **Grade 2**: HRSC Regional DTM ($50\text{–}100\text{ m}$ native resolution).
  - **Grade 3**: MOLA Global Grid ($463\text{ m}$ native resolution) or unknown/interpolated.
- **FR-02.2**: The user shall be able to toggle the Evidence Mask overlay on/off and adjust opacity from 0% to 100%.
- **FR-02.3**: The system shall provide an interactive **Terrain Inspector Tool** allowing the user to click anywhere in the AOI and inspect:
  - Latitude and Longitude (Planetocentric East, WGS84 equivalent).
  - Surface Elevation ($z$ in meters relative to Mars MOLA Areoid).
  - Local Slope Gradient (in degrees).
  - Evidence Grade, Contributing Instrument, Native Resolution, and Source Dataset ID.

---

## 3. Feature Group FR-03: Evidence-Weighted Route Planning Engine

- **FR-03.1**: The user shall be able to set a Start Waypoint (EVA Ingress) and Destination Waypoint (Target) via 3D map click or coordinate entry.
- **FR-03.2**: The pathfinding engine shall execute in a native background Web Worker using an $A^*$ search algorithm across a discrete elevation/cost grid.
- **FR-03.3**: The traversal cost function shall calculate cell transition cost based on:
  $$\mathcal{C} = w_d \cdot D + w_s \cdot S + w_h \cdot H + w_u \cdot U$$
- **FR-03.4**: The system shall offer three provisional cost presets:
  - **Shortest**: $(w_d=1, w_s=0, w_h=0, w_u=0)$
  - **Lower-Slope**: $(w_d=1, w_s=6, w_h=1, w_u=1)$
  - **Balanced (Default)**: $(w_d=1, w_s=2, w_h=1, w_u=1)$
- **FR-03.5**: The user shall be able to adjust custom weights via slider controls ($0\le w_i \le 10$).
- **FR-03.6**: The system shall render the calculated route as a 3D polyline clamped to the Martian surface.
- **FR-03.7**: The system shall compute and display an interactive Elevation and Slope Profile for the active route.
- **FR-03.8**: The profile shall indicate the evidence grade along every segment of the route.

---

## 4. Feature Group FR-04: Reachability Isochrone Analysis

- **FR-04.1**: The system shall calculate multi-ring reachability contours (e.g. 15 min, 30 min, 45 min, 60 min walk-back buffers) outward from the Start Waypoint.
- **FR-04.2**: Reachability shall be computed using Dijkstra energy/time flood-fill accounting for slope steepness and an assumed walking speed ($1.0\text{ m/s}$ nominal flat terrain, penalized by uphill/downhill gradient).
- **FR-04.3**: Reachability polygons shall be visually distinguished with semi-transparent contour bands.

---

## 5. Feature Group FR-05: Curiosity Ground-Truth Replay

- **FR-05.1**: The system shall ingest authentic NASA PDS MSL traverse data (Sols 0 through latest available, focusing on Boxwork campaign Sols $\sim 4534\text{–}4844$).
- **FR-05.2**: The system shall render Curiosity's actual historical path in the 3D scene.
- **FR-05.3**: The user shall be able to scrub a Sol timeline slider to inspect rover positions, drive distance, and historical waypoints.
- **FR-05.4**: The system shall allow the user to run the $A^*$ route planner between Curiosity waypoints and visually compare the planner's route against the rover's actual historical drive.
- **FR-05.5**: The system shall display a comparative telemetry table (distance delta, average slope, evidence grades crossed).

---

## 6. Feature Group FR-06: Science Target Explorer

- **FR-06.1**: The system shall display verified scientific targets in Gale Crater (e.g. drill sites, ChemCam targets, boxwork ridges) derived from authentic mission records.
- **FR-06.2**: Clicking a target shall open a Science Detail card showing target name, sol discovered, instrument analysis summary, and official PDS reference link.
- **FR-06.3**: Users shall be able to add a science target directly as an intermediate waypoint in the route planner.

---

## 7. Feature Group FR-07: Mission Mode & Plan Export

- **FR-07.1**: The system shall provide an "Astronaut Mission Mode" displaying a high-contrast, uncluttered head-up display format with compass bearing, distance to next waypoint, and current evidence grade.
- **FR-07.2**: The system shall export the planned mission in GeoJSON and JSON formats embedding full coordinate arrays, elevation profiles, slope statistics, and complete dataset provenance manifests.

