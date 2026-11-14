# Project Context — ANGARAK (अंगारक)

> **Document ID**: `DOC-00-CTX-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Project Governance

---

## 1. Background & Mission Context

In Sanskrit astronomy, **Angarak (अंगारक)** is the celestial name for the planet Mars, signifying the "glowing charcoal" or the "radiant red one". As human spaceflight enters the Artemis era with sights set on crewed Mars exploration by the late 2030s or early 2040s, extravehicular surface activities (EVAs or "Marswalks") will transition from robotic remote operations to human-in-the-loop scientific expeditions.

Human explorers on the Martian surface will possess cognitive agility, tactile precision, and opportunistic scientific curiosity far exceeding that of autonomous rovers. However, they will also face harsh physical constraints:
- Complex micro-topography (sand ripples, steep scarps, bedrock fractures, jagged scree).
- Extreme spacesuit mass and center-of-gravity shifts under $0.38g$ Martian gravity.
- Limited life-support consumable margins (strict walk-back safety envelopes).
- Incomplete and variable orbital sensor coverage.

---

## 2. The Hackathon Challenge

ANGARAK is architected specifically for the **NASA Space Apps Challenge 2026**:
- **Challenge Track**: *Interplanetary Survival Guide: Martian Map*
- **Challenge Imperative**: Synthesize decades of robotic exploration data (topography, orbital imagery, environmental observations, and rover ground tracks) into an integrated, multi-layered survival and navigation platform tailored for simulated human Marswalks.
- **Official Portal**: [NASA Space Apps Challenge](https://www.spaceappschallenge.org/)

---

## 3. Operational Study Region: Gale Crater (Mount Sharp / Aeolis Mons)

Rather than generating an abstract global tool with superficial planet-wide resolution, ANGARAK anchors its scientific analysis on **Gale Crater** ($\sim 5.4^\circ\text{S}, 137.8^\circ\text{E}$), specifically the lower slopes of **Aeolis Mons (Mount Sharp)**. 

### Why Gale Crater?
1. **Unparalleled Multi-Sensor Convergence**: Gale Crater is the most comprehensively mapped terrain on Mars, possessing overlapping coverage from MRO HiRISE, MRO CTX, Mars Express HRSC, and MGS MOLA.
2. **A Decade of Authentic Ground Truth**: NASA's Mars Science Laboratory (MSL) *Curiosity* rover has traversed over 32 kilometers from its Bradbury Landing site up the stratigraphy of Mount Sharp since August 2012.
3. **The 2025–2026 Boxwork Exploration Campaign**: Curiosity's recent exploration of the intricate polygonal "boxwork" ridges (Sols $\sim 4534\text{–}4844$) represents a terrain with complex slope gradients and scientific intrigue (ancient groundwater percolation), making it the candidate for testing human Marswalk planning.

---

## 4. Key Stakeholders & Target Personas

```mermaid
flowchart TD
    Astronaut["Astronaut Field Explorer<br/>(Surface Operations)"]
    FlightDirector["EVA Flight Controller<br/>(Mission Control Earth/Mars Base)"]
    PlanetaryScientist["Surface Science Lead<br/>(Science Evaluation)"]
    
    Astronaut -->|"Inspects slope hazards & safe footing"| Tool["ANGARAK Platform"]
    FlightDirector -->|"Validates walk-back reachability isochrones"| Tool
    PlanetaryScientist -->|"Cross-checks terrain evidence & rover samples"| Tool
```

- **Astronaut Field Explorer**: Demands high-contrast, uncluttered head-up displays showing traversable terrain, slope thresholds ($<15^\circ$), and real-time uncertainty margins.
- **EVA Flight Controller**: Requires rigorous reachability envelopes (1-hour and 2-hour walk-back buffers), worst-case slope bottlenecks, and elevation gain profiles.
- **Planetary Scientist**: Demands verifiable provenance for every terrain cell, differentiating stereo-photogrammetric DTMs from interpolated baselines.

---

## 5. Traceability & Epistemic Principles

ANGARAK strictly enforces data transparency. All metrics and displays must reference authentic NASA/USGS/ESA mission archives and carry explicit Epistemic Badges:
- `[MEASURED]`: Direct instrument recordings (e.g. HiRISE image pixels, rover positions).
- `[DERIVED]`: Computed terrain products (e.g. digital elevation models, slope rasters).
- `[ASSUMED]`: Operational constraints (e.g. $1.0\text{ m/s}$ walking speed, $15^\circ$ slope limits).
- `[SIMULATED]`: Pathfinding solutions ($A^*$ least-cost paths, travel-time contours).

