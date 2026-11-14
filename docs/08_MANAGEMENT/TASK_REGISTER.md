# Master Task Register — ANGARAK (अंगारक)

> **Document ID**: `DOC-08-TSK-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Project Task Tracking

---

## 1. Task Ledger

| Task ID | Phase | Description | Priority | Dependencies | Status | Acceptance Criteria | Evidence |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| **T1.01** | 1 | Create repository directory structure | `CRITICAL` | None | `DONE` | All required folders exist across `docs/`, `src/`, `pipeline/`, `data/`, `tests/`. | Verified directory tree in workspace. |
| **T1.02** | 1 | Codify master agent operational rules | `CRITICAL` | None | `DONE` | [AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md) written with 20 permanent scientific & engineering rules. | File created and validated. |
| **T1.03** | 1 | Perform environment audit | `HIGH` | None | `DONE` | [check_env.py](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/scripts/environment_check/check_env.py) executed; 17 system checks documented. | [ENVIRONMENT_AUDIT.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/07_OPERATIONS/ENVIRONMENT_AUDIT.md) & raw JSON. |
| **T1.04** | 1 | Setup foundation Python environment | `HIGH` | T1.03 | `DONE` | `.venv` initialized with `requests`, `pytest`, `jsonschema`, `pyyaml`. | Automated unit tests pass 100%. |
| **T1.05** | 1 | Author Software Requirements (SRS) | `HIGH` | T1.02 | `DONE` | SRS, Functional, Non-Functional, and User Workflows documented. | `docs/01_REQUIREMENTS/` suite complete. |
| **T1.06** | 1 | Author System & Scientific Architecture | `HIGH` | T1.05 | `DONE` | Architecture, data flow, geospatial geodesy, and cost models documented. | `docs/02_ARCHITECTURE/` & `docs/03_SCIENCE/`. |
| **T1.07** | 1 | Establish Data & Asset Registers | `HIGH` | T1.06 | `DONE` | Data sources, dictionary, acquisition plan, and asset licenses cataloged. | `docs/04_DATA/` & `docs/06_ASSETS/`. |
| **T1.08** | 1 | Register Official Challenge Resources | `CRITICAL` | None | `DONE` | Official Space Apps portal resources recorded with verification statuses. | [OFFICIAL_CHALLENGE_RESOURCES.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/09_REFERENCES/OFFICIAL_CHALLENGE_RESOURCES.md). |
| **T1.09** | 1 | Establish Risk Register & Phase Gates | `HIGH` | T1.02 | `DONE` | Risks, mitigations, and phase gate approval checkpoints codified. | `docs/08_MANAGEMENT/` suite complete. |
| **T1.10** | 1 | Finalize Status and Phase 1 Handover | `CRITICAL` | All T1.* | `DONE` | [STATUS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/STATUS.md) set to complete; execution halts for human approval. | Complete Phase 1 audit report. |
| **T2.01** | 2 | Acquire Curiosity Boxwork waypoints | `HIGH` | T1.10 | `PENDING` | Real waypoint CSV/shapefiles acquired from PDS Analyst's Notebook. | Phase 2 authorization required. |
| **T2.02** | 2 | Derive Gale AOI Bounding Box | `CRITICAL` | T2.01 | `PENDING` | Exact coordinates derived via 1.5 km buffer without guessing. | Phase 2 authorization required. |
| **T2.03** | 2 | Acquire USGS Gale DEM v3 AOI subset | `CRITICAL` | T2.02 | `PENDING` | Validated GeoTIFF acquired and checksum verified. | Phase 2 authorization required. |
| **T2.04** | 2 | Derive Horn Slopes & Evidence Mask | `HIGH` | T2.03 | `PENDING` | Slope raster and categorical Evidence Mask (0-3) generated. | Phase 2 authorization required. |
| **T2.05** | 2 | Tiling & Provenance Manifest | `HIGH` | T2.04 | `PENDING` | Quantized-mesh tiles, binary cost grids, and manifest generated. | Phase 2 authorization required. |
| **T3.01** | 3 | CesiumJS Mars Ellipsoid Viewport | `HIGH` | T2.05 | `PLANNED` | Interactive 3D Cesium viewer rendering IAU 2000 Mars. | Phase 3 authorization required. |
| **T4.01** | 4 | Web Worker A* Route Solver | `HIGH` | T3.01 | `PLANNED` | Least-cost pathfinder executing in worker in $<500\text{ ms}$. | Phase 4 authorization required. |
| **T4.02** | 4 | Curiosity Ground-Truth Replay | `HIGH` | T4.01 | `PLANNED` | Rover traverse visualized with interactive Sol scrubbing. | Phase 4 authorization required. |
| **T5.01** | 5 | Scientific Validation & Benchmarking | `CRITICAL` | T4.02 | `PLANNED` | Coordinate residuals $<10\text{ m}$; optimality mathematically verified. | Phase 5 authorization required. |
| **T5.02** | 5 | Final Submission Package & Video | `CRITICAL` | T5.01 | `PLANNED` | Video, slides, and submission documentation finalized. | Phase 5 authorization required. |

