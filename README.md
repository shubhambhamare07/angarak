# ANGARAK (अंगारक)

> **Every step on Mars. Mapped. Measured. Mission-ready.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/LICENSE)
[![Phase](https://img.shields.io/badge/Phase-1%20Foundation-orange.svg)](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/STATUS.md)
[![NASA Space Apps](https://img.shields.io/badge/NASA%20Space%20Apps-2026-blueviolet.svg)](https://www.spaceappschallenge.org/)

ANGARAK (अंगारक — Sanskrit for *Mars*, the "radiant red one") is an evidence-graded Martian exploration intelligence platform and simulated human Marswalk planner engineered for the **NASA Space Apps Challenge 2026** under the track: **"Interplanetary Survival Guide: Martian Map"**.

---

## 1. Executive Summary & Vision

Planning an extravehicular activity (EVA / "Marswalk") on the Martian surface is fundamentally different from terrestrial navigation. On Mars:
1. **Elevation models are heterogeneous in provenance and quality**: A landing site may be covered by ultra-high-resolution HiRISE stereo DTMs (1 m/px), moderate CTX DTMs (18–24 m/px), regional HRSC topography (50–100 m/px), or coarse MOLA laser altimetry grids (463 m/px).
2. **Standard route planners assume uniform map fidelity**: Navigating across an unverified regional raster can steer an astronaut into sub-resolution boulder fields, cliffs, or sand ripples without warning.
3. **Robotic ground-truth exists, but has not been harnessed for algorithm validation**: NASA's *Curiosity* rover (MSL) has traversed over 32 kilometers across Gale Crater, leaving an authentic physical record of traversability.

**ANGARAK solves this through three core innovations:**

1. **Terrain Evidence Mask**: Every cell on the Martian surface carries a quantitative evidence grade indicating the sensor provenance and spatial resolution of its elevation data. Route planners incorporate terrain uncertainty as an explicit path cost.
2. **Curiosity Ground-Truth Replay**: We benchmark our orbital slope derivations and route planning models against the authentic historical traverse of NASA's Curiosity rover across lower Mount Sharp (Aeolis Mons) during the landmark Boxwork exploration campaign (Sols ~4534–4844).
3. **Epistemic Badge System**: Every metric, layer, and readout is categorized into `[MEASURED]`, `[DERIVED]`, `[ASSUMED]`, or `[SIMULATED]` to eliminate overclaiming and guarantee scientific transparency.

---

## 2. The Three Core Operational Questions

ANGARAK is engineered to deliver immediate, scientifically grounded answers to three mission-critical queries:

```mermaid
flowchart LR
    Q1["1. Can I reach the destination<br/>across the mapped terrain?"] --> A1["Slope gradient & obstacle limit analysis"]
    Q2["2. Which route provides the best trade-off<br/>between distance, slope & evidence?"] --> A2["Multi-objective A* cost optimization"]
    Q3["3. How reliable is the supporting data,<br/>and what remains unknown?"] --> A3["Terrain Evidence Mask & uncertainty budgeting"]
```

---

## 3. Core Capabilities

### A. Terrain Evidence Mask
Elevation data is categorized into provisional evidence tiers:
- **Grade 0 (Highest Fidelity)**: HiRISE Stereo Digital Terrain Models (~1–2 m native resolution).
- **Grade 1 (High Fidelity)**: CTX Stereogrammetry (~18–24 m native resolution).
- **Grade 2 (Regional Topography)**: HRSC DTMs (~50–100 m native resolution).
- **Grade 3 (Global Baseline / Unknown)**: MOLA Altimetry baseline (~463 m resolution) or unverified interpolation.

### B. Route Optimization Cost Model
Traversal cost is evaluated using a multi-criteria objective function:
$$\mathcal{C} = w_d \cdot D + w_s \cdot S + w_h \cdot H + w_u \cdot U$$
Where:
- $D$ = Physical Euclidean/Geodesic distance `[DERIVED]`
- $S$ = Terrain slope penalty based on critical walking thresholds `[DERIVED]`
- $H$ = Obstacle and terrain roughness hazard `[DERIVED]`
- $U$ = Elevation evidence uncertainty penalty derived from the Evidence Mask `[DERIVED]`
- $w_d, w_s, w_h, w_u$ = Mission scenario weighting factors `[ASSUMED]`

### C. Curiosity Ground-Truth Replay
By ingesting authentic PDS traverse shapefiles and Analyst's Notebook waypoint coordinates, ANGARAK plots Curiosity's verified path, samples orbital slope profiles along the track, and compares algorithmic routes with authentic rover navigation.

---

## 4. Five-Phase Project Roadmap

```mermaid
flowchart TD
    P1["Phase 1: Project Foundation & Architecture<br/>[STATUS: AUTHORIZED & COMPLETE]"] --> P2["Phase 2: Scientific Data Acquisition & Processing<br/>[STATUS: PENDING USER APPROVAL]"]
    P2 --> P3["Phase 3: 3D Mars Platform & Visualization<br/>[STATUS: PLANNED]"]
    P3 --> P4["Phase 4: Mission Intelligence & Route Engine<br/>[STATUS: PLANNED]"]
    P4 --> P5["Phase 5: Validation, Audit & Submission<br/>[STATUS: PLANNED]"]
```

---

## 5. Technology Stack

- **3D Geospatial Engine**: [CesiumJS](https://cesium.com/platform/cesiumjs/) with Mars-specific triaxial ellipsoid ($a = b = 3396190\text{ m}, c = 3376200\text{ m}$) and IAU 2000 Mars Planetocentric coordinate reference.
- **Frontend Architecture**: React 18+, TypeScript (strict mode), Vite, Tailwind CSS, Zustand for state management.
- **Pathfinding & Computation**: TypeScript in background Web Workers, Priority Queue (Binary Min-Heap), Typed Float32/Int8 Arrays for high-frequency $A^*$ grid execution.
- **Planetary Data Pipeline**: Python 3.12+, GDAL, Rasterio, NumPy, SciPy, Shapely, GeoPandas.
- **Verification & QA**: Pytest, Vitest, Playwright.

---

## 6. Repository Structure

```text
ANGARAK/
├── AGENTS.md                  # Master operational rules & 20 permanent scientific laws
├── README.md                  # Executive overview, architecture & setup
├── STATUS.md                  # Live project state, active tasks & phase gates
├── CHANGELOG.md               # Version history
├── CONTRIBUTING.md            # Guidelines for contributors
├── LICENSE                    # MIT License
├── requirements-foundation.txt# Phase 1 python verification tools
├── requirements-science.txt   # Phase 2 scientific processing packages
├── package.json               # Node tooling and scripts
├── docs/                      # Comprehensive technical documentation
│   ├── 00_PROJECT/            # Vision, context, challenge analysis & success criteria
│   ├── 01_REQUIREMENTS/       # SRS, functional/non-functional specs & workflows
│   ├── 02_ARCHITECTURE/       # System, frontend, geospatial & engine architectures
│   ├── 03_SCIENCE/            # Scientific methodology, evidence model & cost models
│   ├── 04_DATA/               # Data source register, dictionary, quality & AOI
│   ├── 05_DESIGN/             # Design system, UX specs & information architecture
│   ├── 06_ASSETS/             # 3D models, textures, fonts & licensing registers
│   ├── 07_OPERATIONS/         # Dev setup, testing, deployment & environment audit
│   ├── 08_MANAGEMENT/         # Roadmap, phase gates, task & risk registers
│   └── 09_REFERENCES/         # Official challenge resources, citations & glossary
├── prompts/                   # Phase-gated agent prompt specifications
├── data/                      # Planetary data workspaces (raw/interim/processed)
├── assets/                    # Static 3D models, icons, and textures
├── pipeline/                  # Python scientific acquisition & tiling scripts
├── src/                       # Frontend application source
├── tests/                     # Automated unit, scientific & integration tests
└── scripts/                   # Environment auditing and validation utilities
```

---

## 7. Quick Start & Verification

### Prerequisites
- Python 3.10+ (Tested on Python 3.12.10)
- Node.js 18+ (Tested on Node.js v24.18.0)
- Git (Tested on Git 2.54.0)

### Installation
```bash
# 1. Clone repository
git clone https://github.com/your-username/angarak.git
cd angarak

# 2. Set up Python virtual environment
python -m venv .venv
# On Windows:
.\.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# 3. Install foundation dependencies
pip install -r requirements-foundation.txt

# 4. Run environment audit
python scripts/environment_check/check_env.py

# 5. Run test suite
python -m pytest tests/unit/test_environment.py
```

---

## 8. Scientific Disclaimer & Attribution

ANGARAK is an educational, scientific exploration intelligence prototype developed for the NASA Space Apps Challenge 2026. 
- Generated routes and traversal times are simulated models based on mathematical optimizations and idealized physical assumptions; they do not certify astronaut physical safety.
- Data products are sourced from NASA, JPL-Caltech, USGS Astrogeology Science Center, ESA, and university research teams.
- This project is not affiliated with, endorsed by, or certified by NASA or any other government agency.

