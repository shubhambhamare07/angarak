# Automated Test Suites — ANGARAK (अंगारक)

```text
tests/
├── README.md              # Test framework overview (this file)
├── unit/                  # Python & TypeScript isolated unit tests
├── integration/           # Web Worker message handling & manifest schemas
├── e2e/                   # Playwright end-to-end browser tests
├── scientific/            # Numerical verification (Horn slope math, A* optimality)
└── fixtures/              # Deterministic test rasters & sample waypoint files
```

### Running Tests:
```powershell
# Run Python environment and foundation unit tests
.\.venv\Scripts\python.exe -m pytest tests/unit/test_environment.py
```

