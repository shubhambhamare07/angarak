# Phase 1 Master Execution Prompt Specification

> **Task ID**: `P1-MASTER-01`  
> **Status**: COMPLETED  
> **Scope**: Repository Structure, Architecture, Documentation, Environment Audit, Foundation Dependencies

---

## 1. Objective
Establish a complete, professional, scientifically disciplined project foundation for an international-level NASA Space Apps Challenge 2026 submission, satisfying all Phase 1 mandates and stopping prior to Phase 2.

## 2. Permitted Files
- All root configuration files (`AGENTS.md`, `README.md`, `STATUS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `LICENSE`, `.gitignore`, `.editorconfig`, `.env.example`, `requirements-foundation.txt`, `requirements-science.txt`, `package.json`).
- All documentation files under `docs/00_PROJECT/` through `docs/09_REFERENCES/`.
- Foundation verification scripts under `scripts/`.
- Unit tests under `tests/unit/`.

## 3. Forbidden Actions
- No downloading large scientific datasets (3.6 GB Gale DEM, HiRISE collections, orbital mosaics).
- No processing rasters or calculating terrain meshes.
- No scaffolding full Cesium frontend application.
- No advancing to Phase 2 automatically.

## 4. Acceptance Criteria
- All 17 environment checks documented in `ENVIRONMENT_AUDIT.md`.
- All 20 permanent scientific rules in `AGENTS.md`.
- Automated test suite passes 100%.
- STATUS.md set to Phase 1 Complete and waiting for user approval.

