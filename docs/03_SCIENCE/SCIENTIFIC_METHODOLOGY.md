# Scientific Methodology — ANGARAK (अंगारक)

> **Document ID**: `DOC-03-MET-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Planetary Science & Research Methodology

---

## 1. Scientific Objectives & Principles

ANGARAK is established on the foundation of planetary cartography, photogrammetry, and exploration geomorphology. The platform aims to bridge the gap between high-level orbital remote sensing and tactical surface traversability for simulated human Marswalks.

### Guiding Principles:
1. **Empirical Grounding**: Every surface metric must be derived from published, peer-reviewed planetary mission data products archived in the NASA Planetary Data System (PDS) or USGS Astrogeology Science Center.
2. **Explicit Uncertainty Accounting**: Elevation products are treated not as deterministic ground truth, but as models with sensor-dependent spatial resolution, vertical precision, and coverage artifacts.
3. **Transparent Epistemology**: Every displayed variable is tagged with an epistemic badge:
   - `[MEASURED]`: Direct instrument observations.
   - `[DERIVED]`: Deterministic calculations.
   - `[ASSUMED]`: Ergonomic/operational scenario parameters.
   - `[SIMULATED]`: Pathfinding model outputs.

---

## 2. Study Area: Gale Crater & Lower Mount Sharp

```mermaid
flowchart TD
    Gale["Gale Crater (154 km diameter, ~5.4°S, 137.8°E)"]
    Floor["Crater Floor / Bradbury Landing (Aeolis Palus)"]
    Ridge["Vera Rubin Ridge / Glen Torridon (Clay Unit)"]
    Boxwork["Mount Sharp Boxwork Campaign (~Sols 4534-4844)"]
    
    Gale --> Floor
    Floor --> Ridge
    Ridge --> Boxwork
```

- **Geological Setting**: Gale Crater preserves a thick sequence of sedimentary strata recording Mars' transition from early warm/wet lacustrine environments to late arid, groundwater-dominated epochs.
- **Why the Boxwork Formation?**: The Boxwork ridges on lower Mount Sharp represent deep subsurface fracture networks cemented by groundwater mineralization. The terrain presents complex micro-topography (intersecting resistant ridges, hollows, sand patches) that creates an authentic, challenging environment for human traversability planning.

---

## 3. Remote Sensing Data Integration Hierarchy

The scientific pipeline synthesizes orbital datasets with varying spatial baselines:

| Instrument | Spacecraft | Spatial Baseline | Vertical Precision | Primary Role in ANGARAK |
| :--- | :--- | :--- | :--- | :--- |
| **HiRISE** | Mars Reconnaissance Orbiter (MRO) | $0.25\text{–}1.0\text{ m/px}$ | $\sim 0.2\text{–}0.5\text{ m}$ | Micro-topography, boulder detection baseline, Grade 0 Evidence. |
| **CTX** | Mars Reconnaissance Orbiter (MRO) | $5.0\text{–}6.0\text{ m/px}$ ($18\text{–}24\text{ m}$ DTM) | $\sim 2\text{–}5\text{ m}$ | Regional context, slope corridors, Grade 1 Evidence. |
| **HRSC** | Mars Express (ESA) | $12.5\text{–}50\text{ m/px}$ ($50\text{–}100\text{ m}$ DTM) | $\sim 10\text{–}15\text{ m}$ | Gale Crater basin regional baseline, Grade 2 Evidence. |
| **MOLA** | Mars Global Surveyor (MGS) | $463\text{ m/px}$ ($128\text{ pixels/deg}$) | $\sim 1\text{ m}$ along track | Global planetary geodetic datum, Grade 3 Evidence. |

---

## 4. Multi-Baseline Slope Analysis

Terrain slope is not a static property; it is highly dependent on the baseline over which elevation differences are measured.
- **Astronaut Gait Baseline ($1\text{–}2\text{ m}$)**: Governs foot placement stability, ankle rolling risk, and localized slip. Evaluated exclusively within HiRISE stereo DTM footprints.
- **Rover/Vehicle Baseline ($3\text{–}5\text{ m}$)**: Governs chassis tilt, ground clearance, and wheel pitch. Directly compared against Curiosity rover tilt telemetry.
- **Regional Topographic Baseline ($20\text{–}50\text{ m}$)**: Governs sustained cardiovascular exertion, slope ascent energy, and valley bypasses. Evaluated across the complete AOI mosaic.

