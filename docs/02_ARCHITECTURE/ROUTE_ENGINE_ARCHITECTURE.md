# Route Engine Architecture — ANGARAK (अंगारक)

> **Document ID**: `DOC-02-RTE-05`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: Algorithmic & Computational Architecture

---

## 1. Engine Objectives & Web Worker Isolation

Pathfinding on a high-resolution planetary terrain grid requires evaluating millions of graph edges. Running graph search directly on the browser's main JavaScript thread freezes the WebGL render loop, causing severe stutter and browser "unresponsive page" alerts.

ANGARAK encapsulates the complete pathfinding solver inside a dedicated **Web Worker (`src/workers/routeWorker.ts`)**.

```mermaid
flowchart LR
    subgraph MainThread [Main Browser Thread]
        UserClick["User Sets Waypoints"] --> Dispatch["PostMessage: PLAN_ROUTE"]
        RenderRoute["Update Cesium Clamped Polyline"] <-- Listen["OnMessage: ROUTE_COMPLETE"]
        UpdateProfile["Render SVG Elevation Chart"] <-- Listen
    end

    subgraph WebWorker [Dedicated Web Worker]
        Dispatch --> Recv["Receive Waypoints & Cost Weights"]
        Recv --> Grid["Access Pre-Loaded Float32Array Cost Grids"]
        Grid --> AStar["Run A* Search with Binary Min-Heap"]
        AStar --> Simplify["Path Smoothing & Metric Aggregation"]
        Simplify --> Listen
    end
```

---

## 2. Graph Representation & Data Structures

Rather than allocating millions of dynamic JavaScript objects (which cause garbage collection pauses), the route engine utilizes contiguous typed arrays:

1. **Elevation Grid ($Z$)**: `Float32Array` containing orthometric heights in meters.
2. **Slope Grid ($S$)**: `Float32Array` containing slope angles in degrees ($0^\circ\text{–}90^\circ$).
3. **Evidence Mask ($U$)**: `Uint8Array` containing categorical evidence tiers ($0, 1, 2, 3$).
4. **Visited / Closed Set**: `Uint8Array` bitmask where bit 0 indicates closed status.
5. **Distance Matrix ($g$-scores)**: `Float32Array` initialized to $+\infty$.
6. **Parent Pointers**: `Int32Array` storing 1D index of the predecessor cell for $O(1)$ backtrack reconstruction.
7. **Open Set (Priority Queue)**: An optimized **Binary Min-Heap** storing packed node indices and $f$-score floats.

---

## 3. Pathfinding Algorithm: Multi-Objective $A^*$

The $A^*$ algorithm searches for the minimum total traversal cost:
$$f(n) = g(n) + h(n)$$
Where:
- $g(n)$: Accumulated cost from the start node to current node $n$.
- $h(n)$: Admissible heuristic estimating remaining cost from $n$ to the goal.

### Heuristic Function:
ANGARAK employs Euclidean distance scaled by the minimum possible step cost:
$$h(n) = w_d \cdot \text{EuclideanDistance}(n, \text{Goal})$$
Because all other cost components (slope penalty, hazard, uncertainty) are non-negative, this heuristic is strictly admissible ($h(n) \le h^*(n)$), guaranteeing an optimal path.

---

## 4. Multi-Criteria Traversal Cost Formulation

The edge traversal cost $\mathcal{C}(u, v)$ between adjacent cells $u$ and $v$ is computed as:
$$\mathcal{C}(u, v) = w_d \cdot \Delta d(u, v) + w_s \cdot \mathcal{S}(u, v) + w_h \cdot \mathcal{H}(v) + w_u \cdot \mathcal{U}(v)$$

```mermaid
flowchart TD
    Cost["Total Cell Transition Cost C(u, v)"]
    Cost --> D["wd * Δd: Step Distance (1.0m orthogonal, 1.414m diagonal)"]
    Cost --> S["ws * S(u, v): Non-linear Slope Gradient Penalty"]
    Cost --> H["wh * H(v): Sourced Terrain Hazard / Roughness"]
    Cost --> U["wu * U(v): Evidence Mask Uncertainty Penalty"]
```

### Detailed Cost Components:
1. **Distance Metric ($\Delta d$)**:
   $$\Delta d = \sqrt{\Delta x^2 + \Delta y^2 + (z_v - z_u)^2}$$
2. **Slope Cost ($\mathcal{S}$)**:
   A non-linear exponential or threshold penalty designed to reflect human biomechanical limits:
   $$\mathcal{S}(u, v) = \begin{cases} 
   \tan^2(\theta) & \text{if } \theta \le \theta_{\text{critical}} \\
   \infty & \text{if } \theta > \theta_{\text{critical}} \quad (\text{Default } \theta_{\text{critical}} = 25^\circ)
   \end{cases}$$
3. **Evidence Uncertainty Cost ($\mathcal{U}$)**:
   $$\mathcal{U}(v) = \begin{cases}
   0 & \text{Grade 0 (HiRISE, highest certainty)} \\
   1 & \text{Grade 1 (CTX, moderate certainty)} \\
   3 & \text{Grade 2 (HRSC, regional certainty)} \\
   8 & \text{Grade 3 (MOLA / Interpolated, lowest certainty)}
   \end{cases}$$
4. **Weights ($w_d, w_s, w_h, w_u$)**: Stated modelling assumptions exposed to the user.

---

## 5. Reachability Isochrone Engine (Dijkstra Flood Fill)

To compute walk-back safety contours (15, 30, 45, 60 minutes), the worker runs a multi-source or single-source **Dijkstra Expansion** from the start waypoint:
- Traversal speed $v(u, v)$ is calculated using an adapted Tobler's Hiking Function for Martian gravity ($0.38g$):
  $$v = v_{\text{nominal}} \cdot \exp\left(-3.5 \cdot |\tan \theta + 0.05|\right)$$
  Where $v_{\text{nominal}} = 1.0\text{ m/s}$ ($3.6\text{ km/h}$) `[ASSUMED]`.
- The cumulative time $T(n) = \sum \frac{\Delta d}{v}$ is stored across the grid.
- Isochrone contour rings are extracted via marching squares (`d3-contour`) and sent to Cesium as GeoJSON polygon primitives.

