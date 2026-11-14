# Challenge Analysis & Judging Alignment — ANGARAK

> **Document ID**: `DOC-00-CHL-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Competitive Strategy & Compliance

---

## 1. Official Challenge Breakdown

- **Challenge Title**: *Interplanetary Survival Guide: Martian Map*
- **Competition**: NASA International Space Apps Challenge 2026
- **Category**: Planetary Exploration Intelligence / Geospatial Analysis / Human Marswalk Planning

### Official Challenge Objectives
1. Create a layered, integrated interactive map of a specific location or route on the Martian surface.
2. Ingest authentic, open scientific data from multiple NASA missions (orbiters, landers, rovers).
3. Combine topography, geology, environmental context, and operational hazards into a cohesive interface.
4. Provide a survival and field science planning tool specifically tailored for simulated human Marswalks.

---

## 2. Space Apps Global Judging Criteria Alignment

| Judging Criterion | Weight | How ANGARAK Directly Addresses the Criterion |
| :--- | :--- | :--- |
| **Impact** | High | Transitions Mars surface planning from ad-hoc rover driving to evidence-graded human navigation. Solves the core planetary dilemma of heterogeneous data quality by introducing the Terrain Evidence Mask. |
| **Creativity & Innovation** | High | First system to use the *absence* or *coarseness* of terrain evidence as an explicit path cost in $A^*$ routing. First platform to benchmark human walk models against Curiosity's authentic historical traverse ground truth. |
| **Validity & Science** | High | 100% authentic NASA/USGS/ESA data. Permanent anti-hallucination rules (AGENTS.md). Strict Epistemic Badges (`[MEASURED]`, `[DERIVED]`, `[ASSUMED]`, `[SIMULATED]`). Explicit datum, ellipsoid, and projection handling. |
| **Relevance** | High | Directly fulfills every prompt of the "Interplanetary Survival Guide: Martian Map" challenge. Focused on high-priority human landing candidate environment (Gale Crater / Mount Sharp). |
| **Presentation & UX** | High | Premium mission-control aesthetic built on CesiumJS. Desktop-first responsive workstation. Clear visual hierarchy, accessible color palettes, and real-time interactive profiling. |

---

## 3. Competitive Differentiation Matrix

```mermaid
flowchart TD
    subgraph Typical Generic Hackathon Entry
        G1["Generic Mars Globe viewer"]
        G2["Treats all elevation as 100% certain"]
        G3["Fictional sci-fi UI with fake oxygen/health bars"]
        G4["Decorative routes drawn across arbitrary lines"]
    end

    subgraph ANGARAK International-Level Architecture
        A1["High-fidelity 3D regional twin in Gale Crater"]
        A2["Quantitative Terrain Evidence Mask (Grades 0-3)"]
        A3["Mathematically rigorous Epistemic Badge classification"]
        A4["Curiosity historical traverse replay & benchmark verification"]
    end
```

ANGARAK distinguishes itself from superficial submissions by prioritizing scientific honesty, mathematical rigor, and engineering discipline over flashy, fictitious science fiction tropes.

