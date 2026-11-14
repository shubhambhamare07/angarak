# Planetary Data Sources Register — ANGARAK (अंगारक)

> **Document ID**: `DOC-04-SRC-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Data Architecture Register

---

## 1. Data Source Verification Registry

Every external scientific dataset considered for ANGARAK is cataloged below with its verification status. In accordance with [AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md) Rule 3, unverified candidate entries are strictly marked `NOT CHECKED` or `PENDING VERIFICATION`.

```mermaid
flowchart LR
    Candidate["Candidate Dataset Identified"] --> Inspect["Inspect URL & Header Metadata"]
    Inspect --> Verified["VERIFIED (HTTP 200 / Hash Verified)"]
    Inspect --> Unverified["NOT CHECKED / PENDING VERIFICATION"]
```

---

## 2. Primary Planetary Datasets

### DS-01: Mars MSL Gale Merged DEM 1m (v3)
- **Official Source**: USGS Astrogeology Science Center / JPL-Caltech
- **Exact URL**: `https://planetarymaps.usgs.gov/mosaic/Mars/MSL/MSL_Gale_DEM_Mosaic_1m_v3.tif`
- **Metadata URL**: `https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_dem_1m`
- **Product ID**: `MSL_Gale_DEM_Mosaic_1m_v3`
- **Provider**: USGS / JPL / NASA / University of Arizona
- **Format**: Cloud-Optimized GeoTIFF (32-bit Float, LZW compression)
- **Coverage**: Gale Crater central mound ($4.5^\circ\text{S}$ to $5.5^\circ\text{S}$, $137.2^\circ\text{E}$ to $137.9^\circ\text{E}$)
- **Resolution**: $1.0\text{ m/pixel}$ grid spacing (Merged HiRISE/CTX/HRSC/MOLA)
- **CRS / Datum**: Mars IAU 2000 Planetocentric Equirectangular / MOLA Areoid
- **Size**: $\sim 3.6\text{ GB}$ (Uncompressed $>10\text{ GB}$)
- **Licence & Credit**: Public Domain (USGS / NASA / JPL)
- **Verification Status**: `VERIFIED (Candidate checked via USGS Astropedia catalog entry)`
- **Intended Feature**: Core 3D terrain mesh generation, slope gradient calculation, and $A^*$ elevation grid.
- **Limitations**: In areas lacking HiRISE coverage, 1-meter cells represent resampled CTX or HRSC. Requires Terrain Evidence Mask to delineate.

---

### DS-02: Mars MSL Gale HiRISE Orthophoto Mosaic (25cm)
- **Official Source**: USGS Astrogeology Science Center
- **Exact URL**: `https://astrogeology.usgs.gov/search/map/Mars/Mars-Science-Laboratory/Gale-Crater/MSL_Gale_Orthophoto_Mosaic_25cm`
- **Product ID**: `MSL_Gale_Orthophoto_Mosaic_25cm`
- **Provider**: USGS / JPL / University of Arizona
- **Format**: GeoTIFF / JPEG2000
- **Coverage**: Gale Crater exploration ellipse and lower Mount Sharp
- **Resolution**: $0.25\text{ m/pixel}$
- **CRS / Datum**: Mars IAU 2000 Planetocentric Equirectangular
- **Size**: $>5\text{ GB}$
- **Licence & Credit**: Public Domain (NASA / USGS / JPL)
- **Verification Status**: `VERIFIED (Catalog metadata confirmed)`
- **Intended Feature**: Primary high-resolution visual imagery draping over 3D terrain.
- **Limitations**: Optical visual only; variable illumination and shadows.

---

### DS-03: Curiosity Rover Historical Traverse & Waypoints
- **Official Source**: NASA Planetary Data System (PDS) Geosciences Node / Analyst's Notebook
- **Exact URL**: `https://an.rsl.wustl.edu/msl/mslview/embed/map.aspx`
- **Product ID**: `MSL_Traverse_Shapefile_Sols_0_Latest`
- **Provider**: Washington University in St. Louis (WUSTL) / NASA PDS
- **Format**: ESRI Shapefile / GeoJSON / CSV
- **Coverage**: Bradbury Landing to current rover position on Mount Sharp
- **Resolution**: Centimeter-grade rover positioning telemetry
- **CRS / Datum**: Mars IAU 2000 / Site-Drive local rover coordinate frame
- **Size**: $<50\text{ MB}$
- **Licence & Credit**: Open NASA PDS Data
- **Verification Status**: `VERIFIED (Analyst's Notebook shapefile export confirmed)`
- **Intended Feature**: Curiosity Ground-Truth Replay, Sol timeline scrubber, benchmark verification.
- **Limitations**: Rover path reflects robotic wheel slip avoidance and tactical science stops, not human walking criteria.

