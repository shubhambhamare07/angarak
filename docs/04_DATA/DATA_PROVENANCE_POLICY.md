# Data Provenance Policy — ANGARAK (अंगारक)

> **Document ID**: `DOC-04-PRV-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Data Integrity & Scientific Governance

---

## 1. Cardinal Provenance Mandates

To uphold the highest standards of scientific credibility for the NASA Space Apps Challenge 2026:

1. **Unbroken Chain of Custody**: Every raster, vector, or tabular metric displayed in ANGARAK must be traceable back to an authentic, peer-reviewed primary NASA, USGS, or ESA mission product.
2. **Sidecar Manifests**: Every processed asset under `data/processed/` must be paired with an immutable JSON manifest detailing:
   - Primary data source URL and archive node.
   - Exact product identifier (PDS Product ID).
   - Timestamp of acquisition and SHA-256 hash.
   - Processing software, library versions, and command parameters.
   - Licensing and usage permissions.
3. **No Phantom Datasets**: Never reference nonexistent mission products or fabricate synthetic datasets without prominent disclaimers.

---

## 2. Manifest Schema (`provenance_manifest.json`)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AngarakProvenanceRecord",
  "type": "object",
  "properties": {
    "asset_id": { "type": "string" },
    "layer_name": { "type": "string" },
    "epistemic_badge": { "type": "string", "enum": ["MEASURED", "DERIVED", "ASSUMED", "SIMULATED"] },
    "source_archive": { "type": "string" },
    "product_id": { "type": "string" },
    "source_url": { "type": "string", "format": "uri" },
    "sha256": { "type": "string" },
    "processing_pipeline": {
      "type": "object",
      "properties": {
        "script": { "type": "string" },
        "gdal_version": { "type": "string" },
        "parameters": { "type": "object" }
      }
    },
    "licensing": { "type": "string" }
  },
  "required": ["asset_id", "layer_name", "epistemic_badge", "source_url", "sha256"]
}
```

---

## 3. UI Provenance Inspection

ANGARAK embeds an active **Provenance Inspector Drawer** within the web client. Clicking any map layer or terrain cell triggers a direct query to the loaded manifest, rendering:
- Mission name and instrument payload.
- Orbit number, capture sol, and resolution.
- Direct outbound link to the official NASA PDS / USGS Astropedia catalog entry.

