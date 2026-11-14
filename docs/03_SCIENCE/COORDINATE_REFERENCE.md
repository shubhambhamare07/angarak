# Coordinate Reference & Mars Datum — ANGARAK (अंगारक)

> **Document ID**: `DOC-03-CRF-04`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Geodetic Standards & Cartographic Specification

---

## 1. Geodetic Datum & Ellipsoid Definition

Planetary calculations in ANGARAK strictly adhere to IAU/IAG Working Group on Cartographic Coordinates and Rotational Elements standards:

- **Reference Body**: Mars (499)
- **Reference Frame**: IAU 2000 Mars Planetocentric
- **Ellipsoid**: Triaxial (approximated as oblate spheroid for global rendering)
  - Semi-major axis (Equatorial $a$): $3,396,190.0\text{ m}$
  - Semi-minor axis (Polar $c$): $3,376,200.0\text{ m}$
  - Inverse Flattening ($1/f$): $169.81$
- **Vertical Datum**: MOLA Areoid Reference Surface ($0.0\text{ m}$ elevation = $3,396,000.0\text{ m}$ gravitational equipotential radius).

---

## 2. Coordinate Conventions: Planetocentric vs Planetographic

```mermaid
flowchart TD
    subgraph Planetocentric [Planetocentric Convention (ANGARAK Standard)]
        Origin["Origin: Center of Mars Mass"]
        LatP["Latitude phi: Angle from equatorial plane to point"]
        LonE["Longitude lambda: Measured Positive East (0° to 360°)"]
    end

    subgraph Planetographic [Planetographic Historical Convention]
        Norm["Referenced to local surface normal vector"]
        LonW["Historically measured Positive West (0° to 360°)"]
    end

    Planetographic -->|"Converted during ingestion (phi = arctan( (b/a)^2 * tan(phi_g) ))"| Planetocentric
```

### Conversion Formula:
$$\tan(\phi_{\text{centric}}) = \left(\frac{b}{a}\right)^2 \tan(\phi_{\text{graphic}}) = (1 - f)^2 \tan(\phi_{\text{graphic}})$$
In Gale Crater ($\approx -5.4^\circ$), the difference between planetocentric and planetographic latitude is small ($\approx 0.06^\circ \approx 3.5\text{ km}$), but uncorrected mixing of datums introduces unacceptable systematic error. The ANGARAK pipeline verifies that all input coordinates are converted to **Planetocentric East**.

---

## 3. Map Projections within the Gale Crater Study Area

For local high-precision raster processing and grid-based pathfinding, the pipeline projects the AOI into an **Equirectangular (Plate Carrée) projection centered on Gale Crater**:
- **Projection**: Equirectangular
- **Standard Parallel ($\phi_1$)**: $-5.0^\circ\text{ S}$
- **Central Meridian ($\lambda_0$)**: $137.5^\circ\text{ E}$
- **False Easting**: $0.0\text{ m}$
- **False Northing**: $0.0\text{ m}$

This projection minimizes distortion across the $15 \times 15\text{ km}$ AOI to less than $0.05\%$, allowing regular Cartesian grid spacing ($\Delta x, \Delta y$) for $A^*$ graph search.

