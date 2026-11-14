# 3D Model Technical Requirements — ANGARAK (अंगारक)

> **Document ID**: `DOC-06-MDL-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: 3D Asset & Graphics Optimization Specification

---

## 1. Technical Standards for 3D Assets

To guarantee smooth rendering at $\ge 45\text{ FPS}$ in CesiumJS without excessive memory overhead:

| Metric | Astronaut Model Target | Curiosity Rover Model Target | Mars Landmark Markers |
| :--- | :--- | :--- | :--- |
| **Target Format** | glTF 2.0 Binary (`.glb`) | glTF 2.0 Binary (`.glb`) | glTF 2.0 Binary (`.glb`) |
| **Max Triangles (Polycount)**| $\le 35,000$ tris | $\le 50,000$ tris | $\le 5,000$ tris |
| **Texture Resolution** | $2048 \times 2048$ max (PBR) | $2048 \times 2048$ max (PBR) | $512 \times 512$ max |
| **Texture Format** | KTX2 / Basis Universal (or PNG) | KTX2 / Basis Universal (or PNG) | PNG |
| **Max File Size** | $\le 4.0\text{ MB}$ | $\le 6.0\text{ MB}$ | $\le 500\text{ KB}$ |
| **Coordinate Alignment** | $+Y$ up, origin at feet contact | $+Y$ up, origin at ground center | $+Y$ up, origin at base tip |

---

## 2. Optimization & Conversion Workflow

```mermaid
flowchart LR
    RawOBJ["Raw NASA OBJ / STL File"] --> Blender["Blender 4.x / Decimation"]
    Blender --> Scale["Normalize Scale to Real-World Meters"]
    Scale --> Draco["glTF-Pipeline / Draco Mesh Compression"]
    Draco --> GLB["Optimized .glb (Assets/rover/, Assets/astronaut/)"]
```

All 3D assets will undergo decimation, scale standardization ($1\text{ unit} = 1.0\text{ meter}$), and Draco/KTX2 compression during Phase 3 before inclusion in web distributions.

