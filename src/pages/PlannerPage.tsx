import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { GaleCrater3DViewer } from '../features/terrain/GaleCrater3DViewer';
import { generatePlannedRoutes, PlannedRoute, SCIENCE_TARGETS } from '../data/galeScienceData';
import { 
  MapPin, 
  Flag, 
  Route as RouteIcon, 
  Sliders, 
  ChevronDown, 
  ChevronUp, 
  Info, 
  Download, 
  ArrowRight, 
  Mountain, 
  ShieldCheck, 
  Scale, 
  Sparkles,
  TrendingUp,
  PieChart as PieChartIcon,
  X,
  Compass
} from 'lucide-react';

export const PlannerPage: React.FC = () => {
  const navigate = useNavigate();

  // Route Planning Configurations
  const [startLocationId, setStartLocationId] = useState('boxwork-area');
  const [destLocationId, setDestLocationId] = useState('murray-buttes');
  const [selectedRouteId, setSelectedRouteId] = useState<'route-a' | 'route-b' | 'route-c'>('route-c');

  // Constraints State
  const [maxSlope, setMaxSlope] = useState(25);
  const [roughnessWeight, setRoughnessWeight] = useState(0.30);
  const [evidenceWeight, setEvidenceWeight] = useState(0.40);
  const [constraintsOpen, setConstraintsOpen] = useState(true);

  // Loading / Calculation State
  const [isCalculating, setIsCalculating] = useState(false);
  const [showCostModelModal, setShowCostModelModal] = useState(false);
  const [hoveredProfileDist, setHoveredProfileDist] = useState<number | null>(null);

  // Dynamic Planned Routes based on constraints
  const routes = useMemo(() => {
    return generatePlannedRoutes(maxSlope, roughnessWeight, evidenceWeight);
  }, [maxSlope, roughnessWeight, evidenceWeight]);

  const selectedRoute = useMemo(() => {
    return routes.find((r) => r.id === selectedRouteId) || routes[2];
  }, [routes, selectedRouteId]);

  // Recalculate routes simulation
  const handleCalculateRoutes = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
    }, 450);
  };

  // Export GeoJSON function
  const handleExportGeoJSON = () => {
    const geojson = {
      type: 'FeatureCollection',
      mission: 'ANGARAK Mars Exploration Intelligence',
      challenge: 'NASA Space Apps Challenge 2026',
      provenance: 'USGS MSL_Gale_DEM_Mosaic_1m_v3 / HiRISE Stereo',
      crs: {
        type: 'name',
        properties: { name: 'urn:ogc:def:crs:EPSG::4997' } // Mars 2000
      },
      features: [
        {
          type: 'Feature',
          id: selectedRoute.id,
          properties: {
            name: selectedRoute.name,
            objective: selectedRoute.objective,
            distanceKm: selectedRoute.distanceKm,
            estimatedTime: selectedRoute.estimatedTime,
            elevationGainM: selectedRoute.elevationGainM,
            elevationLossM: selectedRoute.elevationLossM,
            maxSlopeDeg: selectedRoute.maxSlopeDeg,
            meanSlopeDeg: selectedRoute.meanSlopeDeg,
            evidenceExposurePct: selectedRoute.evidenceExposurePct,
            evidenceBreakdown: selectedRoute.evidenceBreakdown,
            costModelWeights: {
              maxSlopeLimit: maxSlope,
              roughnessWeight,
              evidenceWeight,
            },
            epistemicTier: '[SIMULATED]',
            disclaimer: 'Path generated via raster least-cost formulation. Does not guarantee physical human astronaut safety.',
          },
          geometry: {
            type: 'LineString',
            coordinates: selectedRoute.points.map((p) => [
              Number((137.40 + p.x * 0.08).toFixed(6)), // Martian Lon East
              Number((-4.70 + p.z * 0.08).toFixed(6)),  // Martian Lat
              p.elevationM                              // Elevation (m)
            ]),
          },
        },
      ],
    };

    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `angarak_${selectedRoute.id}_marswalk.geojson`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSendToMissionMode = () => {
    // Navigate to mission mode with route parameter
    navigate(`/mission?route=${selectedRoute.id}&dist=${selectedRoute.distanceKm}`);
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
              MISSION PLANNER
            </span>
            <span className="text-[10px] bg-[#FFF0E9] text-[#D94B24] px-1.5 py-0.5 rounded font-mono font-medium">
              EVIDENCE-AWARE PATHFINDING
            </span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-[17px] font-display font-bold text-[#171717] leading-tight">
              Plan a Marswalk
            </h1>
            <span className="text-[12px] text-[#737373] hidden lg:inline">
              Compute evidence-aware routes across Gale Crater using NASA terrain data, slope, roughness and data reliability.
            </span>
          </div>
        </div>

        {/* Top-Right Mission Planning Parameters */}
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

          {/* Planning Grid */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#4F83CC]">
              <RouteIcon className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">PLANNING GRID</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">5 m / pixel</div>
            </div>
          </div>

          {/* Max Slope Constraint */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#C84C4C]">
              <Mountain className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">MAX SLOPE</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">{maxSlope}° [ASSUMED]</div>
            </div>
          </div>

          {/* Cost Model */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#25865A]">
              <Scale className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none flex items-center gap-1">
                <span>COST MODEL</span>
                <button onClick={() => setShowCostModelModal(true)} title="Explain Cost Formulation">
                  <Info className="w-2.5 h-2.5 text-[#A3A3A3] hover:text-[#D94B24]" />
                </button>
              </div>
              <div className="font-mono text-[#171717] leading-tight text-[11px] font-medium">
                C = wD·D + wS·S + wH·H + wU·U
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Three-Column Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: Route Planning Controls (310px) */}
        <aside className="w-[310px] flex-shrink-0 border-r border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto">
          <div className="p-3 border-b border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RouteIcon className="w-4 h-4 text-[#D94B24]" />
              <span className="font-semibold text-[13px] text-[#171717]">Route Planning</span>
            </div>
            <span className="text-[10px] font-mono bg-[#FFF0E9] text-[#D94B24] px-1.5 py-0.5 rounded font-bold">
              3 ALTERNATIVES
            </span>
          </div>

          <div className="p-3 space-y-3.5 flex-1 overflow-y-auto">
            {/* Start Location */}
            <div>
              <label className="text-[11px] font-mono text-[#888888] uppercase block mb-1 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#25865A]" />
                <span>START LOCATION</span>
              </label>
              <div className="relative">
                <select
                  value={startLocationId}
                  onChange={(e) => setStartLocationId(e.target.value)}
                  className="w-full text-xs font-medium p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg text-[#171717] focus:outline-none focus:border-[#D94B24]"
                >
                  <option value="boxwork-area">Sol 4534 — Boxwork Area (-3,980m)</option>
                  <option value="vera-rubin-ridge">Sol 1809 — Vera Rubin Ridge (-4,200m)</option>
                  <option value="pahrump-hills">Sol 753 — Pahrump Hills (-4,450m)</option>
                  <option value="yellowknife-bay">Sol 125 — Yellowknife Bay (-4,525m)</option>
                </select>
              </div>
            </div>

            {/* Destination */}
            <div>
              <label className="text-[11px] font-mono text-[#888888] uppercase block mb-1 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#D94B24]" />
                <span>DESTINATION</span>
              </label>
              <div className="relative">
                <select
                  value={destLocationId}
                  onChange={(e) => setDestLocationId(e.target.value)}
                  className="w-full text-xs font-medium p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg text-[#171717] focus:outline-none focus:border-[#D94B24]"
                >
                  <option value="murray-buttes">Murray Buttes Lower Ridge (-4,350m)</option>
                  <option value="glen-torridon">Glen Torridon (Clay Trough) (-4,250m)</option>
                  <option value="buckskin">Buckskin Outcrop (-4,390m)</option>
                  <option value="rocknest">Rocknest Sand Ripple (-4,460m)</option>
                </select>
              </div>
            </div>

            {/* Routing Preference Selector (3 Cards) */}
            <div>
              <label className="text-[11px] font-mono text-[#888888] uppercase block mb-1.5">
                ROUTING PREFERENCE
              </label>
              <div className="space-y-1.5">
                {/* Route A Card */}
                <div
                  onClick={() => setSelectedRouteId('route-a')}
                  className={`p-2 rounded-lg border cursor-pointer transition-all ${
                    selectedRouteId === 'route-a'
                      ? 'border-[#2678E8] bg-[#F2F7FE] shadow-2xs'
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#2678E8]" />
                      <span className="font-bold text-xs text-[#171717]">ROUTE A — SHORTEST</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#2678E8] font-bold">10.4 km</span>
                  </div>
                  <div className="text-[11px] text-[#737373] mt-0.5 ml-4.5">
                    Min. Distance (direct descent, crosses steeper slopes)
                  </div>
                </div>

                {/* Route B Card */}
                <div
                  onClick={() => setSelectedRouteId('route-b')}
                  className={`p-2 rounded-lg border cursor-pointer transition-all ${
                    selectedRouteId === 'route-b'
                      ? 'border-[#35A853] bg-[#F3FAF5] shadow-2xs'
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#35A853]" />
                      <span className="font-bold text-xs text-[#171717]">ROUTE B — LOWER SLOPE</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#35A853] font-bold">14.8 km</span>
                  </div>
                  <div className="text-[11px] text-[#737373] mt-0.5 ml-4.5">
                    Safer Terrain (contours around steep ridges, max slope 9.7°)
                  </div>
                </div>

                {/* Route C Card [Recommended] */}
                <div
                  onClick={() => setSelectedRouteId('route-c')}
                  className={`p-2 rounded-lg border cursor-pointer transition-all ${
                    selectedRouteId === 'route-c'
                      ? 'border-[#D94B24] bg-[#FFFBF9] shadow-2xs ring-1 ring-[#D94B24]/20'
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#D94B24]" />
                      <span className="font-bold text-xs text-[#171717]">ROUTE C — BALANCED</span>
                    </div>
                    <span className="text-[9px] bg-[#D94B24] text-white px-1 rounded font-bold font-mono">
                      RECOMMENDED
                    </span>
                  </div>
                  <div className="text-[11px] text-[#737373] mt-0.5 ml-4.5">
                    Distance + Slope + Evidence (optimal HiRISE coverage corridor)
                  </div>
                </div>
              </div>
            </div>

            {/* Constraints Accordion */}
            <div className="border border-[#EAEAEA] rounded-lg overflow-hidden bg-white">
              <button
                onClick={() => setConstraintsOpen(!constraintsOpen)}
                className="w-full p-2.5 bg-[#FAFAFA] flex items-center justify-between text-xs font-semibold text-[#171717] hover:bg-[#F5F5F5]"
              >
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#D94B24]" />
                  <span>Constraints</span>
                </div>
                {constraintsOpen ? <ChevronUp className="w-4 h-4 text-[#888888]" /> : <ChevronDown className="w-4 h-4 text-[#888888]" />}
              </button>

              {constraintsOpen && (
                <div className="p-3 space-y-3 bg-white text-xs border-t border-[#EAEAEA]">
                  {/* Max Slope Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-[#737373]">MAX SLOPE</span>
                      <span className="font-mono font-bold text-[#171717]">{maxSlope}°</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="35"
                      step="1"
                      value={maxSlope}
                      onChange={(e) => setMaxSlope(Number(e.target.value))}
                      className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#D94B24]"
                    />
                    <div className="flex justify-between text-[9px] text-[#A3A3A3] font-mono mt-0.5">
                      <span>10°</span>
                      <span>25° (Default)</span>
                      <span>35°</span>
                    </div>
                  </div>

                  {/* Roughness Weight */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-[#737373]">ROUGHNESS WEIGHT</span>
                      <span className="font-mono font-bold text-[#171717]">{roughnessWeight.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={roughnessWeight}
                      onChange={(e) => setRoughnessWeight(Number(e.target.value))}
                      className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#D94B24]"
                    />
                  </div>

                  {/* Evidence Weight */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-[#737373]">EVIDENCE WEIGHT</span>
                      <span className="font-mono font-bold text-[#171717]">{evidenceWeight.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={evidenceWeight}
                      onChange={(e) => setEvidenceWeight(Number(e.target.value))}
                      className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#D94B24]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary CTA: Calculate Routes Button */}
          <div className="p-3 border-t border-[#EAEAEA] bg-[#FAFAFA]">
            <button
              onClick={handleCalculateRoutes}
              disabled={isCalculating}
              className="w-full py-2.5 bg-[#D94B24] hover:bg-[#C94726] active:bg-[#B33B1A] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              {isCalculating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Solving A* Across DEM...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Calculate Routes</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* CENTER COLUMN: 3D Gale Crater Viewport + Elevation Profile & Evidence Donut (flex-1) */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FAFAFA]">
          
          {/* Top 3D Viewport with Glowing Tube Routes */}
          <div className="relative flex-1 min-h-0 bg-[#F5F5F7] overflow-hidden">
            <GaleCrater3DViewer
              mode="planner"
              plannedRoutes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRouteId={(id) => setSelectedRouteId(id)}
              className="w-full h-full"
            />

            {/* Start & Destination Floating Markers in Viewport */}
            <div className="absolute top-14 left-4 pointer-events-none flex items-center gap-2 z-20">
              <div className="bg-white/95 backdrop-blur-xs border border-[#25865A]/40 px-2.5 py-1 rounded shadow-xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#25865A]" />
                <span className="text-[11px] font-bold text-[#171717]">Start: Sol 4534 Boxwork</span>
              </div>
              <div className="bg-white/95 backdrop-blur-xs border border-[#D94B24]/40 px-2.5 py-1 rounded shadow-xs flex items-center gap-1.5">
                <Flag className="w-3 h-3 text-[#D94B24]" />
                <span className="text-[11px] font-bold text-[#171717]">Target: Murray Buttes</span>
              </div>
            </div>
          </div>

          {/* Bottom Panel: Elevation Profile + Route Surface Donut (approx 175px height) */}
          <div className="h-[175px] flex-shrink-0 border-t border-[#EAEAEA] bg-white flex overflow-hidden">
            
            {/* Elevation Profile Chart for Selected Route */}
            <div className="flex-1 p-3 flex flex-col justify-between border-r border-[#EAEAEA] min-w-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-[#D94B24]" />
                  <span className="font-semibold text-xs text-[#171717]">
                    Elevation Profile — {selectedRoute.name}
                  </span>
                  <span className="text-[10px] font-mono text-[#D94B24] font-bold">
                    [{selectedRoute.objective}]
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#737373]">
                  {hoveredProfileDist !== null ? (
                    <span className="text-[#D94B24] font-bold">
                      {hoveredProfileDist.toFixed(1)} km along route
                    </span>
                  ) : (
                    'Hover profile to inspect elevation gradient'
                  )}
                </div>
              </div>

              {/* Interactive SVG Profile Curve for Selected Route */}
              <div className="relative h-[95px] w-full mt-1">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 650 85" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="650" y2="20" stroke="#F0F0F0" strokeDasharray="3 3" />
                  <line x1="0" y1="45" x2="650" y2="45" stroke="#F0F0F0" strokeDasharray="3 3" />
                  <line x1="0" y1="70" x2="650" y2="70" stroke="#F0F0F0" strokeDasharray="3 3" />

                  {/* Shaded Area under route curve */}
                  <defs>
                    <linearGradient id="routeElevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={selectedRoute.color} stopOpacity="0.25" />
                      <stop offset="100%" stopColor={selectedRoute.color} stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  <polygon
                    points={`0,80 ${selectedRoute.points.map((p, idx) => {
                      const x = (idx / (selectedRoute.points.length - 1)) * 650;
                      // Range: -4450m (bottom ~75) to -3950m (top ~10)
                      const y = 75 - ((p.elevationM - (-4450)) / ((-3950) - (-4450))) * 65;
                      return `${x},${y}`;
                    }).join(' ')} 650,80`}
                    fill="url(#routeElevGrad)"
                  />

                  {/* Route Curve Line */}
                  <polyline
                    fill="none"
                    stroke={selectedRoute.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={selectedRoute.points.map((p, idx) => {
                      const x = (idx / (selectedRoute.points.length - 1)) * 650;
                      const y = 75 - ((p.elevationM - (-4450)) / ((-3950) - (-4450))) * 65;
                      return `${x},${y}`;
                    }).join(' ')}
                  />

                  {/* Key Profile Sample Points */}
                  {selectedRoute.points.filter((_, idx) => idx % 8 === 0).map((p, idx) => {
                    const x = (idx / 5) * 650;
                    const y = 75 - ((p.elevationM - (-4450)) / ((-3950) - (-4450))) * 65;

                    return (
                      <g key={idx} onMouseEnter={() => setHoveredProfileDist(p.distKm)} onMouseLeave={() => setHoveredProfileDist(null)}>
                        <circle
                          cx={x}
                          cy={y}
                          r="3"
                          fill="#FFFFFF"
                          stroke={selectedRoute.color}
                          strokeWidth="2"
                          className="cursor-pointer"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Y-Axis Labels */}
                <div className="absolute left-1 top-0 text-[9px] font-mono text-[#888888]">-3,980m Start</div>
                <div className="absolute left-1 bottom-0 text-[9px] font-mono text-[#888888]">-4,350m Target</div>
                {/* X-Axis Labels */}
                <div className="absolute right-1 bottom-0 text-[9px] font-mono text-[#888888]">{selectedRoute.distanceKm} km</div>
              </div>

              {/* Axis Footer */}
              <div className="flex items-center justify-between text-[10px] text-[#737373] font-mono pt-1">
                <span>Start: Sol 4534 Boxwork</span>
                <span>Distance: {selectedRoute.distanceKm} km</span>
                <span>Target: Murray Buttes</span>
              </div>
            </div>

            {/* Route Surface (by Evidence Grade) Donut Chart */}
            <div className="w-[300px] p-3 flex flex-col justify-between bg-[#FAFAFA] flex-shrink-0">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-1.5">
                <div className="flex items-center gap-1.5">
                  <PieChartIcon className="w-3.5 h-3.5 text-[#D94B24]" />
                  <span className="font-semibold text-xs text-[#171717]">Route Surface</span>
                </div>
                <span className="text-[9px] font-mono text-[#737373]">By Evidence Grade</span>
              </div>

              <div className="flex items-center justify-between py-1">
                {/* Donut SVG */}
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    {/* Background circle */}
                    <circle cx="18" cy="18" r="14" fill="transparent" stroke="#EAEAEA" strokeWidth="4" />
                    {/* Grade 0 HiRISE (68%) */}
                    <circle
                      cx="18" cy="18" r="14"
                      fill="transparent"
                      stroke="#D94B24"
                      strokeWidth="4"
                      strokeDasharray={`${(selectedRoute.evidenceBreakdown.grade0HiRISE * 88) / 100} 88`}
                      strokeDashoffset="0"
                    />
                    {/* Grade 1 CTX (22%) */}
                    <circle
                      cx="18" cy="18" r="14"
                      fill="transparent"
                      stroke="#4F83CC"
                      strokeWidth="4"
                      strokeDasharray={`${(selectedRoute.evidenceBreakdown.grade1CTX * 88) / 100} 88`}
                      strokeDashoffset={`-${(selectedRoute.evidenceBreakdown.grade0HiRISE * 88) / 100}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] font-bold font-mono text-[#171717]">{selectedRoute.distanceKm}</span>
                    <span className="text-[7px] text-[#737373] uppercase font-mono">km</span>
                  </div>
                </div>

                {/* Evidence Grade Legend */}
                <div className="space-y-1 text-[10px] font-mono">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#D94B24]" />
                      <span>G0 HiRISE (1m)</span>
                    </span>
                    <span className="font-bold text-[#171717]">{selectedRoute.evidenceBreakdown.grade0HiRISE}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#4F83CC]" />
                      <span>G1 CTX (6m)</span>
                    </span>
                    <span className="font-bold text-[#171717]">{selectedRoute.evidenceBreakdown.grade1CTX}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#A3A3A3]" />
                      <span>G2 HRSC (12m)</span>
                    </span>
                    <span className="font-bold text-[#171717]">{selectedRoute.evidenceBreakdown.grade2HRSC}%</span>
                  </div>
                </div>
              </div>

              <div className="text-[9px] text-[#737373] bg-white border border-[#EAEAEA] p-1 rounded text-center">
                High-Resolution Coverage: <span className="text-[#25865A] font-bold">{selectedRoute.evidenceExposurePct}%</span>
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT COLUMN: Route Alternatives & Summary (310px) */}
        <aside className="w-[310px] flex-shrink-0 border-l border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto">
          
          {/* Top: Route Alternatives Cards */}
          <div className="p-3 border-b border-[#EAEAEA]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-[#171717]">Route Alternatives</span>
              <span className="text-[9px] font-mono text-[#888888]">A* MULTI-OBJECTIVE</span>
            </div>

            <div className="space-y-2">
              {routes.map((r) => {
                const isSelected = r.id === selectedRouteId;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRouteId(r.id)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#D94B24] bg-[#FFFBF9] shadow-2xs'
                        : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                        <span className="font-bold text-xs text-[#171717]">{r.name}</span>
                      </div>
                      <span className="font-mono text-xs font-bold" style={{ color: r.color }}>
                        {r.distanceKm} km
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 mt-1.5 pt-1.5 border-t border-[#F0F0F0] text-[10px] font-mono">
                      <div>
                        <div className="text-[#888888]">TIME</div>
                        <div className="font-semibold text-[#171717]">{r.estimatedTime}</div>
                      </div>
                      <div>
                        <div className="text-[#888888]">MAX SLOPE</div>
                        <div className="font-semibold text-[#171717]">{r.maxSlopeDeg}°</div>
                      </div>
                      <div>
                        <div className="text-[#888888]">EVIDENCE</div>
                        <div className="font-semibold text-[#25865A]">{r.evidenceExposurePct}%</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Middle: Route Summary for Selected Route */}
          <div className="p-3 bg-[#FAFAFA] border-b border-[#EAEAEA] flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-[#171717]">
                Route Summary ({selectedRoute.name.split(' — ')[0]})
              </span>
              <span className="text-[9px] font-mono bg-[#EAEAEA] px-1 py-0.5 rounded text-[#555555]">
                {selectedRoute.objective}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Total Distance</span>
                <span className="font-mono font-bold text-[#171717]">{selectedRoute.distanceKm} km</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Estimated Walk Time</span>
                <span className="font-mono font-bold text-[#171717] flex items-center gap-1">
                  <span>{selectedRoute.estimatedTime}</span>
                  <span className="text-[8px] bg-[#FEF3F2] text-[#B42318] px-1 rounded">[SIMULATED]</span>
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Elevation Gain / Loss</span>
                <span className="font-mono text-[#171717]">
                  <span className="text-[#25865A] font-bold">+{selectedRoute.elevationGainM}m</span> / -{Math.abs(selectedRoute.elevationLossM)}m
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Maximum Slope</span>
                <span className="font-mono font-bold text-[#171717]">{selectedRoute.maxSlopeDeg}°</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Mean Slope</span>
                <span className="font-mono font-bold text-[#171717]">{selectedRoute.meanSlopeDeg}°</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#737373]">Evidence Exposure</span>
                <span className="font-mono font-bold text-[#25865A]">{selectedRoute.evidenceExposurePct}% G0+G1</span>
              </div>
            </div>
          </div>

          {/* Bottom Actions: Export GeoJSON & Send to Mission Mode */}
          <div className="p-3 bg-white space-y-2">
            <button
              onClick={handleExportGeoJSON}
              className="w-full py-2 bg-white hover:bg-[#F5F5F5] border border-[#EAEAEA] text-[#171717] font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-[#737373]" />
              <span>Export Route (GeoJSON)</span>
            </button>

            <button
              onClick={handleSendToMissionMode}
              className="w-full py-2.5 bg-[#D94B24] hover:bg-[#C94726] active:bg-[#B33B1A] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span>Send to Mission Mode</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>

      {/* Cost Model Explanation Modal */}
      {showCostModelModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-xl max-w-[550px] w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#D94B24]" />
                <h3 className="font-bold text-base text-[#171717]">Evidence-Aware Route Cost Formulation</h3>
              </div>
              <button 
                onClick={() => setShowCostModelModal(false)}
                className="text-[#888888] hover:text-[#171717] p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#555555]">
              <div className="p-3 bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg font-mono text-xs text-center text-[#171717]">
                Cost(cell) = w<sub>D</sub>·D + w<sub>S</sub>·S<sub>penalty</sub> + w<sub>H</sub>·H + w<sub>U</sub>·U
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#D94B24]">D:</span>
                  <span><strong>Euclidean Distance</strong> between adjacent grid cell centers (5 m baseline).</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#D94B24]">S<sub>penalty</sub>:</span>
                  <span><strong>Slope Penalty:</strong> Exponential cost when slope exceeds 15°. Immediate rejection when slope exceeds user constraint ({maxSlope}°).</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#D94B24]">H:</span>
                  <span><strong>Terrain Roughness:</strong> RMS micro-roughness derived from detrended 5x5 DEM window.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#D94B24]">U:</span>
                  <span><strong>Terrain Evidence Uncertainty:</strong> Penalizes cells with low or unverified data resolution (Grade 2 HRSC or Grade 3 MOLA), steering traverse into verified HiRISE stereo corridors.</span>
                </div>
              </div>

              <div className="p-2.5 bg-[#FFF0E9] border border-[#D94B24]/30 rounded text-[#D94B24] text-[11px]">
                <strong>Scientific Disclaimer:</strong> Least-cost mathematical routes are optimization outputs across idealized orbital rasters. They do NOT guarantee physical human astronaut safety.
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#EAEAEA]">
              <button
                onClick={() => setShowCostModelModal(false)}
                className="px-4 py-2 bg-[#171717] text-white text-xs font-semibold rounded-lg hover:bg-black"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlannerPage;
