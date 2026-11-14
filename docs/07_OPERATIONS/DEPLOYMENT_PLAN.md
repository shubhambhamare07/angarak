# Deployment & Infrastructure Plan — ANGARAK (अंगारक)

> **Document ID**: `DOC-07-DEP-03`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: DevOps & Cloud Infrastructure

---

## 1. Hosting Architecture Overview

ANGARAK is designed as a **100% Static Single-Page Application (SPA)** with edge-cached planetary assets:

```mermaid
flowchart LR
    User["Global Browser Client"] --> CDN["Cloudflare Pages / Vercel Edge Network"]
    CDN --> HTML["SPA Bundle (HTML/JS/CSS)"]
    
    User --> R2["Cloudflare R2 Object Storage<br/>(Terrain Meshes, Tile Pyramids, Binary Grids)"]
```

---

## 2. Infrastructure Components

1. **Frontend Hosting (Cloudflare Pages / Vercel)**:
   - Houses the compiled Vite production bundle (`dist/`).
   - Global low-latency CDN caching, SSL termination, and HTTP/3 support.
2. **Static Asset & Tile Storage (Cloudflare R2 / S3 Compatible)**:
   - Houses the quantized-mesh terrain pyramids, TMS imagery tiles, and pre-computed binary elevation grids.
   - Zero egress fees via Cloudflare R2, ensuring unlimited public hackathon judges can load Gale Crater terrain without cost spikes.
3. **Continuous Integration (GitHub Actions)**:
   - Executes automated linting, unit tests, and scientific regression tests on pull requests.

