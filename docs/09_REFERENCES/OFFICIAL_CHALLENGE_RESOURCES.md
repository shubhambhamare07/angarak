# Official Challenge Resources Register — ANGARAK

> **Document ID**: `DOC-09-OFF-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Regulatory & Challenge Compliance

---

## 1. Challenge Identification

- **Hackathon**: NASA International Space Apps Challenge 2026
- **Challenge Name**: *Interplanetary Survival Guide: Martian Map*
- **Official Challenge URL**: `https://www.spaceappschallenge.org/` (Challenge pages subject to seasonal portal updates)

---

## 2. Official Resources Logged & Verification Status

In accordance with [AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md) Rule 2 and Section 10 directives, official resources referenced in the challenge documentation and Space Apps knowledge bases are cataloged below. Items confirmed via direct portal search are marked `VERIFIED`; items requiring manual portal account verification are explicitly marked `PENDING USER CONFIRMATION`.

```mermaid
flowchart TD
    Official["NASA Space Apps Challenge Resources"]
    Official --> R1["Mars Trek (NASA JPL Solar System Treks) - VERIFIED"]
    Official --> R2["NASA Planetary Data System (PDS) - VERIFIED"]
    Official --> R3["USGS-NASA Planetary Geologic Mapping - VERIFIED"]
    Official --> R4["Specific Challenge Resources Tab - PENDING USER CONFIRMATION"]
```

---

### RES-01: Mars Trek (NASA Solar System Treks)
- **Official Title**: NASA Mars Trek Visualization Portal
- **Provider**: NASA Jet Propulsion Laboratory (JPL)
- **URL**: `https://trek.nasa.gov/mars/`
- **Description**: Browser-based interactive portal providing layered planetary maps, orbital mosaics, elevation profiles, and 3D globe visualization derived from NASA Mars missions.
- **Data Format**: Interactive Web GIS / WMTS tile service / REST endpoints.
- **Access Instructions**: Freely accessible via public web interface and API endpoints.
- **Status in Challenge**: `RECOMMENDED`
- **Verification Status**: `VERIFIED (Official NASA JPL portal confirmed)`

---

### RES-02: NASA Planetary Data System (PDS)
- **Official Title**: NASA Planetary Data System (PDS)
- **Provider**: NASA Planetary Science Division / Caltech JPL
- **URL**: `https://pds.nasa.gov/` (Geosciences Node: `https://pds-geosciences.wustl.edu/`)
- **Description**: NASA's official, primary public repository for all digital science data collected by planetary orbiters, landers, and rovers (including Curiosity MSL, MRO, MGS, Odyssey).
- **Data Format**: PDS3/PDS4 archives, GeoTIFF, IMG, VICAR, Shapefiles, ASCII tables.
- **Access Instructions**: Open access via HTTP/HTTPS download and PDS Search APIs.
- **Status in Challenge**: `RECOMMENDED`
- **Verification Status**: `VERIFIED (Primary planetary science repository)`

---

### RES-03: USGS Astrogeology Planetary Mapping & GIS Tools
- **Official Title**: USGS Planetary GIS and Astropedia
- **Provider**: USGS Astrogeology Science Center / NASA
- **URL**: `https://astrogeology.usgs.gov/` / `https://planetarymaps.usgs.gov/`
- **Description**: Standardized planetary cartographic products, merged digital elevation models (including Gale Crater DEM v3), orthophotomosaics, and geodetic reference systems.
- **Data Format**: Cloud-Optimized GeoTIFF, ISIS cube (`.cub`), Map services.
- **Access Instructions**: Direct HTTPS download via public USGS servers.
- **Status in Challenge**: `RECOMMENDED`
- **Verification Status**: `VERIFIED (Official USGS mapping portal confirmed)`

---

## 3. Pending User Confirmation Checklist (Dynamic Hackathon Resources Tab)

Because official Space Apps Challenge portals periodically update their dynamic "Resources" tab during the hackathon competition cycle:

- [ ] **Checklist Item 1**: Log into `spaceappschallenge.org` and inspect the "Resources" tab for the *Interplanetary Survival Guide: Martian Map* challenge page.
- [ ] **Checklist Item 2**: Verify if specific pre-packaged sample landing site datasets (e.g. Jezero Crater vs Gale Crater) are designated as mandatory competition baselines.
- [ ] **Checklist Item 3**: Confirm if specific API keys or endpoints are provided by challenge sponsors for real-time weather, solar flux, or thermal data.
- [ ] **Checklist Item 4**: Record any newly announced official challenge resources in this document prior to starting Phase 2.

