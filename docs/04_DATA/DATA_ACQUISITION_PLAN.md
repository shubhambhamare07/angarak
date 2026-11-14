# Data Acquisition Plan (Phase 2 Roadmap) — ANGARAK

> **Document ID**: `DOC-04-ACQ-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Operational Planning Specification

---

## 1. Operational Rules for Phase 2 Data Acquisition

> [!CAUTION]
> NO BULK SCIENTIFIC DATA DOWNLOADS ARE AUTHORIZED IN PHASE 1.
> This plan details the verified execution strategy for **Phase 2**, which will begin only after explicit human authorization.

### Acquisition Directives:
1. **Targeted Subsets Only**: Download only the bounding box subset for the Gale Crater AOI ($15 \times 15\text{ km}$) where available, avoiding multi-gigabyte global downloads.
2. **Checksum Verification**: Every downloaded file must be verified against official MD5/SHA-256 hashes before ingestion into `data/raw/`.
3. **Bandwidth & Storage Conservation**: All interim and processed rasters must be stored locally in `.gitignore` workspaces (`data/raw/`, `data/interim/`, `data/processed/`).

---

## 2. Step-by-Step Acquisition Sequence (Phase 2)

```mermaid
flowchart TD
    Step1["Step 1: Download Curiosity Historical Waypoints (Shapefiles/CSV) (~10 MB)"]
    Step2["Step 2: Filter Waypoints for Boxwork Campaign (Sols 4534-4844)"]
    Step3["Step 3: Compute Exact AOI Bounding Box + 1.5 km Buffer"]
    Step4["Step 4: Stream/Download USGS Gale Merged DEM v3 AOI Extent (~300-600 MB)"]
    Step5["Step 5: Acquire HiRISE DTM Footprint Shapefiles & Orthophoto Tiles (~200 MB)"]
    Step6["Step 6: Build Verification Manifest & Hash Registry"]

    Step1 --> Step2
    Step2 --> Step3
    Step3 --> Step4
    Step4 --> Step5
    Step5 --> Step6
```

---

## 3. Storage Budgets & Network Allocation

| Dataset | Planned Source | Expected Raw Size | Local Storage Destination |
| :--- | :--- | :---: | :--- |
| Curiosity Traverse | PDS Analyst's Notebook | $\sim 15\text{ MB}$ | `data/raw/msl_traverse/` |
| Gale DEM (AOI Subset)| USGS Astropedia (v3) | $\sim 500\text{ MB}$ | `data/raw/dem/` |
| HiRISE Footprints | University of Arizona | $\sim 5\text{ MB}$ | `data/raw/footprints/` |
| CTX / Imagery AOI | Murray Lab / USGS | $\sim 400\text{ MB}$ | `data/raw/imagery/` |
| **Total Phase 2 Budget**| | **$\le 1.2\text{ GB}$** | (Well within 217 GB available disk) |

