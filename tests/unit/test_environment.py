"""
Unit test for verifying basic workspace and Python foundation environment.
"""

import os
import sys
import shutil

def test_workspace_write_permission():
    """Verify that current working directory is writable."""
    assert os.access(".", os.W_OK), "Workspace directory must be writable."

def test_disk_space():
    """Verify that at least 10 GB of free space is available for operations."""
    _, _, free = shutil.disk_usage(".")
    free_gb = free / (1024**3)
    assert free_gb >= 10.0, f"Insufficient disk space. Free: {free_gb:.2f} GB, Required >= 10 GB"

def test_python_version():
    """Verify Python version is 3.10+."""
    assert sys.version_info >= (3, 10), f"Python version must be >= 3.10, found {sys.version}"

def test_foundation_dependencies():
    """Verify required foundation dependencies are importable."""
    import requests
    import jsonschema
    import yaml
    assert requests.__version__
    assert jsonschema.__version__
    assert yaml.__version__

