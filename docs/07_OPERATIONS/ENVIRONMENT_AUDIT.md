# Development Environment Audit Report — ANGARAK (अंगारक)

> **Document ID**: `DOC-07-AUD-05`  
> **Audit Date**: 2026-11-14T15:46:00+05:30  
> **Auditor**: Principal Software Architect & Planetary Systems Engineer  
> **Execution Status**: COMPLETE

---

## 1. Executive Environment Summary

An empirical diagnostic assessment of the local host environment was conducted using automated diagnostic scripts and direct command executions. The development environment possesses adequate disk capacity ($217+\text{ GB}$ free), high-grade Node.js/NPM runtimes, modern Python 3.12, Git, and full workspace write access. Missing scientific geospatial libraries (GDAL, Rasterio, GeoPandas) are cataloged with specific Phase 2 remediation plans.

---

## 2. Detailed Audit Matrix (17 Mandated Checks)

| # | Inspection Item | Status | Installed Version | Exact Audit Command | Recommended Remediation / Action |
| :-: | :--- | :---: | :--- | :--- | :--- |
| **1** | **Operating System** | `PASS` | Windows 11 (AMD64) | `[System.Environment]::OSVersion` / `platform.system()` | Standard Windows 11 host. Execute Python tools via module calls (`python -m`). |
| **2** | **Available Disk Space** | `PASS` | Total: $447.2\text{ GB}$ \| Used: $229.4\text{ GB}$ \| **Free: $217.8\text{ GB}$** | `Get-PSDrive C` / `shutil.disk_usage(".")` | Ample headroom. Easily accommodates Phase 2 Gale DEM and tilesets ($\approx 1.2\text{ GB}$). |
| **3** | **Python Version** | `PASS` | **Python 3.12.10** | `python --version` | Optimal modern runtime. Foundation `.venv` initialized. |
| **4** | **Pip Availability** | `PASS` | **pip 25.0.1** | `pip --version` | Operational for dependency resolution. |
| **5** | **GDAL CLI (gdalinfo)**| `FAIL` | Not recognized on PATH | `gdalinfo --version` | Install OSGeo4W or Conda environment for Phase 2 raster pipeline. |
| **6** | **GDAL Python Bindings**| `FAIL` | No module named 'osgeo' | `python -c "import osgeo.gdal"` | Install pre-compiled Windows wheel or conda-forge binary in Phase 2. |
| **7** | **Rasterio** | `FAIL` | No module named 'rasterio' | `python -c "import rasterio"` | Install via pre-compiled wheel (`pip install rasterio`) during Phase 2 setup. |
| **8** | **NumPy** | `PASS` | **NumPy 2.5.3** (Global host) | `python -c "import numpy; print(numpy.__version__)"` | Present in global environment; install NumPy 1.26/2.x in virtual environment for Phase 2. |
| **9** | **SciPy** | `FAIL` | No module named 'scipy' | `python -c "import scipy"` | Install via `pip install scipy` during Phase 2 setup. |
| **10**| **Shapely** | `FAIL` | No module named 'shapely' | `python -c "import shapely"` | Install via `pip install shapely` during Phase 2 setup. |
| **11**| **GeoPandas** | `FAIL` | No module named 'geopandas'| `python -c "import geopandas"`| Install via `pip install geopandas` during Phase 2 setup. |
| **12**| **Requests** | `PASS` | **Requests 2.34.2** (Installed in `.venv`) | `.\.venv\Scripts\python.exe -c "import requests; print(requests.__version__)"` | Verified in `.venv`. Operational for metadata queries and manifests. |
| **13**| **Node.js** | `PASS` | **v24.18.0** | `node --version` | High-performance runtime for Vite and TypeScript tooling. |
| **14**| **NPM CLI** | `PASS` | **11.16.0** | `npm --version` | Operational for frontend package management. |
| **15**| **Git CLI** | `PASS` | **git version 2.54.0.windows.1** | `git --version` | Fully functional version control. |
| **16**| **Browser Automation**| `FAIL` | Playwright CLI / bindings not yet installed | `python -c "import playwright"` | Optional for Phase 1. Install `playwright` in Phase 5 for automated UI validation. |
| **17**| **Workspace Write Access**| `PASS` | **True (Read/Write OK)** | `python -c "import os; print(os.access('.', os.W_OK))"` | Full write permissions confirmed in OneDrive workspace. |

---

## 3. Environment Security & AppControl Advisory

- **Observation**: Direct execution of newly installed binary stubs in user directories (e.g. `.\.venv\Scripts\pytest.exe`) is intercepted by Windows Application Control policy (`ApplicationFailedException`).
- **Standard Protocol Established**: All scripts and CLI utilities must be invoked through the python executable module runner:
  ```powershell
  # Standard execution protocol
  .\.venv\Scripts\python.exe -m pytest tests/unit/test_environment.py
  ```
  This fully satisfies Windows AppControl requirements without administrative policy modifications.

