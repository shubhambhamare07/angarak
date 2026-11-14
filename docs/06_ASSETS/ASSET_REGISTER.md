# Asset Register — ANGARAK (अंगारक)

> **Document ID**: `DOC-06-AST-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Asset Management & Provenance Register

---

## 1. Asset Licensing Policy

In strict accordance with [AGENTS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/AGENTS.md) Rule 19, ANGARAK permits only:
- Public domain assets from official space agencies (NASA 3D Resources, Smithsonian 3D).
- Permissively licensed creative works (Creative Commons Zero / CC0 or Creative Commons Attribution / CC-BY with verified attribution).
- Open-source SIL Open Font Licensed typography.

Every asset found in the local workspace has been physically audited and cataloged below.

---

## 2. Workspace File Audit & Licensing Status

```mermaid
flowchart TD
    Audit["Physical Assets Discovered in Workspace"]
    Audit --> F1["SF Pro Display Fonts (assets/fonts/)<br/>STATUS: PROPRIETARY (Apple)<br/>DECISION: REJECTED FOR WEB DEPLOYMENT"]
    Audit --> F2["Perseverance Rover GLB (assets/rover/25042_Perseverance.glb)<br/>STATUS: NASA 3D PUBLIC DOMAIN<br/>DECISION: REFERENCE ONLY (Target is Curiosity)"]
    Audit --> F3["Astronaut GLB (assets/astronaut/astronaut_by_jungle_jim.glb)<br/>STATUS: PENDING LICENSE VERIFICATION<br/>DECISION: QUARANTINED UNTIL CC-BY/CC0 PROVEN"]
    Audit --> F4["Mars Globe GLB (assets/mars/24881_Mars_1_6792.glb)<br/>STATUS: NASA 3D PUBLIC DOMAIN<br/>DECISION: APPROVED FOR GLOBAL OVERVIEW"]
```

---

## 3. Detailed Asset Status Ledger

### AST-01: `assets/rover/25042_Perseverance.glb` ($11.68\text{ MB}$)
- **Source**: NASA 3D Resources (Model ID `25042`)
- **Subject**: Mars 2020 *Perseverance* Rover
- **Licensing**: Public Domain (NASA 3D Resources Guidelines)
- **Compliance Status**: `LICENSED BUT INCORRECT MISSION ROVER`
- **Architectural Directive**: Retain in repository as reference geometry. For Phase 3 Gale Crater mission operations, acquire the authentic **NASA Curiosity (MSL) 3D Model** (`mars-rover-curiosity`).

---

### AST-02: `assets/astronaut/astronaut_by_jungle_jim.glb` ($1.80\text{ MB}$)
- **Source**: External 3D Artist ("Jungle Jim" / Sketchfab candidate)
- **Subject**: Suited Astronaut
- **Licensing**: `UNVERIFIED / PENDING LICENSE AUDIT`
- **Compliance Status**: `QUARANTINED (DO NOT BUNDLE)`
- **Architectural Directive**: Do not deploy in public builds until explicit CC0 or CC-BY license text is verified. Recommended replacement: Official NASA Mark III Planetary Spacesuit (`mkiii-suit`) or NASA EMU from NASA 3D Resources.

---

### AST-03: `assets/mars/24881_Mars_1_6792.glb` ($4.03\text{ MB}$)
- **Source**: NASA 3D Resources (Model ID `24881`)
- **Subject**: Mars Global Spherical Mesh (1:6,792,000 scale)
- **Licensing**: Public Domain (NASA SVS / NASA 3D)
- **Compliance Status**: `VERIFIED & APPROVED`
- **Architectural Directive**: Approved for outer space planetary orbit visualization prior to loading Cesium's high-resolution Gale Crater terrain mesh.

---

### AST-04: `assets/fonts/SFPRODISPLAY*.OTF` (9 Font Files)
- **Source**: Apple Inc. San Francisco Pro Display
- **Licensing**: **Proprietary Apple License** (Restricted to Apple OS software development).
- **Compliance Status**: `VIOLATION RISK — STRICTLY PROHIBITED FOR WEB DISTRIBUTION`
- **Architectural Directive**:
  1. DO NOT reference or serve `SFPRODISPLAY` in the web application.
  2. Implement web-compliant open-source typography: **Inter** (OFL) for UI and **JetBrains Mono** (OFL) for telemetry readouts.
  3. Mark font files for removal or quarantine in `.gitignore`.

---

## 4. Approved Web Typography (Phase 3 Standard)

| Font Family | Designer / Origin | License | Target Usage | Web Format |
| :--- | :--- | :--- | :--- | :--- |
| **Inter** | Rasmus Andersson | SIL Open Font License 1.1 | Application UI, buttons, toolbars | WOFF2 |
| **JetBrains Mono** | JetBrains | SIL Open Font License 1.1 | Numerical coordinates, telemetry, elevation charts | WOFF2 |
