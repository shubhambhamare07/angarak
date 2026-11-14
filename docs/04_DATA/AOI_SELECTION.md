# Area of Interest (AOI) Selection Protocol — ANGARAK

> **Document ID**: `DOC-04-AOI-06`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Scientific Site Selection Protocol

---

## 1. Study Area Candidate: Lower Mount Sharp (Aeolis Mons), Gale Crater

**Nominal Center Coordinates**: $\sim 5.4^\circ\text{S}, 137.8^\circ\text{E}$  
**Target Geomorphic Unit**: Lower Mount Sharp Boxwork Ridge Campaign (Curiosity Sols $\sim 4534\text{–}4844$)  
**Fallback Study Area**: Aeolis Palus / Bradbury Landing Plains ($\sim 4.6^\circ\text{S}, 137.4^\circ\text{E}$)

```mermaid
flowchart TD
    WhyGale["Gale Crater Selected"]
    WhyGale --> R1["Multi-Sensor Coverage: HiRISE, CTX, HRSC, MOLA"]
    WhyGale --> R2["13+ Earth Years of Curiosity Ground Truth"]
    WhyGale --> R3["Boxwork Ridge Campaign: Complex slope & groundwater science"]
```

---

## 2. Anti-Hallucination AOI Derivation Protocol (Phase 2 Mandate)

> [!IMPORTANT]
> The exact final bounding box coordinates of the study area MUST NOT BE GUESSED OR FABRICATED.
> During Phase 2, the bounding box will be derived deterministically from authentic rover waypoint records following the seven-step protocol below.

```mermaid
sequenceDiagram
    autonumber
    participant PDS as PDS Analyst's Notebook
    participant Script as AOI Derivation Script
    participant Mask as Evidence Intersector
    participant Box as Final AOI Bounding Box

    PDS->>Script: 1. Download MSL Waypoint Telemetry (CSV / Shapefile)
    Script->>Script: 2. Filter Sols 4534 - 4844 (Boxwork Campaign)
    Script->>Script: 3. Compute Min/Max Lat & Lon Extent
    Script->>Script: 4. Apply Proposed 1.5 km Spatial Buffer
    Script->>Mask: 5. Intersect with Verified HiRISE/CTX DTM Footprints
    Mask->>Script: 6. Constrain Extent to ~15 x 15 km
    Script->>Box: 7. Record Exact Coordinates & Manifest into data/manifests/aoi_extent.json
```

### The Seven-Step Derivation Steps:
1. **Obtain authentic records**: Download official MSL waypoint records directly from the NASA PDS Analyst's Notebook.
2. **Filter target campaign**: Isolate waypoints corresponding to the Boxwork ridge campaign (approximately Sols 4534–4844, subject to verification in Phase 2).
3. **Derive actual extent**: Compute minimum and maximum planetocentric latitude and longitude $[\phi_{\text{min}}, \phi_{\text{max}}, \lambda_{\text{min}}, \lambda_{\text{max}}]$ across the filtered waypoints.
4. **Apply 1.5 km buffer**: Expand the boundary by $1.5\text{ km}$ ($0.0253^\circ$ latitude / longitude) in all directions to provide operational margin and alternative bypass corridors.
5. **Intersect high-resolution coverage**: Verify that the buffered bounding box intersects high-resolution HiRISE DTM and CTX mosaic footprints.
6. **Constrain dimensions**: Ensure total extent remains approximately within $15 \times 15\text{ km}$ ($0.25^\circ \times 0.25^\circ$) to preserve memory and rendering budgets.
7. **Record resulting coordinates**: Write exact, verified coordinates into `data/manifests/aoi_extent.json` alongside instrument coverage statistics.

