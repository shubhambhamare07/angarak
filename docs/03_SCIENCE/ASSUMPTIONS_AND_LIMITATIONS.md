# Assumptions, Uncertainties & Limitations — ANGARAK

> **Document ID**: `DOC-03-LIM-05`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Scientific Rigor & Transparent Epistemology

---

## 1. Explicit Scientific Assumptions

All algorithmic models and route estimations in ANGARAK rely upon explicitly stated assumptions:

1. **Static Surface Topography**: Digital elevation models represent the Martian surface at the epoch of orbital image acquisition. Active aeolian processes (migrating sand dunes, dust devil tracks) are assumed to cause negligible macro-topographic variation at the $>1\text{ m}$ scale.
2. **Nominal Astronaut Walking Speed**: We assume a flat-ground nominal walking speed of $1.0\text{ m/s}$ ($3.6\text{ km/h}$) for an astronaut operating in a pressurized EVA spacesuit under $0.38g$ Martian gravity.
3. **Slope-Speed Relationship**: Traversal speed is modeled using an adapted Tobler's Hiking function modified for reduced gravity. Uphill slopes $>15^\circ$ cut speed by $>50\%$; slopes $>25^\circ$ are treated as impasses.
4. **Isotropic Traversal within Grid Cells**: Pathfinding assumes equal traversability across any given cell except as dictated by the slope gradient vector. Sub-cell anisotropy (e.g. parallel wind ripples) is not modeled in the baseline $A^*$ grid.

---

## 2. Epistemic Uncertainties

```mermaid
flowchart TD
    U1["Photogrammetric DEM Artifacts<br/>Stereo correlation noise, shadow voids, edge flaring"]
    U2["Sub-Resolution Boulder Hazards<br/>Rocks < 1.0 m invisible in 1m/px HiRISE, < 20m in CTX"]
    U3["Soil Mechanics & Regolith Mechanics<br/>Wheel slip, soft duricrust, loose scree, sinkage"]
    U4["Orbital Co-Registration Offsets<br/>Inter-instrument horizontal shifts (typically 5 - 20 m)"]

    U1 --> Unc["Overall Traversal Uncertainty"]
    U2 --> Unc
    U3 --> Unc
    U4 --> Unc
```

---

## 3. Fundamental Limitations & Operational Boundaries

1. **Not a Certification of Astronaut Safety**: ANGARAK is an academic and hackathon planning simulation. Generated routes must never be construed as real-world flight-certified EVA paths.
2. **Absence of Real-Time Micro-Hazards**: Orbital sensors cannot detect overhangs, crevasse fractures beneath dust mantles, or loose rock scree under foot. Visual ground inspection by the astronaut remains the ultimate safety gate.
3. **Curiosity Ground-Truth Scope**: Curiosity's traverse serves as an algorithmic benchmark for slope and path geometry. Because Curiosity is a 6-wheeled, 900 kg robotic rover with rocker-bogie suspension and a maximum drive speed of $0.04\text{ m/s}$, its mobility constraints differ fundamentally from a bipedal human explorer.

