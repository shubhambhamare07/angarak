# Problem Statement — ANGARAK (अंगारक)

> **Document ID**: `DOC-00-PRB-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Systems Engineering

---

## 1. The Core Operational Dilemma

When planning a human Marswalk, mission planners and astronauts confront three fundamental geospatial and operational hurdles:

### Problem 1: The Illusion of Uniform Elevation Fidelity
Public planetary viewers and web maps display Mars as a seamless texture wrapped around a smooth sphere or interpolated heightmap. In reality, elevation data is a patchwork of disparate instruments:
- High Resolution Imaging Science Experiment (HiRISE): $1\text{–}2\text{ m/px}$, limited spatial swaths ($<6\text{ km}$ wide).
- Context Camera (CTX): $18\text{–}24\text{ m/px}$, broad coverage.
- High Resolution Stereo Camera (HRSC): $50\text{–}100\text{ m/px}$, regional swaths.
- Mars Orbiter Laser Altimeter (MOLA): $463\text{ m/px}$ globally, large along-track gaps.

When pathfinding algorithms run on resampled rasters without evidence metadata, they treat high-confidence 1-meter terrain identically to heavily interpolated 463-meter baselines, generating routes that cross unmapped ravines or steep boulder scarps.

### Problem 2: Lack of Ground-Truth Benchmarking
Most Mars navigation tools operate entirely in theoretical isolation. They generate routes with zero empirical validation against real Martian mobility data. NASA's *Curiosity* rover has spent over 4,800 Sols driving across Gale Crater, encountering real wheel slip, sand ripples, steep scarp detours, and bedrock fractures. Failing to cross-reference orbital models with this ground truth leaves route planners uncalibrated.

### Problem 3: Scientific Overclaiming in Space Apps Submissions
A pervasive flaw in aerospace hackathons is the presentation of simulated or assumed parameters as objective facts:
- Concocting fictional astronaut metabolic rates, oxygen reserves, or life support consumable countdowns.
- Inferring hydrated minerals from false-colour optical images without spectral data.
- Declaring unverified paths "astronaut-safe".

---

## 2. The Three Questions ANGARAK Answers

To address these challenges directly, ANGARAK is structured around three precise queries:

```mermaid
flowchart TD
    P1["Heterogeneous orbital sensor coverage"] --> Q3["3. How reliable is the supporting data,<br/>and what remains unknown?"]
    P2["Unvalidated pathfinding algorithms"] --> Q2["2. Which route provides the best trade-off<br/>between distance, slope, & evidence?"]
    P3["Micro-topography & steep scarp hazards"] --> Q1["1. Can I reach the destination<br/>across the mapped terrain?"]
    
    Q1 --> S1["Dynamic slope thresholding & obstacle avoidance"]
    Q2 --> S2["Multi-criteria A* solver with uncertainty costs"]
    Q3 --> S3["Terrain Evidence Mask & Epistemic Badging"]
```

1. **Can I reach the destination across the mapped terrain?**  
   Evaluates slope steepness against critical physical climbing/descending limits ($15^\circ$ nominal human EVA limit) and derived terrain roughness.
2. **Which route provides the best trade-off between distance, slope, and terrain evidence?**  
   Balances shortest distance against elevation gain, hazardous scarp detours, and evidence confidence.
3. **How reliable is the information supporting that route, and what remains unknown?**  
   Exposes the exact evidence tier of every meter traversed, alerting the crew when a path enters low-confidence or interpolated terrain.

