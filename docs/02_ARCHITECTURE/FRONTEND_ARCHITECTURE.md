# Frontend Architecture Specification — ANGARAK (अंगारक)

> **Document ID**: `DOC-02-FE-02`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Frontend Engineering Specification

---

## 1. Technology Choices & Rationale

- **Framework**: React 18+ (Functional components, hooks, concurrent rendering).
- **Language**: TypeScript 5+ (Strict mode: `noImplicitAny: true`, `strictNullChecks: true`).
- **Build Tool**: Vite (Instant HMR, Rollup production bundling, native ESM).
- **Styling**: Tailwind CSS (Utility-first, zero runtime overhead) with subtle dark mission-control theme.
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) (Minimal boilerplate, external selector subscriptions outside React lifecycle, zero context re-rendering penalties).
- **Visualizations**: Native SVG and lightweight Canvas charting for elevation and slope profiles.

---

## 2. Directory Organization (`src/`)

```text
src/
├── app/                  # Application root, layout shells, global providers
├── components/           # Reusable atomic UI elements (Buttons, Sliders, Badges)
├── features/             # Domain-specific feature modules
│   ├── globe/            # Cesium viewport container & lifecycle hooks
│   ├── terrain/          # Terrain provider setup & elevation sampling
│   ├── layers/           # Layer toggles, opacity sliders, blend modes
│   ├── inspector/        # Coordinate, elevation & evidence inspector card
│   ├── planner/          # Route setup, waypoint markers, cost controls
│   ├── ground-truth/     # Curiosity rover traverse viewer & Sol scrubber
│   ├── science-targets/  # Geological target markers & detail cards
│   └── mission-mode/     # Fullscreen astronaut HUD interface
├── cesium/               # Mars ellipsoid setup, primitive managers, camera controllers
├── workers/              # Pathfinding and isochrone Web Workers (A* engine)
├── store/                # Zustand state slices (routeStore, layerStore, uiStore)
├── services/             # Static data loaders & manifest fetchers
├── hooks/                # Custom React hooks (useCesium, useRoutePlanner, useInspector)
├── types/                # TypeScript interface definitions (data, routes, evidence)
├── utils/                # Coordinate conversions, math routines, formatting
├── styles/               # Global CSS, Tailwind base & custom animations
└── config/               # App constants, AOI boundaries, preset weights
```

---

## 3. Cesium Viewport Lifecycle & React Integration

Cesium operates via an imperative rendering loop on a `<canvas>` element. Direct declarative React rendering of thousands of Cesium primitives leads to severe frame drops. ANGARAK maintains a strict **Bridge Pattern**:

```mermaid
flowchart LR
    subgraph ReactWorld [React Component Tree]
        AppUI["AppUI / Toolbars"] --> Zustand["Zustand State Store"]
        Zustand --> BridgeHook["useCesiumSync() Hook"]
    end

    subgraph CesiumWorld [Cesium Rendering Context]
        BridgeHook --> Controller["Cesium Scene Controller"]
        Controller --> MarsViewer["Cesium.Viewer (Mars Ellipsoid)"]
        MarsViewer --> Primitives["Polylines / Tilesets / Billboards"]
    end
```

### Lifecycle Rules:
1. `Cesium.Viewer` is instantiated exactly once inside a container ref upon application mount.
2. React components never call `viewer.entities.add()` directly; they dispatch actions to the Zustand store.
3. Dedicated synchronization hooks (`useRoutePolylineSync`, `useCuriosityTraverseSync`) listen to store state diffs and update Cesium primitive collections imperatively.
4. On unmount, the Cesium viewer is cleanly destroyed and WebGL contexts released.

---

## 4. State Management Architecture (Zustand Slices)

```mermaid
flowchart TD
    Store["ANGARAK Global Store"]
    Store --> S1["routeSlice: Start/End waypoints, active route, cost weights, status"]
    Store --> S2["layerSlice: Active layers (HiRISE, CTX, Evidence, Slope), opacities"]
    Store --> S3["groundTruthSlice: Current Sol, rover track visibility, benchmark state"]
    Store --> S4["inspectorSlice: Selected coordinate, elevation, slope, evidence tier"]
    Store --> S5["uiSlice: Active panel (Planner / Science / Replay), HUD mode toggle"]
```

By decoupling state slices, UI interactions in the planning toolbar do not trigger re-renders in the Cesium canvas wrapper or the inspector panel.

