# Data Quality Policy — ANGARAK (अंगारक)

> **Document ID**: `DOC-04-QLT-05`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Quality Assurance & Data Integrity

---

## 1. Quality Standards for Planetary Rasters

Planetary orbital datasets frequently contain visual and photogrammetric anomalies resulting from extreme illumination, atmospheric dust, camera jitter, or stereo correlation dropouts. ANGARAK enforces five data quality gates:

```mermaid
flowchart LR
    QG1["Gate 1: Checksum & Header Integrity"] --> QG2["Gate 2: Coordinate & Projection Check"]
    QG2 --> QG3["Gate 3: Void & NoData Handling"]
    QG3 --> QG4["Gate 4: Slope Discontinuity Audit"]
    QG4 --> QG5["Gate 5: Evidence Mask Consistency"]
```

---

## 2. Quality Gates & Thresholds

### Gate 1: Checksum & Header Integrity
- All downloaded rasters must match published SHA-256 / MD5 checksums.
- PDS labels must validate against PDS3 / PDS4 XML schemas.

### Gate 2: Coordinate & Projection Alignment
- Coordinate reference systems must declare IAU 2000 Mars planetocentric datum.
- Bounding box coordinates must match known Gale Crater landmarks within $\pm 0.0005^\circ$ ($\approx 30\text{ m}$).

### Gate 3: NoData & Void Handling
- Elevation values $< -8000\text{ m}$ or $> 25000\text{ m}$ are flagged as invalid anomalies.
- In stereo DTM dropouts (shadowed scarp faces), voids must be filled using verified lower-resolution regional baselines (HRSC/MOLA) and tagged with **Grade 3 (Lowest Confidence)** in the Terrain Evidence Mask. Voids must NEVER be silently interpolated without updating the Evidence Mask.

### Gate 4: Slope Discontinuity Audit
- Spurious elevation spikes resulting in non-physical slope artifacts ($>60^\circ$ on flat crater plains) must be identified via high-pass filtering and masked.

### Gate 5: Evidence Mask Consistency
- Every pixel in the processed elevation grid must have a corresponding, non-null value in the Terrain Evidence Mask ($0, 1, 2, 3$).

