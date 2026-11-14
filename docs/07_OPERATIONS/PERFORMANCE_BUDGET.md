# Performance Budget Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-07-PRF-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Performance Engineering & Budgets

---

## 1. Client Runtime Performance Budgets

*IMPORTANT: All figures below are engineering design budgets, not yet measured results.*

| Metric Category | Target Ceiling | Rationale |
| :--- | :---: | :--- |
| **Initial Bundle Size (Gzip)** | $\le 800\text{ KB}$ | Core React, Zustand, and styling code (excluding dynamic Cesium chunks). |
| **Cesium Vendor Chunks (Gzip)**| $\le 3.5\text{ MB}$ | Lazy-loaded dynamically only when entering the 3D viewport. |
| **Initial Interactive Render** | $\le 4.0\text{ s}$ | Ensures judges and astronauts experience rapid startup on standard connections. |
| **Rendering Frame Rate** | $\ge 45\text{ FPS}$ | Minimum fluid interaction threshold for 3D navigation (Target $60\text{ FPS}$). |
| **Heap Memory Allocation** | $\le 750\text{ MB}$ | Prevents tab crashes on lower-memory laptops ($8\text{ GB}$ systems). |
| **GPU VRAM Allocation** | $\le 1024\text{ MB}$ | Bounds texture caches and mesh buffer sizes. |
| **$A^*$ Pathfinding Latency** | $\le 500\text{ ms}$ | Keeps route recalculation responsive during interactive waypoint adjustment. |
| **Isochrone Generation Time** | $\le 1000\text{ ms}$ | Generates 4 walk-back rings without blocking UI. |

---

## 2. Storage & Bandwidth Budgets

- **Local Terrain Grid Buffer**: $\le 30\text{ MB}$ flat binary transfer to Web Worker.
- **Per-Tile Terrain Mesh**: $\le 65\text{ KB}$ gzip per quantized-mesh tile.
- **Per-Tile Orthophoto Imagery**: $\le 85\text{ KB}$ webp/jpeg per TMS tile.

