# Interaction Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-05-INT-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Human-Computer Interaction Specification

---

## 1. Input Controls & Map Interactions

| Action | Mouse / Desktop Gesture | Keyboard Shortcut | System Response |
| :--- | :--- | :---: | :--- |
| **Orbit / Rotate View** | Left-click + drag | Arrow keys | Rotates 3D camera around focal terrain point. |
| **Pan Terrain** | Right-click + drag / Middle-click + drag | `W`, `A`, `S`, `D` | Translates camera across Martian surface. |
| **Zoom View** | Mouse wheel scroll | `+` / `-` | Zooms camera toward cursor target. |
| **Inspect Terrain** | Single left-click on terrain (Inspector tool active) | `I` | Locks inspector marker and populates telemetry card. |
| **Set Start Waypoint** | Shift + Left-click | `1` | Sets Ingress Waypoint and clears prior route. |
| **Set Destination** | Alt + Left-click | `2` | Sets Destination Waypoint and triggers route calculation. |
| **Reset Camera** | Double-click Gale Crater label | `Space` | Smoothly animates camera to Gale Crater overview. |

---

## 2. Dynamic Elevation Profile Synchronization

Hovering the cursor over any point on the bottom/right **Elevation Profile SVG chart** dynamically projects a synchronized 3D crosshair onto the corresponding coordinate on the 3D Cesium terrain mesh.

Conversely, scrubbing the cursor along the 3D route polyline updates the active cursor indicator on the 2D profile chart, displaying distance from start, local slope, and evidence grade in real time.

