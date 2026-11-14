# UI/UX Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-05-UIX-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: User Experience & Layout Specification

---

## 1. Master Workspace Layout

The application viewport utilizes a **Full-Screen 3D Geospatial Canvas** flanked by collapsible, floating mission control modules:

```text
+-----------------------------------------------------------------------------------+
|  [ANGARAK (अंगारक)]   [AOI: Gale Crater]   [Preset: Balanced]   [EVA HUD Mode]    |
+---------------------+---------------------------------------+---------------------+
|                     |                                       |                     |
|  LEFT PANEL         |                                       |  RIGHT PANEL        |
|  (Planning / Tools) |                                       |  (Telemetry & Info) |
|                     |                                       |                     |
|  - Ingress Waypoint |                                       |  - Terrain Inspector|
|  - Target Waypoint  |           CESIUMJS 3D VIEWPORT        |  - Active Elevation |
|  - Cost Weights     |           (Interactive Mars)          |    & Evidence Chart |
|  - Sol Scrubber     |                                       |  - Ground Truth     |
|  - Layer Toggles    |                                       |    Delta Telemetry  |
|                     |                                       |  - Provenance Drawer|
|                     |                                       |                     |
+---------------------+---------------------------------------+---------------------+
|  BOTTOM BAR: [Coordinates: 5.421°S, 137.812°E]  [Elev: -4120m]  [Evidence: HiRISE] |
+-----------------------------------------------------------------------------------+
```

---

## 2. Master View Modes

### Mode 1: Mission Planner Mode (Default)
Optimized for tactical EVA route planning. Left panel presents waypoint selectors, cost sliders, and reachability buttons; right panel renders interactive elevation profiles and slope histograms.

### Mode 2: Curiosity Ground-Truth Replay Mode
Centers on the rover traverse. Left panel collapses to a temporal Sol timeline slider with playback controls; right panel renders a live comparison between the rover's actual historical traverse and an algorithmically planned path.

### Mode 3: Astronaut HUD Mission Mode
Fullscreen high-contrast mode removing sidebars. Floating compass heading rose at top, mini elevation ribbon at bottom, and high-visibility evidence warnings.

