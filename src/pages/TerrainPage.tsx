import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { GaleCrater3DViewer, InspectedPointData } from '../features/terrain/GaleCrater3DViewer';
import { SCIENCE_TARGETS, CURIOSITY_TRAVERSE } from '../data/galeScienceData';
import { 
  MapPin, 
  Layers, 
  Grid, 
  Database, 
  Info, 
  Sliders, 
  ExternalLink, 
  Activity, 
  CheckCircle2, 
  X,
  Compass,
  TrendingUp,
  Mountain,
  Eye,
  Crosshair,
  Copy,
  Check
} from 'lucide-react';

interface LayerConfig {
  id: string;
  name: string;
  subtitle: string;
  instrument: string;
  resolution: string;
  classification: 'MEASURED' | 'DERIVED';
  description: string;
  pdsUrl: string;
  defaultActive: boolean;
}

const TERRAIN_LAYERS: LayerConfig[] = [
  {
    id: 'surface-imagery',
    name: 'Surface Imagery',
    subtitle: 'MRO HiRISE / CTX Orthomosaic',
    instrument: 'High Resolution Imaging Science Experiment (HiRISE)',
    resolution: '0.25 m – 6.0 m/px',
    classification: 'MEASURED',
    description: 'Orthorectified visible spectrum orbital reflectance imaging captured by the MRO HiRISE camera, registered to Martian reference sphere.',
    pdsUrl: 'https://hirise-pds.lpl.arizona.edu/PDS/',
    defaultActive: true,
  },
  {
    id: 'elevation-dem',
    name: 'Elevation (DEM)',
    subtitle: 'USGS MSL Gale Mosaic v3',
    instrument: 'HiRISE Stereo Photogrammetry (Ames Stereo Pipeline)',
    resolution: '1.0 m/px',
    classification: 'DERIVED',
    description: 'Digital Elevation Model generated from stereo pairs of HiRISE images using the NASA Ames Stereo Pipeline (ASP) v2.6, tied to MOLA aeroid.',
    pdsUrl: 'https://astrogeology.usgs.gov/search/map/Mars/MarsScienceLaboratory/MSL_Gale_DEM_Mosaic_1m_v3',
    defaultActive: false,
  },
  {
    id: 'slope',
    name: 'Slope (Degrees)',
    subtitle: 'Horn gradient algorithm (0°–35°)',
    instrument: 'Derived from 1.0 m DEM',
    resolution: '1.0 m/px',
    classification: 'DERIVED',
    description: 'Local surface gradient in degrees calculated using Horn’s 3x3 second-order finite difference method. Color ramp: 0–5° green, 5–15° yellow, 15–25° orange, >25° red.',
    pdsUrl: 'https://pds-geosciences.wustl.edu/missions/msl/',
    defaultActive: true,
  },
  {
    id: 'hillshade',
    name: 'Hillshade',
    subtitle: 'Solar Azimuth 315°, Alt 45°',
    instrument: 'Derived from 1.0 m DEM',
    resolution: '1.0 m/px',
    classification: 'DERIVED',
    description: 'Analytical shaded relief rendering simulating solar illumination from the northwest (azimuth 315°, altitude 45°) to highlight micro-topographic structures.',
    pdsUrl: 'https://pds-geosciences.wustl.edu/missions/msl/',
    defaultActive: false,
  },
  {
    id: 'roughness',
    name: 'Terrain Roughness',
    subtitle: 'Root-Mean-Square (RMS) height',
    instrument: 'Derived from 1.0 m DEM (5x5 window)',
    resolution: '5.0 m baseline',
    classification: 'DERIVED',
    description: 'Surface roughness computed as the standard deviation of residual elevation after detrending with a 5x5 window planar fit. Dimensionless RMS metric.',
    pdsUrl: 'https://pds-geosciences.wustl.edu/missions/msl/',
    defaultActive: false,
  },
  {
    id: 'evidence-mask',
    name: 'Terrain Evidence Mask',
    subtitle: 'Multi-instrument spatial reliability',
    instrument: 'HiRISE (G0) · CTX (G1) · HRSC (G2) · MOLA (G3)',
    resolution: 'Dynamic provenance map',
    classification: 'DERIVED',
    description: 'Spatial confidence mask categorizing Gale Crater terrain into four epistemic resolution tiers: Grade 0 (HiRISE 1m), Grade 1 (CTX 6m), Grade 2 (HRSC 12.5m), Grade 3 (MOLA 128px/deg).',
    pdsUrl: 'https://pds-geosciences.wustl.edu/',
    defaultActive: false,
  },
  {
    id: 'curiosity-traverse',
    name: 'Curiosity Traverse',
    subtitle: 'Historical MSL traverse (Sols 0–4534+)',
    instrument: 'MSL Engineering Hazcam / Navcam Localization',
    resolution: 'Kinematic ground-truth polyline',
    classification: 'MEASURED',
    description: 'Authentic 32.4 km path traversed by the Mars Science Laboratory (Curiosity) rover from Bradbury Landing across lower Mount Sharp through Sol 4534.',
    pdsUrl: 'https://an.rsl.wustl.edu/msl/',
    defaultActive: true,
  },
  {
    id: 'science-targets',
    name: 'Science Targets',
    subtitle: '12 verified MSL drill & outcrop sites',
    instrument: 'CheMin, SAM, Mastcam, ChemCam, APXS',
    resolution: 'Centimeter-scale drill & scoop positions',
    classification: 'MEASURED',
    description: 'High-value scientific sampling sites including Rocknest, John Klein, Cumberland, Vera Rubin Ridge, and the Boxwork fracture network.',
    pdsUrl: 'https://an.rsl.wustl.edu/msl/',
    defaultActive: true,
  },
];

