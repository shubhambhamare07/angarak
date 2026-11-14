# User Workflows & Operational Scenarios — ANGARAK

> **Document ID**: `DOC-01-UWF-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Human Factors & Interaction Design

---

## 1. Primary Operational Workflows

ANGARAK supports three core operational workflows tailored for simulated human Marswalk planning and scientific validation:

```mermaid
flowchart TD
    W1["Workflow 1: Evidence-Graded Marswalk Planning"]
    W2["Workflow 2: Curiosity Ground-Truth Replay & Benchmarking"]
    W3["Workflow 3: Science Target Exploration & Ingestion"]
```

---

## 2. Workflow 1: Evidence-Graded Marswalk Planning

**Goal**: An astronaut or EVA controller plans a safe, scientifically valuable traverse from an ingress habitat/lander site to an exploratory target.

```mermaid
sequenceDiagram
    autonumber
    actor User as Astronaut / EVA Controller
    participant UI as ANGARAK Web Interface
    participant Worker as Background Web Worker
    participant Cesium as CesiumJS 3D Viewport

    User->>UI: Select Start Waypoint (Map Click / Coordinates)
    UI->>Cesium: Place Start Pin & Calculate Reachability Isochrones
    User->>UI: Select Destination Waypoint
    UI->>Cesium: Place Target Pin
    User->>UI: Select Cost Preset (e.g. Balanced or Lower-Slope)
    UI->>Worker: Dispatch Pathfinding Task (Start, End, Weights, Grid)
    Worker-->>UI: Return Optimized Route (Coordinates, Elevation, Slopes, Evidence)
    UI->>Cesium: Render Clamped 3D Polyline
    UI->>UI: Display Elevation & Evidence Profile
    User->>UI: Inspect Profile & Identify Low-Evidence Sections
    User->>UI: Export Mission Plan (GeoJSON / Manifest)
```

### Steps:
1. **Define Start Point**: User designates the EVA Ingress location on the 3D Gale Crater terrain.
2. **Inspect Reachability Envelope**: The system automatically computes and displays 15, 30, 45, and 60-minute walk-back contours (`[SIMULATED]`), establishing the safe operating radius under assumed consumable margins.
3. **Select Target & Cost Profile**: User picks a scientific objective and selects a routing profile (`Shortest`, `Lower-Slope`, or `Balanced`).
4. **Compute & Review Traverse**: The Web Worker calculates the route in $<500\text{ ms}$. The user reviews the 3D path and interactive elevation profile.
5. **Analyze Evidence & Uncertainty**: The user checks the profile's evidence bar. If a segment crosses Grade 3 (MOLA-only) terrain, the user evaluates whether to add intermediate waypoints to reroute through Grade 0 (HiRISE) corridors.
6. **Export Plan**: User exports the validated mission plan containing full spatial and provenance metadata.

---

## 3. Workflow 2: Curiosity Ground-Truth Replay & Benchmarking

**Goal**: A planetary scientist or algorithm developer compares the system's orbital slope derivations and route planner against Curiosity's actual historical traverse.

```mermaid
flowchart TD
    A["Select Curiosity Mission Sol (e.g. Sol 4605)"] --> B["Display Actual Curiosity Waypoint & Drive Track"]
    B --> C["Sample Orbital DEM Slope along Rover Track"]
    C --> D["Run ANGARAK A* Planner between Sol Waypoints"]
    D --> E["Compare Algorithmic Path vs. Real Rover Traverse"]
    E --> F["Generate Metrics: Distance Delta, Slope Comparison, Evidence Distribution"]
```

### Steps:
1. **Engage Sol Timeline**: User opens the Ground-Truth Replay panel and scrubs to a target Sol range (e.g. Sols 4534–4844 in the Boxwork formation).
2. **Visualize Rover Path**: The authentic Curiosity traverse polyline (`[MEASURED]`) is highlighted in 3D.
3. **Execute Benchmark Route**: User triggers an automated benchmark run between two consecutive rover waypoints.
4. **Inspect Divergence**: The system overlays the planner's route against Curiosity's actual drive, detailing why the rover deviated (e.g. tactical avoidance of local sand dunes or wheel slip mitigation).

---

## 4. Workflow 3: Science Target Exploration & Ingestion

**Goal**: Identify authentic geological targets in Gale Crater and integrate them into an active Marswalk plan.

### Steps:
1. **Enable Science Layer**: User toggles the Science Target layer in the Layer Manager.
2. **Filter by Category**: Filter targets by campaign (Boxwork, Glen Torridon, Clay-Bearing Unit, Vera Rubin Ridge) or instrument (Drill, ChemCam, APXS).
3. **Inspect Target Metadata**: User clicks a target marker (e.g. "Mojave 2" drill hole) to review authentic PDS findings, rock composition, and sol of investigation.
4. **Add to Route**: User clicks "Add to EVA Plan". The route planner automatically recalculates the optimal multi-point traverse visiting the target before returning to the ingress site.

