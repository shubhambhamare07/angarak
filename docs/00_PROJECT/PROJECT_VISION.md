# Project Vision — ANGARAK (अंगारक)

> **Document ID**: `DOC-00-VIS-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Strategic Vision

---

## 1. Core Philosophy: Evidence-Graded Navigation

Most terrestrial mapping systems operate under the assumption that the base map is universally accurate, continuously updated, and grounded in centimeter-grade GNSS satellites. On Mars, **no such infrastructure exists**.

Planetary cartography is inherently heterogeneous. In a single 10-kilometer traverse, an explorer may step from a region measured with 1-meter precision by stereo orbital cameras into a zone where elevation is only inferred from 463-meter laser altimeter spots spaced kilometers apart.

> **The ANGARAK Principle**:  
> A route planner that does not communicate *how* it knows the ground elevation is dangerous. The quality of spatial evidence must directly modulate the route cost.

---

## 2. The Three Cardinal Pillars

ANGARAK is architected around three foundational technical differentiators:

### Pillar 1: The Terrain Evidence Mask
Instead of treating digital elevation as a uniform scalar field $z = f(x, y)$, ANGARAK couples every coordinate with an evidence tuple:
$$\mathbf{E}(x, y) = \langle z, \text{Grade}, \sigma_z, \text{Sensor}\rangle$$
Pathfinding algorithms treat uncertainty as an explicit penalty: routes navigate through well-evidenced corridors when slope conditions are equal, preventing explorers from blindly traversing unmapped blind spots.

```mermaid
flowchart LR
    HiRISE["HiRISE DTM (1m)<br/>Grade 0"] --> Mask["Terrain Evidence Mask"]
    CTX["CTX DTM (~20m)<br/>Grade 1"] --> Mask
    HRSC["HRSC DTM (~50m)<br/>Grade 2"] --> Mask
    MOLA["MOLA Grid (463m)<br/>Grade 3"] --> Mask
    Mask --> CostEngine["A* Pathfinding Cost Engine"]
```

### Pillar 2: Curiosity Ground-Truth Replay
We validate our orbital slope derivation and algorithmic path choices against the actual, historic traverse of NASA's Mars Science Laboratory *Curiosity* rover.
- By comparing orbital slope predictions with the real paths navigated by JPL rover planners over 13+ Earth years, we establish mathematical benchmark verification.
- **Explicit Boundary**: Curiosity's traverse validates data processing and algorithm behaviour—it does **not** establish physiological human safety.

### Pillar 3: Epistemic Rigor & Anti-Hallucination
ANGARAK rejects decorative, superficial "mission control" gimmicks. 
- No synthetic chatbot pretending to be an AI co-pilot.
- No fabricated oxygen depletion counters or made-up astronaut heart rates.
- No imaginary rock obstacles or fictitious mineral maps.
- Every metric displays its evidence tier: `[MEASURED]`, `[DERIVED]`, `[ASSUMED]`, or `[SIMULATED]`.

---

## 3. Product Vision & Long-Term Roadmap

```mermaid
flowchart TD
    V1["ANGARAK v0.1 (Phase 1)<br/>Foundational Architecture & Standards"] --> V2["ANGARAK v0.5 (Phase 2 & 3)<br/>3D Mars Digital Twin (Gale AOI) & Cesium Engine"]
    V2 --> V3["ANGARAK v1.0 (Phase 4 & 5)<br/>Evidence-Weighted A* Planner & Space Apps Submission"]
    V3 --> VFuture["Future Evolution<br/>Multi-Site Support (Jezero, Mawrth, Valles Marineris)"]
```

ANGARAK aspires to set the standard for how planetary data is visualized, analyzed, and communicated in aerospace hackathons and academic research: with total transparency, mathematically verifiable algorithms, and uncompromising scientific integrity.

