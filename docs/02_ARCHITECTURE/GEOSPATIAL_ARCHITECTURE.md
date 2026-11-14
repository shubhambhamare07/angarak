# Geospatial Architecture & Coordinate Reference — ANGARAK

> **Document ID**: `DOC-02-GEO-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Planetary Cartography & Geodesy Specification

---

## 1. Mars Geodetic Datum & Ellipsoid Definition

CesiumJS defaults to the terrestrial WGS84 ellipsoid ($a = 6378137\text{ m}, b = 6356752.3142\text{ m}$). Applying Earth's ellipsoid to Mars results in catastrophic coordinate distortion ($>45\%$ radial error). 

ANGARAK explicitly instantiates Cesium's core rendering context with the **IAU 2000 Mars Triaxial Ellipsoid**:

```javascript
// Mars IAU 2000 Ellipsoid Parameters
const MarsEllipsoid = new Cesium.Ellipsoid(
  3396190.0, // Semi-major axis (x) in meters
  3396190.0, // Semi-major axis (y) in meters
  3376200.0  // Semi-minor axis (z, polar) in meters
);
```

### Key Reference Constants:
- **Equatorial Radius ($a = b$)**: $3,396,190.0\text{ m}$ ($3,396.19\text{ km}$).
- **Polar Radius ($c$)**: $3,376,200.0\text{ m}$ ($3,376.20\text{ km}$).
- **Mean Radius**: $3,389,508.0\text{ m}$ ($3,389.51\text{ km}$).
- **Flattening ($f$)**: $\approx 0.005886$ ($1/169.8$).
- **Vertical Datum**: Mars Orbiter Laser Altimeter (MOLA) Areoid (equipotential gravitational surface defined as zero elevation).

---

## 2. Coordinate Reference System (CRS) & Conventions

```mermaid
flowchart LR
    Planetocentric["Planetocentric Coordinates<br/>Origin: Center of Mass<br/>Latitude: Angle from Equator (deg)<br/>Longitude: Positive East (0° to 360°)"] 
    --> Convert["Cesium Mars Ellipsoid Conversion"]
    --> ECEF["Fixed Cartesian (X, Y, Z)<br/>Rendering Coordinates"]
```

1. **Latitude Convention**: **Planetocentric Latitude** ($\phi$). The angle between the equatorial plane and a line drawn from the center of mass to the point on the surface. (Planetographic latitude, which references surface normals, is transformed during pipeline ingestion).
2. **Longitude Convention**: **East Longitude** ($\lambda$). Positive eastward from the prime meridian ($0^\circ$ to $360^\circ$ or $-180^\circ$ to $+180^\circ$), passing through the Airy-0 crater.
3. **Cartesian Transformation**:
   $$X = (N + h) \cos \phi \cos \lambda$$
   $$Y = (N + h) \cos \phi \sin \lambda$$
   $$Z = \left(\frac{b^2}{a^2} N + h\right) \sin \phi$$
   Where $N = \frac{a^2}{\sqrt{a^2 \cos^2 \phi + b^2 \sin^2 \phi}}$ and $h$ is orthometric height above the MOLA datum.

---

## 3. Terrain Representation: Quantized-Mesh vs Heightmap

For rendering 3D terrain in Cesium, ANGARAK utilizes the **Quantized-Mesh 1.0 terrain format**:
- **Format Structure**: Octree/quadtree tile pyramid where each tile contains pre-computed TIN (Triangulated Irregular Network) geometry with compressed 16-bit vertices ($u, v, h$) and horizon occlusion bounding spheres.
- **Why Quantized-Mesh over PNG Heightmaps?**
  - Instant GPU vertex parsing without client-side triangulation overhead.
  - Skirt support around tile edges to prevent cracking artifacts across Level of Detail (LOD) boundaries.
  - Built-in support for surface normal vectors, enabling accurate dynamic hillshading.

---

## 4. Multi-Resolution Layer Pyramids

```mermaid
flowchart TD
    subgraph TileServer [TMS / XYZ Tile Structure]
        L0["Level 0: Global Mars MOLA Basemap (~463m)"]
        L1["Level 1-6: Mars Express HRSC Regional Mosaic (~50m)"]
        L2["Level 7-11: MRO CTX Gale Crater Mosaic (~6m)"]
        L3["Level 12-16: MRO HiRISE Stereo DTM & Mosaic (0.25 - 1m)"]
    end
    TileServer --> CesiumEngine["Cesium LOD Tile Streamer"]
```

The pipeline structures orbital imagery into standard Tile Map Service (TMS) / XYZ pyramids using Mercator or Planetocentric Equirectangular projections, enabling Cesium to stream high-resolution tiles seamlessly as the user zooms into Gale Crater.