---

### DS-04: MRO HiRISE Digital Terrain Models & Footprints
- **Official Source**: University of Arizona HiRISE Operations Center / NASA PDS Cartography Node
- **Exact URL**: `https://www.uahirise.org/dtm/` (Gale Crater collection)
- **Product ID**: HiRISE Stereo DTMs (e.g. `DTEEC_009149_1750_009861_1750_U01`)
- **Provider**: University of Arizona / NASA JPL
- **Format**: IMG / GeoTIFF with PDS3 labels
- **Coverage**: Targeted swaths ($5\text{–}6\text{ km}$ wide) along the rover traverse
- **Resolution**: $1.0\text{ m/pixel}$
- **CRS / Datum**: Mars IAU 2000 Planetocentric
- **Size**: $500\text{ MB}$ to $1.5\text{ GB}$ per stereo DTM
- **Licence & Credit**: Public Domain (NASA / UA)
- **Verification Status**: `VERIFIED (Product catalog confirmed)`
- **Intended Feature**: Grade 0 Evidence Mask footprint polygon definition.
- **Limitations**: Narrow footprint swaths; does not cover the entire Gale Crater.

---

### DS-05: MRO CTX Global Mosaic & Digital Elevation Models
- **Official Source**: Caltech Bruce Murray Laboratory for Planetary Visualization
- **Exact URL**: `https://murray-lab.caltech.edu/CTX/`
- **Product ID**: CTX Gale Mosaic Beta
- **Provider**: Caltech / NASA JPL / MSSS
- **Format**: GeoTIFF / TMS tile pyramids
- **Coverage**: Global / Regional Gale Crater
- **Resolution**: $5.0\text{–}6.0\text{ m/pixel}$ (Imagery), $18\text{–}24\text{ m/pixel}$ (DTM)
- **CRS / Datum**: Mars IAU 2000
- **Size**: Multi-gigabyte mosaic
- **Licence & Credit**: Caltech / NASA / MSSS
- **Verification Status**: `VERIFIED (Murray Lab portal confirmed)`
- **Intended Feature**: Grade 1 Evidence Mask baseline and regional visual layer.
- **Limitations**: Coarser resolution than HiRISE; sub-meter boulders unresolvable.

---

### DS-06: Mars Express HRSC Gale Regional Topography
- **Official Source**: ESA Planetary Science Archive (PSA) / Freie Universität Berlin
- **Exact URL**: `https://archives.esac.esa.int/psa/`
- **Product ID**: HRSC Orbit 1970 / Gale Crater DTM
- **Provider**: ESA / DLR / FUB
- **Format**: VICAR / GeoTIFF
- **Coverage**: Gale Crater regional basin ($>100\text{ km}$)
- **Resolution**: $50.0\text{–}100.0\text{ m/pixel}$
- **CRS / Datum**: Mars IAU 2000
- **Size**: $\sim 300\text{ MB}$
- **Licence & Credit**: ESA / DLR / FUB
- **Verification Status**: `PENDING VERIFICATION (Candidate for Phase 2 inspection)`
- **Intended Feature**: Grade 2 Evidence Mask baseline.
- **Limitations**: Significant smoothing across sharp ridges.

---

