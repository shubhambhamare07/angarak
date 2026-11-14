# Comprehensive Testing Strategy — ANGARAK (अंगारक)

> **Document ID**: `DOC-07-TST-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Quality Assurance & Verification

---

## 1. Multi-Tier Testing Pyramid

ANGARAK implements a rigorous testing pyramid spanning unit verification, scientific algorithm checks, integration tests, and end-to-end browser workflows:

```mermaid
flowchart TD
    E2E["E2E Tests (Playwright)<br/>Full 3D Scene Load, Waypoint Placement, Export Flow"]
    Int["Integration Tests (Vitest & Web Worker)<br/>Worker Message Handling, Grid Buffer Loading, Store Synchronization"]
    Sci["Scientific Tests (Pytest & NumPy)<br/>Horn Slope Math, Coordinate Residuals, A* Optimality"]
    Unit["Unit Tests (Pytest & Vitest)<br/>Math Utils, Heap Operations, Checksum Validation"]

    Unit --> Sci
    Sci --> Int
    Int --> E2E
```

---

## 2. Test Suites by Directory (`tests/`)

- `tests/unit/`:
  - Python foundation tests (`test_environment.py`).
  - TypeScript data structure tests (Binary min-heap, priority queue).
- `tests/scientific/`:
  - Terrain slope derivation tests comparing Python Horn gradient against analytical surfaces (slanted planes, Gaussian cones).
  - Geodetic coordinate conversion tests (Planetocentric vs IAU 2000 ECEF).
- `tests/integration/`:
  - Web Worker $A^*$ messaging and typed array transfer benchmarks.
  - Manifest JSON schema validation tests (`test_manifests.py`).
- `tests/e2e/`:
  - Playwright browser automation tests verifying Cesium canvas initialization and HUD mode toggling.
- `tests/fixtures/`:
  - Tiny test rasters ($10 \times 10$ and $50 \times 50$ elevation grids) for deterministic test runs without requiring multi-gigabyte files.

