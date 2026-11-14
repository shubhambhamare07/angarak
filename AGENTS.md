# AGENTS.md — Permanent Operational & Scientific Directives

> **CRITICAL DIRECTIVE**: Every autonomous agent, LLM assistant, or developer operating in the ANGARAK repository MUST read and adhere to this document before reading any other file or executing any command.

---

## 1. Project Identity & Mission

**ANGARAK (अंगारक)** is an evidence-graded Martian exploration intelligence platform developed for the **NASA Space Apps Challenge 2026** under the challenge track: **"Interplanetary Survival Guide: Martian Map"**.

- **Tagline**: *Every step on Mars. Mapped. Measured. Mission-ready.*
- **Core Innovation**: A **Terrain Evidence Mask** indicating the provenance and spatial resolution of elevation evidence (HiRISE, CTX, HRSC, MOLA), directly influencing pathfinding uncertainty.
- **Ground-Truth Benchmark**: **Curiosity Ground-Truth Replay** comparing orbital terrain slope and evidence grades against the authentic historical traverse of NASA's Curiosity rover (MSL) across lower Mount Sharp (Aeolis Mons) in Gale Crater.

---

## 2. Permanent Scientific & Engineering Rules (The 20 Laws)

Every agent MUST strictly enforce these twenty permanent rules without exception:

1. **Real data only for scientific claims**: Every scientific claim, terrain metric, or observation must trace directly to authentic planetary datasets.
2. **Never invent NASA URLs, product IDs, or metadata**: If a product ID, PDS URL, or coordinates are not verified from official NASA/USGS/PDS portals, label them `NOT CHECKED` or `PENDING VERIFICATION`. Never hallucinate data pointers.
3. **Never mark a dataset VERIFIED without proof**: Verification requires documented HTTP 200/metadata verification or physical inspection of the file header.
4. **Never confuse raster grid spacing with actual spatial resolution**: A 1 m/px resampled grid from HRSC does not possess 1-meter spatial resolution. Provenance must explicitly state native instrument resolution.
5. **Never infer minerals from enhanced-colour imagery alone**: False-colour HiRISE/CTX bands highlight morphological distinctions, not mineralogical compositions. Mineralogy requires spectral verification (e.g. CRISM).
6. **Never fabricate boulders, obstacles, or terrain hazards**: Hazards must be derived from verified high-resolution slope thresholds, roughness rasters, or rover hazard logs.
7. **Never invent astronaut physiological budgets**: Do not synthesize fictional metabolic rates, oxygen consumption, or radiation limits. Use documented NASA Human Integration Design Handbook (HIDH) references and clearly label parameters as `ASSUMED`.
8. **Never describe generated routes as "astronaut-safe"**: Pathfinding algorithms produce mathematical least-cost traverses across idealized rasters. They do NOT guarantee physical human safety.
9. **Never claim NASA or ISRO endorsement**: ANGARAK is an independent hackathon entry. Never use phrases like "NASA-certified", "NASA-approved", or "ISRO-endorsed".
10. **Never use unauthorized NASA or ISRO insignia**: Do not embed official agency logos or meatball/worm insignias in UI or promotional materials without explicit statutory licensing.
11. **Never silently substitute synthetic data for scientific data**: If real orbital data is missing for a test or demonstration, visibly tag the asset: `SYNTHETIC / DEMONSTRATION ONLY`.
12. **Visible synthetic labeling**: Any fallback geometry, mock elevation, or synthetic raster must carry unambiguous UI and code badges.
13. **Every layer must carry a traceable provenance record**: Every visual layer in Cesium must expose its sensor, instrument, release version, and PDS archive link in the Layer Inspector.
14. **Exported plans must retain source references**: All exported mission plans, JSON routes, and elevation profiles must embed full bibliographic and dataset provenance.
15. **Every major metric must display an Epistemic Badge**: Use `MEASURED`, `DERIVED`, `ASSUMED`, or `SIMULATED` on every numeric figure, table, and map overlay.
16. **Every technical control must function**: No placebo buttons, non-functional toggles, or fake mission-control readouts. If a feature is in development, disable it or hide it.
17. **No chatbot feature**: ANGARAK is a spatial intelligence and terrain analysis workstation, not a generative conversational chatbot. Do not introduce conversational chat assistants into the UI.
18. **No unsupported scientific claims**: Every assertion regarding ancient Martian habitability, groundwater, or boxwork morphology must cite published scientific peer-reviewed literature or official mission science teams.
19. **No unlicensed 3D models, textures, or fonts**: Use only verified public domain (NASA 3D Resources, Smithsonian 3D, CC0) or permissively licensed (CC-BY with explicit attribution) assets.
20. **All assumptions and limitations must be user-visible**: Route costs, slope penalties, and walk-back speed constraints must be exposed in the UI configuration drawer.

