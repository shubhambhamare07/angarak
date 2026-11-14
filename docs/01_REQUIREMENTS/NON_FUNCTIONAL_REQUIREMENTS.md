# Non-Functional Requirements Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-01-NFR-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Systems Engineering Specification

---

## 1. Performance Targets (Non-Functional Requirements)

*IMPORTANT: Figures in this section represent engineering design targets, not yet experimentally measured results.*

### NFR-01: Rendering Performance
- **Target Frame Rate**: The 3D viewport shall sustain $\ge 45\text{ FPS}$ (Target $60\text{ FPS}$) during smooth panning and orbiting on modern desktop hardware (integrated Intel Iris Xe / AMD Radeon 680M or dedicated GPU).
- **GPU Memory Budget**: Cesium texture and vertex buffer allocation shall not exceed $1024\text{ MB}$ of VRAM.
- **Initial Load Time**: Initial interactive render of the Gale Crater AOI shall complete in $\le 4.0\text{ seconds}$ on standard broadband ($\ge 50\text{ Mbps}$).

### NFR-02: Computational Efficiency & Responsiveness
- **Pathfinding Latency**: The $A^*$ route planning algorithm running inside a Web Worker shall compute a $10\text{ km}$ path across a $1000 \times 1000$ elevation grid in $\le 500\text{ ms}$.
- **UI Thread Non-Blocking**: Long-running geospatial computations (reachability isochrones, profile sampling) must never block the main browser UI thread for more than $16\text{ ms}$ (maintaining $60\text{ FPS}$ UI responsiveness).

---

## 2. Scientific & Numerical Precision

### NFR-03: Geodetic & Coordinate Precision
- **Mars Ellipsoid**: All geodetic calculations must adhere to the IAU 2000 Mars triaxial ellipsoid ($a = b = 3396190\text{ m}, c = 3376200\text{ m}$).
- **Elevation Datum**: Elevations must be explicitly referenced to the Mars Orbiter Laser Altimeter (MOLA) Areoid zero-elevation surface ($0\text{ m}$ datum = $3396000\text{ m}$ radius).
- **Coordinate Precision**: Longitudes and latitudes must be represented using 64-bit floating-point numbers (`Float64Array`) to maintain sub-millimeter precision on the Martian surface ($1^\circ \approx 59.27\text{ km}$; $10^{-6\circ} \approx 5.9\text{ cm}$).

---

## 3. Usability & Accessibility

### NFR-04: User Interface & Ergonomics
- **Color Contrast**: All text and critical UI elements must achieve WCAG 2.1 AA compliance ($\ge 4.5:1$ contrast ratio) against dark space-themed backgrounds.
- **Colorblind-Safe Visualizations**: Slope hazard rasters and Evidence Mask tiers must employ colorblind-friendly ramps (e.g. Viridis, Plasma, or dedicated CVD palettes) rather than simple red-green gradients.
- **Responsive Adaptation**: The platform shall be fully operational on desktop screens ($\ge 1280 \times 720$) with responsive adaptations down to tablet resolutions ($1024 \times 768$).

---

## 4. Reliability & Error Resilience

### NFR-05: Network & Asset Resilience
- **Offline / Caching Resilience**: The application shall gracefully handle network drops or missing terrain tiles by rendering fallback parent LOD tiles without crashing.
- **Input Validation**: Waypoint coordinates input by the user outside the valid Gale Crater AOI bounding box must trigger user-friendly validation warnings before executing pathfinding.

---

## 5. Security & Static Deployment

### NFR-06: Client-Side Architecture
- **Zero Backend Attack Surface**: The client application must operate as a fully static Single-Page Application (SPA) deployable to edge CDNs (Vercel, Cloudflare Pages), communicating only with authenticated static asset storage (Cloudflare R2 or local directories).
- **Content Security Policy**: Scripts and Web Workers must adhere to strict Content Security Policy (CSP) guidelines without evaluating dynamic untrusted strings (`eval`).

