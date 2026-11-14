# Development Environment Setup Guide — ANGARAK (अंगारक)

> **Document ID**: `DOC-07-DEV-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Operations & Engineering Setup

---

## 1. System Requirements

- **Operating System**: Windows 11 / Windows 10 (Tested on Windows 11 AMD64), macOS 13+, or Ubuntu 22.04 LTS.
- **Python**: Version 3.10 to 3.12 (Audited on Python 3.12.10).
- **Node.js**: Version 18.x to 24.x (Audited on Node.js v24.18.0).
- **Git**: Version 2.30+ (Audited on Git 2.54.0).
- **Available Disk Space**: $\ge 15\text{ GB}$ recommended (Workspace currently has $217+\text{ GB}$ free).

---

## 2. Quick Setup Instructions

### Step 1: Clone Repository
```powershell
git clone https://github.com/your-username/angarak.git
cd angarak
```

### Step 2: Initialize Isolated Python Environment
```powershell
# Create virtual environment
python -m venv .venv

# Activate virtual environment (Windows PowerShell)
.\.venv\Scripts\Activate.ps1
# (If execution policies restrict script activation, run commands directly via .\.venv\Scripts\python.exe)
```

### Step 3: Install Foundation Dependencies (Phase 1)
```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-foundation.txt
```

### Step 4: Run Environment Audit & Validation
```powershell
# Run automated diagnostic
.\.venv\Scripts\python.exe scripts/environment_check/check_env.py

# Run unit tests
.\.venv\Scripts\python.exe -m pytest tests/unit/test_environment.py
```

> [!IMPORTANT]
> **Windows Security Directive**: On Windows hosts with AppControl or AppLocker policies, invoking generated executable binaries (e.g. `pytest.exe`) directly in user paths may be blocked by policy. Always invoke tools as Python modules: `python -m pytest <path>`.

---

## 3. Phase 2 Scientific Dependencies (Future)

For Phase 2 raster processing, GDAL and Rasterio will be installed via pre-compiled Windows wheels or a conda environment. See [ENVIRONMENT_AUDIT.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/docs/07_OPERATIONS/ENVIRONMENT_AUDIT.md) for detailed platform-specific recommendations.

