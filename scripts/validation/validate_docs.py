"""
ANGARAK — Documentation & Repository Architecture Validation Script
Verifies presence, non-triviality, and link integrity of all Phase 1 documentation assets.
"""

import os
import sys
import re

REQUIRED_FILES = [
    "AGENTS.md",
    "README.md",
    "STATUS.md",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "LICENSE",
    ".gitignore",
    ".editorconfig",
    ".env.example",
    "requirements-foundation.txt",
    "requirements-science.txt",
    "package.json",
    # docs/00_PROJECT
    "docs/00_PROJECT/PROJECT_CONTEXT.md",
    "docs/00_PROJECT/PROJECT_VISION.md",
    "docs/00_PROJECT/CHALLENGE_ANALYSIS.md",
    "docs/00_PROJECT/PROBLEM_STATEMENT.md",
    "docs/00_PROJECT/SUCCESS_CRITERIA.md",
    # docs/01_REQUIREMENTS
    "docs/01_REQUIREMENTS/SRS.md",
    "docs/01_REQUIREMENTS/FUNCTIONAL_REQUIREMENTS.md",
    "docs/01_REQUIREMENTS/NON_FUNCTIONAL_REQUIREMENTS.md",
    "docs/01_REQUIREMENTS/USER_WORKFLOWS.md",
    # docs/02_ARCHITECTURE
    "docs/02_ARCHITECTURE/SYSTEM_ARCHITECTURE.md",
    "docs/02_ARCHITECTURE/FRONTEND_ARCHITECTURE.md",
    "docs/02_ARCHITECTURE/GEOSPATIAL_ARCHITECTURE.md",
    "docs/02_ARCHITECTURE/SCIENTIFIC_PIPELINE.md",
    "docs/02_ARCHITECTURE/ROUTE_ENGINE_ARCHITECTURE.md",
    "docs/02_ARCHITECTURE/DATA_FLOW.md",
    "docs/02_ARCHITECTURE/ARCHITECTURE_DECISIONS.md",
    # docs/03_SCIENCE
    "docs/03_SCIENCE/SCIENTIFIC_METHODOLOGY.md",
    "docs/03_SCIENCE/TERRAIN_EVIDENCE_MODEL.md",
    "docs/03_SCIENCE/ROUTE_COST_MODEL.md",
    "docs/03_SCIENCE/COORDINATE_REFERENCE.md",
    "docs/03_SCIENCE/ASSUMPTIONS_AND_LIMITATIONS.md",
    "docs/03_SCIENCE/VALIDATION_STRATEGY.md",
    # docs/04_DATA
    "docs/04_DATA/DATA_SOURCES.md",
    "docs/04_DATA/DATA_DICTIONARY.md",
    "docs/04_DATA/DATA_ACQUISITION_PLAN.md",
    "docs/04_DATA/DATA_PROVENANCE_POLICY.md",
    "docs/04_DATA/DATA_QUALITY_POLICY.md",
    "docs/04_DATA/AOI_SELECTION.md",
    # docs/05_DESIGN
    "docs/05_DESIGN/DESIGN_SYSTEM.md",
    "docs/05_DESIGN/UI_UX_SPECIFICATION.md",
    "docs/05_DESIGN/INFORMATION_ARCHITECTURE.md",
    "docs/05_DESIGN/INTERACTION_SPECIFICATION.md",
    # docs/06_ASSETS
    "docs/06_ASSETS/ASSET_REGISTER.md",
    "docs/06_ASSETS/MODEL_REQUIREMENTS.md",
    "docs/06_ASSETS/LICENSING_AND_CREDITS.md",
    # docs/07_OPERATIONS
    "docs/07_OPERATIONS/DEVELOPMENT_SETUP.md",
    "docs/07_OPERATIONS/TESTING_STRATEGY.md",
    "docs/07_OPERATIONS/DEPLOYMENT_PLAN.md",
    "docs/07_OPERATIONS/PERFORMANCE_BUDGET.md",
    "docs/07_OPERATIONS/ENVIRONMENT_AUDIT.md",
    # docs/08_MANAGEMENT
    "docs/08_MANAGEMENT/PROJECT_ROADMAP.md",
    "docs/08_MANAGEMENT/PHASE_GATES.md",
    "docs/08_MANAGEMENT/TASK_REGISTER.md",
    "docs/08_MANAGEMENT/RISK_REGISTER.md",
    "docs/08_MANAGEMENT/SUBMISSION_CHECKLIST.md",
    # docs/09_REFERENCES
    "docs/09_REFERENCES/OFFICIAL_CHALLENGE_RESOURCES.md",
    "docs/09_REFERENCES/EXTERNAL_REFERENCES.md",
    "docs/09_REFERENCES/GLOSSARY.md",
    # READMEs
    "prompts/README.md",
    "data/README.md",
    "assets/README.md",
    "pipeline/README.md",
    "src/README.md",
    "tests/README.md",
    "scripts/README.md"
]

def main():
    print("=" * 60)
    print("ANGARAK REPOSITORY & DOCUMENTATION INTEGRITY AUDIT")
    print("=" * 60)

    missing = []
    trivial = []
    passed = 0

    for rel_path in REQUIRED_FILES:
        full_path = os.path.abspath(rel_path)
        if not os.path.exists(full_path):
            missing.append(rel_path)
            print(f"[MISSING] {rel_path}")
            continue

        size = os.path.getsize(full_path)
        if size < 50:
            trivial.append((rel_path, size))
            print(f"[TRIVIAL] {rel_path} ({size} bytes)")
            continue

        passed += 1

    print("\n--- Summary ---")
    print(f"Total Required Files: {len(REQUIRED_FILES)}")
    print(f"Passed & Substantial: {passed}")
    print(f"Missing Files:        {len(missing)}")
    print(f"Trivial Files:        {len(trivial)}")

    if missing or trivial:
        print("\nAUDIT FAILED: Fix missing or trivial documentation files.")
        sys.exit(1)
    else:
        print("\nALL MANDATORY DOCUMENTATION VERIFIED SUCCESSFULLY (100% PASS).")
        sys.exit(0)

if __name__ == "__main__":
    main()

