"""
ANGARAK — Development Environment Audit Script
Inspects OS, Python runtime, geospatial tooling, hardware capacity, and node tools.
"""

import sys
import os
import shutil
import platform
import subprocess
import json

def get_disk_space():
    total, used, free = shutil.disk_usage(".")
    return {
        "total_gb": round(total / (1024**3), 2),
        "used_gb": round(used / (1024**3), 2),
        "free_gb": round(free / (1024**3), 2)
    }

def check_command(cmd):
    try:
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, shell=True)
        if res.returncode == 0:
            return "PASS", res.stdout.strip().split("\n")[0]
        return "FAIL", res.stderr.strip().split("\n")[0] if res.stderr else "Non-zero exit code"
    except Exception as e:
        return "NOT AVAILABLE", str(e)

def check_python_module(mod_name):
    try:
        mod = __import__(mod_name)
        ver = getattr(mod, "__version__", "Available")
        return "PASS", ver
    except ImportError as e:
        return "FAIL", f"Not installed ({e})"
    except Exception as e:
        return "FAIL", str(e)

def main():
    print("=" * 60)
    print("ANGARAK DEVELOPMENT ENVIRONMENT AUDIT")
    print("=" * 60)

    # 1. OS & Platform
    os_info = f"{platform.system()} {platform.release()} (Architecture: {platform.machine()})"
    print(f"Operating System: {os_info}")

    # 2. Disk Space
    disk = get_disk_space()
    print(f"Workspace Disk Space: Total: {disk['total_gb']} GB | Used: {disk['used_gb']} GB | Free: {disk['free_gb']} GB")

    # 3. Write Permission
    write_ok = os.access(".", os.W_OK)
    print(f"Workspace Write Access: {'PASS' if write_ok else 'FAIL'}")

    # 4. Runtimes & Tools
    tools = {
        "Python CLI": "python --version",
        "Pip CLI": "pip --version",
        "Node.js CLI": "node --version",
        "NPM CLI": "npm --version",
        "Git CLI": "git --version",
        "GDAL CLI (gdalinfo)": "gdalinfo --version",
    }

    print("\n--- Command-Line Tools ---")
    tool_results = {}
    for name, cmd in tools.items():
        status, details = check_command(cmd)
        tool_results[name] = {"status": status, "details": details, "command": cmd}
        print(f"[{status}] {name}: {details}")

    # 5. Python Geospatial & Scientific Packages
    packages = [
        ("osgeo.gdal", "GDAL Python Bindings"),
        ("rasterio", "Rasterio"),
        ("numpy", "NumPy"),
        ("scipy", "SciPy"),
        ("shapely", "Shapely"),
        ("geopandas", "GeoPandas"),
        ("requests", "Requests"),
        ("playwright", "Playwright"),
    ]

    print("\n--- Python Scientific & Automation Modules ---")
    pkg_results = {}
    for mod, label in packages:
        status, details = check_python_module(mod)
        pkg_results[label] = {"status": status, "details": details, "module": mod}
        print(f"[{status}] {label}: {details}")

    summary = {
        "os": os_info,
        "disk": disk,
        "write_permission": write_ok,
        "tools": tool_results,
        "packages": pkg_results
    }

    # Save output for audit consumption
    out_path = os.path.join(os.path.dirname(__file__), "audit_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print("\nAudit completed. JSON report saved to scripts/environment_check/audit_results.json")

if __name__ == "__main__":
    main()