---

## 3. Epistemic Badge Classification System

All metrics, layers, and mission planning parameters across documentation and code must be strictly categorized into one of four epistemic tiers:

| Badge | Definition | Examples in ANGARAK |
| :--- | :--- | :--- |
| **`[MEASURED]`** | Directly observed physical phenomena captured by an authentic mission instrument without predictive modelling. | HiRISE camera pixels, Curiosity REMS ambient temperature, RAD dosimeter counts, raw MOLA laser bounce timings. |
| **`[DERIVED]`** | Computed deterministically from `MEASURED` data using documented mathematical, geometric, or photogrammetric algorithms. | Digital Elevation Models (DEMs), slope gradients (degrees), shaded relief, raster aspect, terrain roughness. |
| **`[ASSUMED]`** | User-selected parameters, ergonomic constants, or operational constraints chosen based on literature or mission scenarios. | Astronaut walking speed (e.g. 1.0 m/s), maximum climbable slope threshold (e.g. 15°), cost weighting factors ($w_d, w_s, w_h, w_u$). |
| **`[SIMULATED]`** | Outputs generated by optimization algorithms, numerical models, or pathfinding solvers across derived terrain. | $A^*$ least-cost traverse paths, travel-time isochrones, reachability polygons, walk-back energy consumption curves. |

---

## 4. Phase-Gated Lifecycle Protocol

The project is governed by five strictly separated phases:

1. **PHASE 1: Project Foundation & Architecture** *(Current - Initial Setup)*
2. **PHASE 2: Scientific Data Acquisition & Processing** *(Requires explicit approval)*
3. **PHASE 3: 3D Mars Platform & Planetary Visualization** *(Requires explicit approval)*
4. **PHASE 4: Mission Intelligence & Route Planning Engine** *(Requires explicit approval)*
5. **PHASE 5: Validation, Audit & Submission Package** *(Requires explicit approval)*

### Operational Rules for Autonomous Agents:
- **Never advance phases automatically**: Always stop at the conclusion of an authorized phase, update [STATUS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/STATUS.md), and await explicit human instructions.
- **Consult `STATUS.md` first**: Check the active task, completed milestones, and blockers before writing code.
- **No silent overwrites**: Do not replace established architecture documents, manifests, or verified scripts without clear justification.
- **Maintain subsystem separation**: Keep scientific Python pipelines (`pipeline/`), frontend UI components (`src/`), and test suites (`tests/`) completely decoupled.
- **Windows compatibility**: Always run Python tools via `python -m <tool>` (e.g. `python -m pytest`) to respect Windows AppControl security policies.

---

## 5. Verification & Testing Requirements

Every agent completing a unit of work must:
1. Run local automated tests (unit, integration, or validation scripts).
2. Record exact execution commands and raw terminal output.
3. Update [STATUS.md](file:///c:/Users/Shubham/OneDrive/Desktop/angarak/STATUS.md) with completed tasks, verification evidence, and pending decisions.
4. Report any blocking issues or external data dependencies immediately to the user.

