# Planetary Science Pipeline — ANGARAK (अंगारक)

> **Phase Authorization**: Pipeline scripts execute exclusively in **Phase 2** upon explicit user authorization.

```text
pipeline/
├── README.md              # Pipeline architecture overview (this file)
├── acquisition/           # Fetch scripts for NASA PDS, USGS, and HiRISE data
├── inspection/            # Metadata audit, raster header verification, and CRS validation
├── processing/            # Grid clipping, pixel co-registration, and reprojection
├── terrain/               # Multi-baseline slope, aspect, and roughness calculation
├── evidence/              # Footprint intersection and Terrain Evidence Mask rasterization
├── tiling/                # Quantized-mesh generation and TMS imagery pyramiding
├── manifests/             # Provenance manifest builders and JSON schema validation
└── tests/                 # Automated pytest tests for raster math & geodesy
```

