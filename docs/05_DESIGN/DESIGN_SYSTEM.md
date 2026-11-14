# Mission-Control Design System — ANGARAK (अंगारक)

> **Document ID**: `DOC-05-DSN-01`  
> **Status**: APPROVED (Phase 1 Baseline)  
> **Classification**: UI/UX & Design System Specification

---

## 1. Aesthetic Direction & Mission Philosophy

ANGARAK's visual language is inspired by real-world deep space mission control rooms (JPL Space Flight Operations Facility, ESA ESOC). It rejects flamboyant, distracting sci-fi clichés (excessive neon glows, holographic grids, simulated lens flares) in favor of **clarity, high functional contrast, scientific precision, and cognitive ergonomics**.

### Core Visual Principles:
1. **Deep Space Dark Theme**: Reduces eye fatigue during extended planning sessions and lets Martian orbital imagery take visual center stage.
2. **Strict Typography Hierarchy**: Clean, monospaced numbers for spatial coordinates and telemetry; crisp sans-serif typefaces for labels and tooltips.
3. **Information-Dense, Uncluttered Layout**: Collapsible side drawers, floating translucent command bars, and non-intrusive HUD overlays.
4. **Epistemic Color Coding**: Distinct, consistent badge colors for evidence tiers and data classifications.

---

## 2. Color Palette & Theming Tokens

```mermaid
flowchart LR
    DeepSpace["Deep Space Background<br/>#080B10 / #0E131F"]
    MarsOchre["Martian Accent Ochre<br/>#D9532F / #E06D53"]
    EvidenceGreen["Grade 0 HiRISE<br/>#10B981"]
    EvidenceCyan["Grade 1 CTX<br/>#06B6D4"]
    EvidenceAmber["Grade 2 HRSC<br/>#F59E0B"]
    EvidenceSlate["Grade 3 MOLA<br/>#64748B"]
```

### Palette Tokens:
- **Surface Deep**: `#080B10` (Primary application background)
- **Surface Elevation 1**: `#0E1420` (Sidebar panels, drawers, cards)
- **Surface Elevation 2**: `#161F32` (Interactive cards, input backgrounds)
- **Border Subtle**: `#222E46`
- **Text Primary**: `#F8FAFC` (High-contrast pure white/slate)
- **Text Secondary**: `#94A3B8` (Subtitles, units, metadata labels)
- **Martian Ochre Accent**: `#D9532F` (Primary action button, selected waypoints)
- **Hazard Warning**: `#EF4444` (Slope $>15^\circ$, impassable scarps)

### Epistemic Badge Palettes:
- **`[MEASURED]`**: Cyan `#06B6D4` / Bg: `rgba(6, 182, 212, 0.15)`
- **`[DERIVED]`**: Emerald `#10B981` / Bg: `rgba(16, 185, 129, 0.15)`
- **`[ASSUMED]`**: Amber `#F59E0B` / Bg: `rgba(245, 158, 11, 0.15)`
- **`[SIMULATED]`**: Violet `#8B5CF6` / Bg: `rgba(139, 92, 246, 0.15)`

---

## 3. Typography Hierarchy

- **Primary UI Font**: Inter / Roboto (Clean, open-source sans-serif, high legibility at 11–13px).
- **Telemetry & Numerical Font**: JetBrains Mono / Space Mono (Monospaced alignment for coordinates, elevations, angles, and timers).

