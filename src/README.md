# Frontend Application Source — ANGARAK (अंगारक)

> **Phase Authorization**: Frontend application code will be scaffolded and implemented during **Phase 3** and **Phase 4** upon explicit user authorization.

```text
src/
├── README.md              # Frontend architecture overview (this file)
├── app/                   # App layout shell, root providers, navigation bar
├── components/            # Reusable UI primitives (Buttons, Badges, Modals, Sliders)
├── features/              # Modular domain feature implementations
│   ├── globe/             # CesiumJS 3D Mars viewport & camera controllers
│   ├── terrain/           # Quantized-mesh streaming & elevation sampling
│   ├── layers/            # Layer management, Evidence Mask toggles, opacities
│   ├── inspector/         # Terrain Inspector panel & coordinate readout
│   ├── planner/           # Waypoint placement, cost presets, route actions
│   ├── ground-truth/      # Curiosity rover traverse viewer & Sol scrubber
│   ├── science-targets/   # PDS science targets directory & detail cards
│   └── mission-mode/      # High-contrast astronaut HUD interface
├── cesium/                # IAU 2000 Mars ellipsoid setup & primitive managers
├── workers/               # Background Web Worker (A* pathfinding solver)
├── store/                 # Zustand global application state slices
├── services/              # Static asset loaders and manifest fetchers
├── hooks/                 # Custom React lifecycle and state bridge hooks
├── types/                 # TypeScript interfaces (data, routes, evidence)
├── utils/                 # Geodetic math, formatting, coordinate conversions
├── styles/                # Tailwind CSS stylesheets & custom animations
└── config/                # AOI constants, camera presets, default weights
```

