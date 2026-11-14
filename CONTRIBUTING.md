# Contributing to ANGARAK (अंगारक)

Thank you for your interest in contributing to ANGARAK. This project is developed for the NASA Space Apps Challenge 2026 under the challenge track: **"Interplanetary Survival Guide: Martian Map"**.

To maintain rigorous scientific standards, all contributors and autonomous agents must strictly follow our development protocols and phase gates.

---

## 1. Core Principles

1. **Evidence-Graded Science**: Never synthesize or fabricate planetary data. All geospatial metrics must link directly to authentic mission data products.
2. **Phase Boundary Discipline**: Work is divided into five sequential phases (Phase 1 to Phase 5). Never execute tasks outside the currently authorized phase.
3. **Traceability**: Every calculation, route recommendation, or raster layer must clearly indicate its epistemic badge: `MEASURED`, `DERIVED`, `ASSUMED`, or `SIMULATED`.

---

## 2. Getting Started

1. Read [AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md) for permanent engineering rules.
2. Check [STATUS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/STATUS.md) for the active phase and current task assignments.
3. Follow the setup instructions in [DEVELOPMENT_SETUP.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/07_OPERATIONS/DEVELOPMENT_SETUP.md).

---

## 3. Development Workflow

- **Branching**: Use task-specific branch names: `feature/phaseX-task-name` or `fix/issue-description`.
- **Commit Messages**: Follow Conventional Commits:
  - `feat(phase1): add terrain evidence architecture specification`
  - `docs(data): register USGS Gale DEM v3 metadata`
  - `test(env): add Python GDAL audit verification script`
- **Documentation**: Any code change impacting architecture, scientific algorithms, or data formats must be reflected in the relevant documentation under `docs/`.

---

## 4. Code and Scientific Verification Standards

- Python scientific code must follow PEP 8 and include type annotations where feasible.
- TypeScript code must compile without errors under strict mode.
- Units must always be metric (SI): elevations in meters, distances in meters or kilometers, slopes in degrees, and coordinates in planetocentric degrees East (0°–360° or -180° to +180° East) with explicit datum reference.

---

## 5. Licensing and Attribution

All code is licensed under the [MIT License](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/LICENSE). All NASA, USGS, ESA, and open data products must be cited in [LICENSING_AND_CREDITS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/06_ASSETS/LICENSING_AND_CREDITS.md).