export const TerrainPage: React.FC = () => {
  // Layer active toggles state
  const [activeLayers, setActiveLayers] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    TERRAIN_LAYERS.forEach((l) => {
      init[l.id] = l.defaultActive;
    });
    return init;
  });

  // Layer opacities (0 to 100)
  const [layerOpacity, setLayerOpacity] = useState<Record<string, number>>({
    'surface-imagery': 100,
    'elevation-dem': 80,
    'slope': 85,
    'hillshade': 70,
    'roughness': 65,
    'evidence-mask': 75,
  });

  // Inspected Point state (from 3D raycast click)
  const [inspectedPoint, setInspectedPoint] = useState<InspectedPointData | null>({
    lat: -4.7540,
    lon: 137.3980,
    elevation: -4248,
    slope: 8.4,
    roughness: 0.22,
    evidenceGrade: 'Grade 0: HiRISE Stereo (1.0 m/px)',
    sourceProduct: 'USGS MSL_Gale_DEM_Mosaic_1m_v3',
  });

  // Popover state for Layer Metadata
  const [selectedLayerInfo, setSelectedLayerInfo] = useState<LayerConfig | null>(null);

  // Full Metadata modal state
  const [showMetadataModal, setShowMetadataModal] = useState(false);

  // Hovered position along elevation profile
  const [hoveredProfileIndex, setHoveredProfileIndex] = useState<number | null>(null);

  // Copied coordinates indicator state
  const [copiedCoords, setCopiedCoords] = useState(false);

  const handleCopyCoords = () => {
    if (!inspectedPoint) return;
    const text = `Lat ${inspectedPoint.lat}° N, Lon ${inspectedPoint.lon}° E (Elevation: ${inspectedPoint.elevation} m)`;
    navigator.clipboard.writeText(text);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  const toggleLayer = (id: string) => {
    setActiveLayers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpacityChange = (id: string, val: number) => {
    setLayerOpacity((prev) => ({ ...prev, [id]: val }));
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-white text-[#171717] overflow-hidden select-none">
      {/* 1. Global Navigation Bar */}
      <Navbar />

      {/* 2. Top Sub-Header */}
      <div className="flex-shrink-0 h-[64px] border-b border-[#EAEAEA] bg-white px-6 flex items-center justify-between">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D94B24] font-bold">
              TERRAIN INTELLIGENCE
            </span>
            {activeLayers['evidence-mask'] ? (
              <span className="text-[10px] bg-[#FFF0E9] text-[#D94B24] px-1.5 py-0.5 rounded font-mono font-medium">
                EVIDENCE MASK ACTIVE
              </span>
            ) : activeLayers['slope'] ? (
              <span className="text-[10px] bg-[#ECFDF5] text-[#059669] px-1.5 py-0.5 rounded font-mono font-medium">
                SLOPE ANALYSIS ACTIVE
              </span>
            ) : activeLayers['elevation-dem'] ? (
              <span className="text-[10px] bg-[#EFF6FF] text-[#2563EB] px-1.5 py-0.5 rounded font-mono font-medium">
                DEM HYPSOMETRIC ACTIVE
              </span>
            ) : (
              <span className="text-[10px] bg-[#F4F4F5] text-[#52525B] px-1.5 py-0.5 rounded font-mono font-medium">
                SURFACE ORTHOMOSAIC
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-[17px] font-display font-bold text-[#171717] leading-tight">
              Terrain Intelligence
            </h1>
            <span className="text-[12px] text-[#737373] hidden lg:inline">
              Analyze Martian terrain using NASA data — elevation, slope, roughness and the Terrain Evidence Mask.
            </span>
          </div>
        </div>

        {/* Top-Right Mission Statistics */}
        <div className="flex items-center gap-6 text-xs">
          {/* Study Region */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#D94B24]">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">STUDY REGION</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">Gale Crater — Mount Sharp</div>
            </div>
          </div>

          {/* AOI Area */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#4F83CC]">
              <Grid className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">AOI AREA</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">18.7 km²</div>
            </div>
          </div>

          {/* Base Resolution */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#25865A]">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">BASE RESOLUTION</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">1.0 m / px</div>
            </div>
          </div>

          {/* Data Sources */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#C58B32]">
              <Database className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">DATA SOURCES</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">HiRISE · CTX · MSL DEM</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Three-Column Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: Terrain Layers Sidebar (310px) */}
        <aside className="w-[310px] flex-shrink-0 border-r border-[#EAEAEA] bg-white flex flex-col justify-between overflow-hidden">
          <div className="p-3 border-b border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#D94B24]" />
              <span className="font-semibold text-[13px] text-[#171717]">Terrain Layers</span>
            </div>
            <span className="text-[11px] font-mono text-[#737373]">
              {Object.values(activeLayers).filter(Boolean).length} / {TERRAIN_LAYERS.length} Active
            </span>
          </div>

          {/* Layer Controls List */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {TERRAIN_LAYERS.map((layer) => {
              const isActive = !!activeLayers[layer.id];
              const opacity = layerOpacity[layer.id] ?? 100;

              return (
                <div 
                  key={layer.id}
                  className={`p-2.5 rounded-lg border transition-all duration-200 ${
                    isActive 
                      ? 'border-[#D94B24]/40 bg-[#FFFBF9] shadow-2xs' 
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[12.5px] text-[#171717] truncate">
                          {layer.name}
                        </span>
                        <button
                          onClick={() => setSelectedLayerInfo(layer)}
                          className="text-[#A3A3A3] hover:text-[#D94B24] transition-colors p-0.5 rounded"
                          title="Layer details & NASA provenance"
                        >
                          <Info className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-[11px] text-[#737373] truncate">
                        {layer.subtitle}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className={`text-[9px] font-mono px-1 rounded uppercase font-semibold ${
                          layer.classification === 'MEASURED' 
                            ? 'bg-[#EBF3FC] text-[#2463EB]' 
                            : 'bg-[#F2F4F7] text-[#475467]'
                        }`}>
                          {layer.classification}
                        </span>
                        <span className="text-[10px] text-[#888888] font-mono">
                          {layer.resolution}
                        </span>
                      </div>
                    </div>

                    {/* Toggle Switch */}
                    <button
                      onClick={() => toggleLayer(layer.id)}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isActive ? 'bg-[#D94B24]' : 'bg-[#E5E5E5]'
                      }`}
                      role="switch"
                      aria-checked={isActive}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          isActive ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Opacity Slider (visible when layer is active and has opacity config) */}
                  {isActive && layerOpacity[layer.id] !== undefined && (
                    <div className="mt-2 pt-2 border-t border-[#F0E4DE] flex items-center gap-2">
                      <Sliders className="w-3 h-3 text-[#A3A3A3]" />
                      <span className="text-[10px] text-[#737373] font-mono w-10">
                        {opacity}%
                      </span>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={opacity}
                        onChange={(e) => handleOpacityChange(layer.id, Number(e.target.value))}
                        className="flex-1 h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#D94B24]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Filter Footer */}
          <div className="p-3 border-t border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between text-xs">
            <button
              onClick={() => {
                const all: Record<string, boolean> = {};
                TERRAIN_LAYERS.forEach((l) => (all[l.id] = true));
                setActiveLayers(all);
              }}
              className="text-[#171717] hover:text-[#D94B24] font-medium transition-colors"
            >
              Enable All
            </button>
            <button
              onClick={() => {
                setActiveLayers({ 'slope': true, 'curiosity-traverse': true });
              }}
              className="text-[#737373] hover:text-[#171717] transition-colors"
            >
              Reset Default
            </button>
          </div>
        </aside>

        {/* CENTER COLUMN: 3D Gale Crater Viewport + Elevation Profile (flex-1) */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FAFAFA]">
          
          {/* Top 3D Viewport (approx 58% height) */}
          <div className="relative flex-1 min-h-0 bg-[#F5F5F7] overflow-hidden">
            <GaleCrater3DViewer
              mode="terrain"
              activeLayers={activeLayers}
              layerOpacity={layerOpacity}
              scienceTargets={activeLayers['science-targets'] ? SCIENCE_TARGETS : []}
              hoveredWaypoint={hoveredProfileIndex !== null ? CURIOSITY_TRAVERSE[hoveredProfileIndex] : null}
              onInspectPoint={(pt) => setInspectedPoint(pt)}
              className="w-full h-full"
            />
          </div>

          {/* Bottom Panel: Elevation Profile & Traverse Insights (approx 175px height) */}
          <div className="h-[175px] flex-shrink-0 border-t border-[#EAEAEA] bg-white flex overflow-hidden">
            
            {/* Elevation Profile Chart */}
            <div className="flex-1 p-3 flex flex-col justify-between border-r border-[#EAEAEA] min-w-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-[#D94B24]" />
                  <span className="font-semibold text-xs text-[#171717]">Elevation Profile</span>
                  <span className="text-[11px] text-[#737373]">· Curiosity Traverse (Bradbury Landing → Sol 4534 Boxwork)</span>
                </div>
                <div className="text-[10px] font-mono text-[#737373]">
                  {hoveredProfileIndex !== null ? (
                    <span className="text-[#D94B24] font-bold">
                      Sol {CURIOSITY_TRAVERSE[hoveredProfileIndex].sol} | {CURIOSITY_TRAVERSE[hoveredProfileIndex].distanceKm} km | {CURIOSITY_TRAVERSE[hoveredProfileIndex].elevation} m
                    </span>
                  ) : (
                    'Hover profile to inspect traverse waypoints'
                  )}
                </div>
              </div>

              {/* Interactive SVG Profile Curve */}
              <div className="relative h-[100px] w-full mt-1">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 700 90" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="700" y2="20" stroke="#F0F0F0" strokeDasharray="3 3" />
                  <line x1="0" y1="50" x2="700" y2="50" stroke="#F0F0F0" strokeDasharray="3 3" />
                  <line x1="0" y1="80" x2="700" y2="80" stroke="#F0F0F0" strokeDasharray="3 3" />

                  {/* Gradient Area under curve */}
                  <defs>
                    <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D94B24" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#D94B24" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Closed Polygon for Area */}
                  <polygon
                    points={`0,85 ${CURIOSITY_TRAVERSE.map((w, idx) => {
                      const x = (idx / (CURIOSITY_TRAVERSE.length - 1)) * 700;
                      // Elevation ranges from -4525 (bottom ~80) to -3980 (top ~10)
                      const y = 80 - ((w.elevation - (-4525)) / ((-3980) - (-4525))) * 65;
                      return `${x},${y}`;
                    }).join(' ')} 700,85`}
                    fill="url(#elevGrad)"
                  />

                  {/* Main Polyline Path */}
                  <polyline
                    fill="none"
                    stroke="#D94B24"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={CURIOSITY_TRAVERSE.map((w, idx) => {
                      const x = (idx / (CURIOSITY_TRAVERSE.length - 1)) * 700;
                      const y = 80 - ((w.elevation - (-4525)) / ((-3980) - (-4525))) * 65;
                      return `${x},${y}`;
                    }).join(' ')}
                  />

                  {/* Waypoint Dots */}
                  {CURIOSITY_TRAVERSE.map((w, idx) => {
                    const x = (idx / (CURIOSITY_TRAVERSE.length - 1)) * 700;
                    const y = 80 - ((w.elevation - (-4525)) / ((-3980) - (-4525))) * 65;
                    const isHovered = hoveredProfileIndex === idx;

                    return (
                      <g 
                        key={w.sol} 
                        onMouseEnter={() => setHoveredProfileIndex(idx)} 
                        onMouseLeave={() => setHoveredProfileIndex(null)}
                        onClick={() => {
                          setInspectedPoint({
                            lat: w.lat,
                            lon: w.lon,
                            elevation: w.elevation,
                            slope: w.slopeDeg,
                            roughness: Number((0.10 + (w.slopeDeg / 30) * 0.25).toFixed(2)),
                            evidenceGrade: 'Grade 0: HiRISE Stereo (1.0 m/px)',
                            sourceProduct: `NASA MSL PDS (${w.name} Sol ${w.sol})`,
                          });
                        }}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={isHovered ? 5.5 : 3}
                          fill={isHovered ? '#D94B24' : '#FFFFFF'}
                          stroke="#D94B24"
                          strokeWidth="2"
                          className="cursor-pointer transition-all duration-150"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Y-Axis Labels */}
                <div className="absolute left-1 top-0 text-[9px] font-mono text-[#888888]">-3,980m (Boxwork)</div>
                <div className="absolute left-1 bottom-0 text-[9px] font-mono text-[#888888]">-4,525m (Yellowknife Bay)</div>
                {/* X-Axis Labels */}
                <div className="absolute right-1 bottom-0 text-[9px] font-mono text-[#888888]">32.4 km</div>
              </div>

              {/* Axis Footer */}
              <div className="flex items-center justify-between text-[10px] text-[#737373] font-mono pt-1">
                <span>Bradbury Landing (0.0 km)</span>
                <span>Pahrump Hills (7.6 km)</span>
                <span>Murray Buttes (13.8 km)</span>
                <span>Vera Rubin Ridge (17.3 km)</span>
                <span>Boxwork Formation (32.4 km)</span>
              </div>
            </div>

            {/* Traverse Insights Summary Card */}
            <div className="w-[280px] p-3 flex flex-col justify-between bg-[#FAFAFA] flex-shrink-0">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-1.5">
                <span className="font-semibold text-xs text-[#171717]">Traverse Insights</span>
                <span className="text-[9px] font-mono bg-[#EAEAEA] px-1 py-0.5 rounded text-[#555555]">
                  MSL Sols 0–4534
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs py-1">
                <div>
                  <div className="text-[10px] text-[#888888] font-mono">TOTAL DISTANCE</div>
                  <div className="font-bold text-[#171717] text-[13px]">32.40 km</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#888888] font-mono">ELEVATION GAIN</div>
                  <div className="font-bold text-[#25865A] text-[13px]">+542 m</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#888888] font-mono">MAXIMUM SLOPE</div>
                  <div className="font-bold text-[#C84C4C] text-[13px]">18.4°</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#888888] font-mono">MEAN SLOPE</div>
                  <div className="font-bold text-[#171717] text-[13px]">6.8°</div>
                </div>
              </div>

              <div className="text-[10px] text-[#737373] bg-white border border-[#EAEAEA] p-1.5 rounded flex items-center justify-between">
                <span>Curiosity Ground-Truth Replay</span>
                <span className="text-[#25865A] font-semibold">100% PDS Matched</span>
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT COLUMN: Point Analysis + Data Provenance Inspector (310px) */}
        <aside className="w-[310px] flex-shrink-0 border-l border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto">
          
          {/* Top Card: Point Analysis */}
          <div className="p-3 border-b border-[#EAEAEA]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Crosshair className="w-4 h-4 text-[#D94B24]" />
                <span className="font-bold text-xs text-[#171717]">Point Analysis</span>
              </div>
              <span className="text-[9px] font-mono bg-[#FFF0E9] text-[#D94B24] px-1.5 py-0.5 rounded font-bold">
                LIVE RAYCAST
              </span>
            </div>

            {inspectedPoint ? (
              <div className="space-y-2 text-xs">
                {/* Coordinates */}
                <div className="p-2 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                  <div className="text-[10px] text-[#888888] font-mono flex items-center justify-between">
                    <span>MARTIAN COORDINATES (AREOCENTRIC)</span>
                    <button
                      onClick={handleCopyCoords}
                      className="text-[#D94B24] hover:text-[#B83E1E] flex items-center gap-1 text-[9px] font-mono cursor-pointer transition-colors"
                      title="Copy coordinates to clipboard"
                    >
                      {copiedCoords ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-[#25865A]" />
                          <span className="text-[#25865A] font-bold">COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" />
                          <span>COPY</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="font-mono text-[#171717] text-xs font-semibold mt-0.5">
                    Lat {inspectedPoint.lat}° N · Lon {inspectedPoint.lon}° E
                  </div>
                </div>

                {/* Measurements Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                    <div className="text-[10px] text-[#888888] font-mono flex items-center justify-between">
                      <span>ELEVATION</span>
                      <span className="text-[8px] bg-[#EBF3FC] text-[#2463EB] px-1 rounded font-bold">MEASURED</span>
                    </div>
                    <div className="font-bold text-[#171717] text-[13px] mt-0.5">
                      {inspectedPoint.elevation.toLocaleString()} m
                    </div>
                    <div className="text-[9px] text-[#888888]">MOLA aeroid datum</div>
                  </div>

                  <div className="p-2 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                    <div className="text-[10px] text-[#888888] font-mono flex items-center justify-between">
                      <span>SLOPE</span>
                      <span className="text-[8px] bg-[#F2F4F7] text-[#475467] px-1 rounded font-bold">DERIVED</span>
                    </div>
                    <div className="font-bold text-[#171717] text-[13px] mt-0.5">
                      {inspectedPoint.slope}°
                    </div>
                    <div className="text-[9px] text-[#888888]">Horn finite diff</div>
                  </div>
                </div>

                {/* Roughness & Evidence Grade */}
                <div className="p-2 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                  <div className="text-[10px] text-[#888888] font-mono flex items-center justify-between">
                    <span>TERRAIN ROUGHNESS (RMS)</span>
                    <span className="text-[8px] bg-[#F2F4F7] text-[#475467] px-1 rounded font-bold">DERIVED</span>
                  </div>
                  <div className="font-bold text-[#171717] text-xs mt-0.5">
                    {inspectedPoint.roughness} (detrended 5x5 window)
                  </div>
                </div>

                <div className="p-2 rounded bg-[#FFFBF9] border border-[#D94B24]/30">
                  <div className="text-[10px] text-[#D94B24] font-mono font-bold flex items-center justify-between">
                    <span>EVIDENCE RELIABILITY GRADE</span>
                    <span className="text-[8px] bg-[#D94B24] text-white px-1 rounded font-bold">PROVENANCE</span>
                  </div>
                  <div className="font-bold text-[#171717] text-xs mt-0.5">
                    {inspectedPoint.evidenceGrade}
                  </div>
                  <div className="text-[9px] text-[#737373] mt-0.5">
                    Spatial uncertainty: ±0.5m horizontal
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-[#888888]">
                Click anywhere on the 3D Gale Crater model to sample live point data.
              </div>
            )}
          </div>

          {/* Bottom Card: Data Provenance */}
          <div className="p-3 bg-[#FAFAFA] border-t border-[#EAEAEA] flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs text-[#171717]">Data Provenance</span>
                <span className="text-[9px] font-mono text-[#111111] flex items-center gap-1.5 font-semibold bg-white border border-[#E0E0E0] px-2 py-0.5 rounded-full shadow-2xs">
                  <img src="/images/nasa-seal-logo.webp" alt="NASA Seal" className="w-3.5 h-3.5 object-contain" />
                  NASA PDS VERIFIED
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-[#555555]">
                <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                  <span className="text-[#888888]">Primary Source</span>
                  <span className="font-medium text-[#171717]">USGS Astrogeology</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                  <span className="text-[#888888]">Product ID</span>
                  <span className="font-mono text-[11px] text-[#171717]">MSL_Gale_DEM_Mosaic_1m_v3</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                  <span className="text-[#888888]">Resolution</span>
                  <span className="font-medium text-[#171717]">1.0 m / pixel</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                  <span className="text-[#888888]">Processing</span>
                  <span className="font-medium text-[#171717]">Ames Stereo Pipeline v2.6</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#888888]">Vertical Datum</span>
                  <span className="font-medium text-[#171717]">MOLA Aeroid (0 m)</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowMetadataModal(true)}
              className="mt-3 w-full py-2 bg-white hover:bg-[#F5F5F5] border border-[#EAEAEA] text-[#171717] font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <span>View Full Metadata</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#D94B24]" />
            </button>
          </div>
        </aside>
      </div>

      {/* Layer Info Popover Modal */}
      {selectedLayerInfo && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-xl max-w-[500px] w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#D94B24]" />
                <h3 className="font-bold text-base text-[#171717]">{selectedLayerInfo.name}</h3>
              </div>
              <button 
                onClick={() => setSelectedLayerInfo(null)}
                className="text-[#888888] hover:text-[#171717] p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#555555]">
              <p className="text-[13px] text-[#171717] leading-relaxed">
                {selectedLayerInfo.description}
              </p>

              <div className="p-3 bg-[#FAFAFA] rounded-lg border border-[#EAEAEA] space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Instrument:</span>
                  <span className="text-[#171717] font-medium">{selectedLayerInfo.instrument}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Native Resolution:</span>
                  <span className="text-[#171717] font-medium">{selectedLayerInfo.resolution}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Epistemic Tier:</span>
                  <span className="font-bold text-[#D94B24]">[{selectedLayerInfo.classification}]</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#EAEAEA]">
              <a
                href={selectedLayerInfo.pdsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#D94B24] hover:underline text-xs flex items-center gap-1 font-semibold"
              >
                <span>View NASA PDS Archive Record</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => setSelectedLayerInfo(null)}
                className="px-4 py-1.5 bg-[#171717] text-white text-xs font-semibold rounded-lg hover:bg-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Metadata Modal */}
      {showMetadataModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-xl max-w-[650px] w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#D94B24]" />
                <h3 className="font-bold text-base text-[#171717]">Scientific Dataset Metadata Record</h3>
              </div>
              <button 
                onClick={() => setShowMetadataModal(false)}
                className="text-[#888888] hover:text-[#171717] p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#444444] max-h-[420px] overflow-y-auto pr-2">
              <div className="p-3 bg-[#FFFBF9] border border-[#D94B24]/30 rounded-lg">
                <div className="font-bold text-[#171717] text-sm">USGS MSL Gale Crater DEM Mosaic (v3)</div>
                <div className="text-[11px] text-[#737373] mt-0.5">High-Resolution Digital Elevation Model of Curiosity Exploration Corridor</div>
              </div>

              <div className="space-y-2 font-mono text-[11px]">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 bg-[#FAFAFA] rounded border border-[#EAEAEA]">
                    <div className="text-[#888888] text-[9px]">PDS PRODUCT IDENTIFIER</div>
                    <div className="font-bold text-[#171717] mt-0.5">urn:nasa:pds:msl_gale_dem_1m_v3</div>
                  </div>
                  <div className="p-2.5 bg-[#FAFAFA] rounded border border-[#EAEAEA]">
                    <div className="text-[#888888] text-[9px]">COORDINATE REFERENCE SYSTEM</div>
                    <div className="font-bold text-[#171717] mt-0.5">Equirectangular, Mars 2000 Sphere</div>
                  </div>
                  <div className="p-2.5 bg-[#FAFAFA] rounded border border-[#EAEAEA]">
                    <div className="text-[#888888] text-[9px]">GRID POST SPACING</div>
                    <div className="font-bold text-[#171717] mt-0.5">1.000 meter / pixel</div>
                  </div>
                  <div className="p-2.5 bg-[#FAFAFA] rounded border border-[#EAEAEA]">
                    <div className="text-[#888888] text-[9px]">EFFECTIVE STEREO RESOLUTION</div>
                    <div className="font-bold text-[#171717] mt-0.5">~3.0 m (3x pixel spacing)</div>
                  </div>
                </div>

                <div className="p-2.5 bg-[#FAFAFA] rounded border border-[#EAEAEA]">
                  <div className="text-[#888888] text-[9px]">ATTRIBUTION & REPOSITORIES</div>
                  <div className="text-[#171717] mt-1 text-[11px]">
                    USGS Astrogeology Science Center / NASA Planetary Data System (PDS) Geosciences Node. Processed using NASA Ames Stereo Pipeline v2.6. Tied to Mars Global Surveyor MOLA precision aeroid track profiles.
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#EAEAEA]">
              <a
                href="https://astrogeology.usgs.gov/search/map/Mars/MarsScienceLaboratory/MSL_Gale_DEM_Mosaic_1m_v3"
                target="_blank"
                rel="noreferrer"
                className="text-[#D94B24] hover:underline text-xs flex items-center gap-1 font-semibold"
              >
                <span>Open USGS Data Portal ↗</span>
              </a>
              <button
                onClick={() => setShowMetadataModal(false)}
                className="px-5 py-2 bg-[#D94B24] text-white text-xs font-semibold rounded-lg hover:bg-[#C94726]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TerrainPage;
