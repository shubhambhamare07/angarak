# Planetary Data Directory Structure — ANGARAK (अंगारक)

> **Strict Data Policy**: Never commit raw planetary rasters, GeoTIFFs, or uncompressed scientific grids to Git.
> All directories below are governed by the repository `.gitignore`.

```text
data/
├── README.md              # Data directory policy & guidelines (this file)
├── raw/                   # Raw unmodified NASA, USGS & PDS downloads (GeoTIFF, Shapefiles, Labels)
├── interim/               # Intermediate clipped, reprojected, or un-tiled rasters
├── processed/             # Final browser-ready quantized-mesh tiles, flat binary cost grids, and tilesets
├── manifests/             # Immutable JSON data provenance and checksum manifests
└── external/              # External reference polygons, boundaries, and static lookups
```

### Accessing Data in Future Phases:
- In Phase 2, automated fetch scripts in `pipeline/acquisition/` will stream and verify candidate datasets into `data/raw/`.
- Pre-processed web assets are served either locally or from edge object storage (Cloudflare R2).