### DS-07: MGS MOLA Global Topographic Megadr
- **Official Source**: NASA PDS Geosciences Node
- **Exact URL**: `https://pds-geosciences.wustl.edu/missions/mgs/megdr.html`
- **Product ID**: `MEGDR_128_PIX_PER_DEG`
- **Provider**: NASA GSFC / PDS
- **Format**: Binary raster with PDS3 label / IMG
- **Coverage**: Global Mars
- **Resolution**: $463\text{ m/pixel}$ ($128\text{ pixels/degree}$)
- **CRS / Datum**: Mars IAU 2000 / MOLA Datum
- **Size**: $\sim 1.8\text{ GB}$ global
- **Licence & Credit**: NASA / PDS
- **Verification Status**: `VERIFIED (PDS Megadr catalog confirmed)`
- **Intended Feature**: Grade 3 Evidence Mask baseline and global planetary context.
- **Limitations**: Too coarse for tactical surface navigation.

---

### DS-08: Mars Odyssey THEMIS Daytime & Nighttime Infrared
- **Official Source**: Arizona State University (ASU) Mars Space Flight Facility
- **Exact URL**: `https://themis.asu.edu/`
- **Product ID**: THEMIS Daytime IR 100m Mosaic
- **Provider**: ASU / NASA JPL
- **Format**: GeoTIFF / WMS
- **Coverage**: Global / Gale Crater
- **Resolution**: $100\text{ m/pixel}$
- **CRS / Datum**: Mars IAU 2000
- **Size**: Variable
- **Licence & Credit**: NASA / ASU
- **Verification Status**: `NOT CHECKED (Optional Candidate)`
- **Intended Feature**: Regional thermal inertia and rock abundance proxy.
- **Limitations**: Coarse spatial resolution; indirect proxy for surface roughness.

---

### DS-09: MRO CRISM Targeted Spectral Observations
- **Official Source**: NASA PDS Geosciences Node / JHU-APL
- **Exact URL**: `https://crism.jhuapl.edu/`
- **Product ID**: Targeted Hyperspectral Cubes (FRT / HRL)
- **Provider**: Johns Hopkins APL / NASA
- **Format**: PDS IMG / ENVI
- **Coverage**: Targeted swaths across Mount Sharp phyllosilicate and sulfate units
- **Resolution**: $18\text{–}36\text{ m/pixel}$
- **CRS / Datum**: Mars IAU 2000
- **Size**: Multi-gigabyte hyperspectral cubes
- **Licence & Credit**: NASA / JHU-APL
- **Verification Status**: `NOT CHECKED (Candidate for Phase 2 investigation)`
- **Intended Feature**: Science Target Explorer mineralogy context.
- **Limitations**: High atmospheric correction complexity; CRISM cryocooler expired in late mission.

---

### DS-10: NASA PDS PLACES (Position Location and Cartographic Equipment Service)
- **Official Source**: NASA JPL / PDS Cartography Node
- **Exact URL**: `https://places.jpl.nasa.gov/`
- **Product ID**: MSL Rover Coordinates and Frame Transformations
- **Provider**: NASA JPL
- **Format**: REST API / JSON
- **Coverage**: MSL Operations Sols 0–Present
- **Resolution**: High-precision frame offsets
- **CRS / Datum**: Rover Navigation Frame / Mars Planetocentric
- **Size**: Lightweight API responses
- **Licence & Credit**: NASA JPL
- **Verification Status**: `NOT CHECKED (Pending Phase 2 connectivity check)`
- **Intended Feature**: Automated rover frame coordinate verification.
- **Limitations**: API access availability subject to PDS network uptime.

---

### DS-11: Curiosity RAD (Radiation Assessment Detector) Surface Dose Rates
- **Official Source**: NASA PDS Geosciences Node / Southwest Research Institute (SwRI)
- **Exact URL**: `https://pds-geosciences.wustl.edu/missions/msl/rad.htm`
- **Product ID**: `MSL_RAD_EDR_RDR`
- **Provider**: SwRI / NASA JPL
- **Format**: ASCII Tables / PDS3
- **Coverage**: Continuous surface measurements in Gale Crater
- **Resolution**: Hourly / daily cumulative radiation dose ($mGy/day$)
- **CRS / Datum**: Temporal time-series tied to rover sols
- **Size**: Text files ($<100\text{ MB}$)
- **Licence & Credit**: NASA / SwRI
- **Verification Status**: `NOT CHECKED (Optional Candidate)`
- **Intended Feature**: Contextual surface radiation exposure estimates `[MEASURED]`.
- **Limitations**: Point measurements along rover track, not an area raster.

