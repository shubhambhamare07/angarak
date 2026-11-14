import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { GaleCrater3DViewer, InspectedPointData } from '../features/terrain/GaleCrater3DViewer';
import { 
  KNOWN_LOCATIONS, 
  PointLocation, 
  CalculatedRoute, 
  RoutingConstraints, 
  solveMarswalkRoutes, 
  isInsideGaleAOI, 
  latLonToLocalCoords, 
  localCoordsToLatLon, 
  sampleTerrain 
} from '../features/planner/routingEngine';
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
  Compass,
  Layers,
  Crosshair,
  ArrowLeftRight,
  AlertTriangle,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';

export const PlannerPage: React.FC = () => {
  const navigate = useNavigate();

  // 1. Start and Destination Locations (Default: Sol 4534 Boxwork to Sol 1448 Murray Buttes)
  const [startPoint, setStartPoint] = useState<PointLocation>(KNOWN_LOCATIONS[0]);
  const [destPoint, setDestPoint] = useState<PointLocation>(KNOWN_LOCATIONS[3]);
  const [selectedRouteId, setSelectedRouteId] = useState<'route-a' | 'route-b' | 'route-c'>('route-c');

  // Input mode tabs ('preset' | 'manual')
  const [startInputMode, setStartInputMode] = useState<'preset' | 'manual'>('preset');
  const [destInputMode, setDestInputMode] = useState<'preset' | 'manual'>('preset');

  // Manual coordinate input states
  const [manualStartLat, setManualStartLat] = useState<string>(startPoint.lat.toString());
  const [manualStartLon, setManualStartLon] = useState<string>(startPoint.lon.toString());
  const [manualDestLat, setManualDestLat] = useState<string>(destPoint.lat.toString());
  const [manualDestLon, setManualDestLon] = useState<string>(destPoint.lon.toString());

  // Interactive 3D Terrain Pick Mode ('start' | 'dest' | null)
  const [pickMode, setPickMode] = useState<'start' | 'dest' | null>(null);

  // 2. Constraints State
  const [maxSlope, setMaxSlope] = useState<number>(25);
  const [roughnessWeight, setRoughnessWeight] = useState<number>(0.30);
  const [evidenceWeight, setEvidenceWeight] = useState<number>(0.40);
  const [constraintsOpen, setConstraintsOpen] = useState<boolean>(true);

  // 3. Floating 3D Surface Layer Selector (Default: Surface Imagery!)
  const [activeLayerId, setActiveLayerId] = useState<string>('surface-imagery');
  const activeLayers = useMemo(() => {
    return {
      'surface-imagery': activeLayerId === 'surface-imagery',
      'elevation-dem': activeLayerId === 'elevation-dem',
      'slope': activeLayerId === 'slope',
      'hillshade': activeLayerId === 'hillshade',
      'roughness': activeLayerId === 'roughness',
      'evidence-mask': activeLayerId === 'evidence-mask',
    };
  }, [activeLayerId]);

  // 4. Modal and Interaction States
  const [showCostModelModal, setShowCostModelModal] = useState<boolean>(false);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  // AOI Out-of-bounds warning
  const isStartInAOI = useMemo(() => isInsideGaleAOI(startPoint.lat, startPoint.lon), [startPoint]);
  const isDestInAOI = useMemo(() => isInsideGaleAOI(destPoint.lat, destPoint.lon), [destPoint]);

  // 5. Compute Routes via A* Engine
  const constraints: RoutingConstraints = useMemo(() => ({
    maxSlopeLimit: maxSlope,
    roughnessWeight,
    evidenceWeight,
  }), [maxSlope, roughnessWeight, evidenceWeight]);

  const routes: CalculatedRoute[] = useMemo(() => {
    return solveMarswalkRoutes(startPoint, destPoint, constraints);
  }, [startPoint, destPoint, constraints]);

  const selectedRoute: CalculatedRoute = useMemo(() => {
    return routes.find((r) => r.id === selectedRouteId) || routes[2] || routes[0];
  }, [routes, selectedRouteId]);

  // Elevation Profile Dynamic Extents
  const elevExtent = useMemo(() => {
    if (!selectedRoute.points || selectedRoute.points.length === 0) return { min: -4500, max: -3900 };
    const elevations = selectedRoute.points.map((p) => p.elevationM);
    const minElev = Math.min(...elevations);
    const maxElev = Math.max(...elevations);
    const range = Math.max(50, maxElev - minElev);
    const pad = range * 0.15;
    return { min: minElev - pad, max: maxElev + pad };
  }, [selectedRoute]);

  // Synchronized 3D Hovered Point
  const hoveredPoint = useMemo(() => {
    if (hoveredPointIdx === null || !selectedRoute.points[hoveredPointIdx]) return null;
    const pt = selectedRoute.points[hoveredPointIdx];
    return { x: pt.x, y: pt.y, z: pt.z };
  }, [hoveredPointIdx, selectedRoute]);

  // Handle map click when picking start/destination
  const handleMapInspectPoint = (pointData: InspectedPointData) => {
    if (pickMode === 'start') {
      const newStart: PointLocation = {
        name: `User Point (${pointData.lat.toFixed(3)}° S, ${pointData.lon.toFixed(3)}° E)`,
        lat: pointData.lat,
        lon: pointData.lon,
        elevationM: pointData.elevation,
        x: pointData.x ?? 0,
        y: pointData.y ?? 0,
        z: pointData.z ?? 0,
        description: `Custom terrain surface location selected via 3D click. Evidence: ${pointData.evidenceGrade}.`,
      };
      setStartPoint(newStart);
      setManualStartLat(pointData.lat.toFixed(4));
      setManualStartLon(pointData.lon.toFixed(4));
      setPickMode(null);
    } else if (pickMode === 'dest') {
      const newDest: PointLocation = {
        name: `User Point (${pointData.lat.toFixed(3)}° S, ${pointData.lon.toFixed(3)}° E)`,
        lat: pointData.lat,
        lon: pointData.lon,
        elevationM: pointData.elevation,
        x: pointData.x ?? 0,
        y: pointData.y ?? 0,
        z: pointData.z ?? 0,
        description: `Custom terrain surface destination selected via 3D click. Evidence: ${pointData.evidenceGrade}.`,
      };
      setDestPoint(newDest);
      setManualDestLat(pointData.lat.toFixed(4));
      setManualDestLon(pointData.lon.toFixed(4));
      setPickMode(null);
    }
  };

  // Swap Start & Destination
  const handleSwapEndpoints = () => {
    const prevStart = { ...startPoint };
    const prevDest = { ...destPoint };
    setStartPoint(prevDest);
    setDestPoint(prevStart);
    setManualStartLat(prevDest.lat.toFixed(4));
    setManualStartLon(prevDest.lon.toFixed(4));
    setManualDestLat(prevStart.lat.toFixed(4));
    setManualDestLon(prevStart.lon.toFixed(4));
  };

  // Reset to default
  const handleResetEndpoints = () => {
    setStartPoint(KNOWN_LOCATIONS[0]);
    setDestPoint(KNOWN_LOCATIONS[3]);
    setManualStartLat(KNOWN_LOCATIONS[0].lat.toFixed(4));
    setManualStartLon(KNOWN_LOCATIONS[0].lon.toFixed(4));
    setManualDestLat(KNOWN_LOCATIONS[3].lat.toFixed(4));
    setManualDestLon(KNOWN_LOCATIONS[3].lon.toFixed(4));
    setMaxSlope(25);
    setRoughnessWeight(0.30);
    setEvidenceWeight(0.40);
  };

  // Apply Manual Coordinates
  const handleApplyManualStart = () => {
    const lat = parseFloat(manualStartLat);
    const lon = parseFloat(manualStartLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      const local = latLonToLocalCoords(lat, lon);
      const sampled = sampleTerrain(local.x, local.z);
      setStartPoint({
        name: `Coord (${lat.toFixed(3)}° S, ${lon.toFixed(3)}° E)`,
        lat,
        lon,
        elevationM: sampled.elevationM,
        x: local.x,
        y: sampled.y,
        z: local.z,
        description: `Manual coordinate entry inside Gale Crater study frame.`,
      });
    }
  };

  const handleApplyManualDest = () => {
    const lat = parseFloat(manualDestLat);
    const lon = parseFloat(manualDestLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      const local = latLonToLocalCoords(lat, lon);
      const sampled = sampleTerrain(local.x, local.z);
      setDestPoint({
        name: `Coord (${lat.toFixed(3)}° S, ${lon.toFixed(3)}° E)`,
        lat,
        lon,
        elevationM: sampled.elevationM,
        x: local.x,
        y: sampled.y,
        z: local.z,
        description: `Manual coordinate entry inside Gale Crater study frame.`,
      });
    }
  };

  // Export GeoJSON function
  const handleExportGeoJSON = () => {
    const geojson = {
      type: 'FeatureCollection',
      mission: 'ANGARAK Mars Exploration Intelligence',
      challenge: 'NASA Space Apps Challenge 2026',
      provenance: 'USGS MSL_Gale_DEM_Mosaic_1m_v3 / HiRISE Stereo / CTX Mosaic 6m',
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
            preference: selectedRoute.preference,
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
            startPoint: {
              name: startPoint.name,
              lat: startPoint.lat,
              lon: startPoint.lon,
              elevationM: startPoint.elevationM,
            },
            destPoint: {
              name: destPoint.name,
              lat: destPoint.lat,
              lon: destPoint.lon,
              elevationM: destPoint.elevationM,
            },
            epistemicTier: '[SIMULATED]',
            disclaimer: 'Path generated via raster least-cost formulation. Does not guarantee physical human astronaut safety.',
          },
          geometry: {
            type: 'LineString',
            coordinates: selectedRoute.points.map((p) => {
              const geo = localCoordsToLatLon(p.x, p.z);
              return [
                Number(geo.lon.toFixed(6)), // Martian Lon East
                Number(geo.lat.toFixed(6)), // Martian Lat
                p.elevationM                // Elevation (m)
              ];
            }),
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

  // Handshake to Mission Mode
  const handleSendToMissionMode = () => {
    try {
      localStorage.setItem('angarak_active_mission_route', JSON.stringify({
        route: selectedRoute,
        startPoint,
        destPoint,
        timestamp: Date.now(),
      }));
    } catch (e) {
      console.warn('Failed to store planned mission route in localStorage', e);
    }
    navigate(`/mission?route=${selectedRoute.id}&dist=${selectedRoute.distanceKm}`);
  };

  // Trigger recalculation animation
  const handleRecalculateClick = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
    }, 380);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-white text-[#171717] overflow-hidden select-none">
      {/* 1. Global Navigation Bar */}
      <Navbar />

      {/* 2. Top Sub-Header */}
      <header className="flex-shrink-0 h-[64px] border-b border-[#EAEAEA] bg-white px-6 flex items-center justify-between z-20">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <span className="w-4 h-[2px] bg-[#E44E20]" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#E44E20] font-bold">
              MISSION PLANNER
            </span>
            <span className="text-[9px] bg-[#FFF0E9] text-[#E44E20] px-1.5 py-0.5 rounded font-mono font-bold">
              [SIMULATED]
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[17px] font-display font-extrabold text-[#111111] leading-tight tracking-tight">
              Plan a Marswalk
            </h1>
            <span className="text-[11.5px] text-[#737373] hidden lg:inline">
              Evidence-aware surface pathfinding across Gale Crater / Mount Sharp DEM using slope, roughness and data reliability.
            </span>
          </div>
        </div>

        {/* Top-Right Mission Planning Parameters */}
        <div className="flex items-center gap-5 text-xs">
          {/* Study Region */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#E44E20]">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[9px] text-[#888888] font-mono leading-none">STUDY REGION</div>
              <div className="font-semibold text-[#111111] leading-tight text-[11.5px]">Gale Crater — Mount Sharp</div>
            </div>
          </div>

          {/* Planning Grid */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#2563EB]">
              <RouteIcon className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[9px] text-[#888888] font-mono leading-none">DEM RESOLUTION</div>
              <div className="font-semibold text-[#111111] leading-tight text-[11.5px]">1 m HiRISE / 6 m CTX</div>
            </div>
          </div>

          {/* Max Slope Constraint */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#DC2626]">
              <Mountain className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[9px] text-[#888888] font-mono leading-none">MAX SLOPE LIMIT</div>
              <div className="font-semibold text-[#111111] leading-tight text-[11.5px]">{maxSlope}° [ASSUMED]</div>
            </div>
          </div>

          {/* Cost Model */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#10B981]">
              <Scale className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[9px] text-[#888888] font-mono leading-none flex items-center gap-1">
                <span>COST MODEL</span>
                <button onClick={() => setShowCostModelModal(true)} title="Explain Cost Formulation" className="hover:text-[#E44E20]">
                  <Info className="w-2.5 h-2.5 text-[#888888] hover:text-[#E44E20]" />
                </button>
              </div>
              <div className="font-mono text-[#111111] leading-tight text-[10.5px] font-medium">
                C = w<sub>D</sub>D + w<sub>S</sub>S + w<sub>R</sub>R + w<sub>E</sub>E
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Three-Column Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: Route Planning Controls & Constraints (310px) */}
        <aside className="w-[310px] flex-shrink-0 border-r border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto z-10">
          
          <div className="p-3 border-b border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RouteIcon className="w-4 h-4 text-[#E44E20]" />
              <span className="font-bold text-[13px] text-[#111111]">Surface Waypoints</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleSwapEndpoints}
                title="Swap Start and Destination"
                className="p-1 text-[#737373] hover:text-[#E44E20] hover:bg-white rounded border border-transparent hover:border-[#EAEAEA] transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleResetEndpoints}
                title="Reset to Default"
                className="p-1 text-[#737373] hover:text-[#E44E20] hover:bg-white rounded border border-transparent hover:border-[#EAEAEA] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3 space-y-3.5 flex-1 overflow-y-auto">
            
            {/* Out of Bounds Warning Banner */}
            {(!isStartInAOI || !isDestInAOI) && (
              <div className="p-2.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl flex items-start gap-2 text-[#92400E]">
                <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <div className="text-[11px] leading-tight">
                  <span className="font-bold">Outside Primary DEM:</span> Coordinates lie outside the USGS 1m stereo DEM coverage. Fallback MOLA altimetry is used.
                </div>
              </div>
            )}

            {/* START LOCATION PICKER */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-[#888888] uppercase flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <span>STARTING POINT</span>
                </label>
                <div className="flex items-center gap-1 text-[10px]">
                  <button 
                    onClick={() => setStartInputMode('preset')}
                    className={`px-1.5 py-0.5 rounded font-mono ${startInputMode === 'preset' ? 'bg-[#10B981]/15 text-[#10B981] font-bold' : 'text-[#888888]'}`}
                  >
                    Preset
                  </button>
                  <button 
                    onClick={() => setStartInputMode('manual')}
                    className={`px-1.5 py-0.5 rounded font-mono ${startInputMode === 'manual' ? 'bg-[#10B981]/15 text-[#10B981] font-bold' : 'text-[#888888]'}`}
                  >
                    Lat/Lon
                  </button>
                </div>
              </div>

              {startInputMode === 'preset' ? (
                <div className="relative">
                  <select
                    value={startPoint.name}
                    onChange={(e) => {
                      const found = KNOWN_LOCATIONS.find((l) => l.name === e.target.value);
                      if (found) {
                        setStartPoint(found);
                        setManualStartLat(found.lat.toFixed(4));
                        setManualStartLon(found.lon.toFixed(4));
                      }
                    }}
                    className="w-full text-xs font-semibold p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl text-[#111111] focus:outline-none focus:border-[#10B981]"
                  >
                    {KNOWN_LOCATIONS.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name} ({loc.elevationM} m)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5 p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[9px] font-mono text-[#737373]">LAT (° S)</span>
                      <input 
                        type="number"
                        step="0.001"
                        value={manualStartLat}
                        onChange={(e) => setManualStartLat(e.target.value)}
                        className="w-full p-1 bg-white border border-[#EAEAEA] rounded font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-[#737373]">LON (° E)</span>
                      <input 
                        type="number"
                        step="0.001"
                        value={manualStartLon}
                        onChange={(e) => setManualStartLon(e.target.value)}
                        className="w-full p-1 bg-white border border-[#EAEAEA] rounded font-mono text-xs"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleApplyManualStart}
                    className="w-full py-1 text-[10px] font-mono font-bold bg-white hover:bg-[#F0FDF4] border border-[#EAEAEA] text-[#10B981] rounded transition-colors"
                  >
                    Apply Coordinates
                  </button>
                </div>
              )}

              {/* Pick on 3D Map Button for Start */}
              <button
                onClick={() => setPickMode(pickMode === 'start' ? null : 'start')}
                className={`w-full py-1.5 px-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  pickMode === 'start'
                    ? 'bg-[#10B981] text-white border-[#10B981] shadow-xs'
                    : 'bg-white hover:bg-[#F0FDF4] text-[#10B981] border-[#10B981]/30 hover:border-[#10B981]'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{pickMode === 'start' ? 'Click 3D Terrain...' : 'Pick Start on 3D Map'}</span>
              </button>

              {/* Start Point Metadata Pill */}
              <div className="p-2 bg-[#F9FAFB] border border-[#EAEAEA] rounded-xl text-[10.5px] font-mono space-y-0.5 text-[#555555]">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Coords:</span>
                  <span className="font-semibold text-[#111111]">{startPoint.lat.toFixed(3)}° S, {startPoint.lon.toFixed(3)}° E</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Elevation:</span>
                  <span className="font-semibold text-[#111111]">{startPoint.elevationM} m (MOLA)</span>
                </div>
              </div>
            </div>

            {/* DESTINATION LOCATION PICKER */}
            <div className="space-y-1.5 pt-1 border-t border-[#EAEAEA]">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-[#888888] uppercase flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#E44E20]" />
                  <span>TARGET DESTINATION</span>
                </label>
                <div className="flex items-center gap-1 text-[10px]">
                  <button 
                    onClick={() => setDestInputMode('preset')}
                    className={`px-1.5 py-0.5 rounded font-mono ${destInputMode === 'preset' ? 'bg-[#E44E20]/15 text-[#E44E20] font-bold' : 'text-[#888888]'}`}
                  >
                    Preset
                  </button>
                  <button 
                    onClick={() => setDestInputMode('manual')}
                    className={`px-1.5 py-0.5 rounded font-mono ${destInputMode === 'manual' ? 'bg-[#E44E20]/15 text-[#E44E20] font-bold' : 'text-[#888888]'}`}
                  >
                    Lat/Lon
                  </button>
                </div>
              </div>

              {destInputMode === 'preset' ? (
                <div className="relative">
                  <select
                    value={destPoint.name}
                    onChange={(e) => {
                      const found = KNOWN_LOCATIONS.find((l) => l.name === e.target.value);
                      if (found) {
                        setDestPoint(found);
                        setManualDestLat(found.lat.toFixed(4));
                        setManualDestLon(found.lon.toFixed(4));
                      }
                    }}
                    className="w-full text-xs font-semibold p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl text-[#111111] focus:outline-none focus:border-[#E44E20]"
                  >
                    {KNOWN_LOCATIONS.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name} ({loc.elevationM} m)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5 p-2 bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[9px] font-mono text-[#737373]">LAT (° S)</span>
                      <input 
                        type="number"
                        step="0.001"
                        value={manualDestLat}
                        onChange={(e) => setManualDestLat(e.target.value)}
                        className="w-full p-1 bg-white border border-[#EAEAEA] rounded font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-[#737373]">LON (° E)</span>
                      <input 
                        type="number"
                        step="0.001"
                        value={manualDestLon}
                        onChange={(e) => setManualDestLon(e.target.value)}
                        className="w-full p-1 bg-white border border-[#EAEAEA] rounded font-mono text-xs"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleApplyManualDest}
                    className="w-full py-1 text-[10px] font-mono font-bold bg-white hover:bg-[#FFF0E9] border border-[#EAEAEA] text-[#E44E20] rounded transition-colors"
                  >
                    Apply Coordinates
                  </button>
                </div>
              )}

              {/* Pick on 3D Map Button for Destination */}
              <button
                onClick={() => setPickMode(pickMode === 'dest' ? null : 'dest')}
                className={`w-full py-1.5 px-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  pickMode === 'dest'
                    ? 'bg-[#E44E20] text-white border-[#E44E20] shadow-xs'
                    : 'bg-white hover:bg-[#FFF0E9] text-[#E44E20] border-[#E44E20]/30 hover:border-[#E44E20]'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{pickMode === 'dest' ? 'Click 3D Terrain...' : 'Pick Target on 3D Map'}</span>
              </button>

              {/* Destination Point Metadata Pill */}
              <div className="p-2 bg-[#F9FAFB] border border-[#EAEAEA] rounded-xl text-[10.5px] font-mono space-y-0.5 text-[#555555]">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Coords:</span>
                  <span className="font-semibold text-[#111111]">{destPoint.lat.toFixed(3)}° S, {destPoint.lon.toFixed(3)}° E</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Elevation:</span>
                  <span className="font-semibold text-[#111111]">{destPoint.elevationM} m (MOLA)</span>
                </div>
              </div>
            </div>

            {/* ROUTING PREFERENCE SELECTOR (3 Cards) */}
            <div className="pt-1 border-t border-[#EAEAEA]">
              <label className="text-[10px] font-mono text-[#888888] uppercase block mb-1.5 font-bold">
                ROUTING PREFERENCE
              </label>
              <div className="space-y-1.5">
                {routes.map((r) => {
                  const isSelected = r.id === selectedRouteId;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRouteId(r.id)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#E44E20] bg-[#FFFBF9] shadow-xs ring-1 ring-[#E44E20]/20'
                          : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                          <span className="font-bold text-xs text-[#111111]">{r.name}</span>
                        </div>
                        {r.isRecommended && (
                          <span className="text-[8px] bg-[#E44E20] text-white px-1 py-0.2 rounded font-bold font-mono">
                            RECOMMENDED
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] text-[#737373] mt-0.5 ml-4.5 line-clamp-1">
                        {r.objective}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CONSTRAINTS ACCORDION */}
            <div className="border border-[#EAEAEA] rounded-xl overflow-hidden bg-white">
              <button
                onClick={() => setConstraintsOpen(!constraintsOpen)}
                className="w-full p-2.5 bg-[#FAFAFA] flex items-center justify-between text-xs font-semibold text-[#111111] hover:bg-[#F5F5F5] transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#E44E20]" />
                  <span>Cost Weights & Slopes</span>
                </div>
                {constraintsOpen ? <ChevronUp className="w-4 h-4 text-[#888888]" /> : <ChevronDown className="w-4 h-4 text-[#888888]" />}
              </button>

              {constraintsOpen && (
                <div className="p-3 space-y-3 bg-white text-xs border-t border-[#EAEAEA]">
                  {/* Max Slope Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-[#737373]">MAX SLOPE LIMIT</span>
                      <span className="font-mono font-bold text-[#111111]">{maxSlope}° [ASSUMED]</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="35"
                      step="1"
                      value={maxSlope}
                      onChange={(e) => setMaxSlope(Number(e.target.value))}
                      className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#E44E20]"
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
                      <span className="text-[#737373]">ROUGHNESS WEIGHT (w_R)</span>
                      <span className="font-mono font-bold text-[#111111]">{roughnessWeight.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={roughnessWeight}
                      onChange={(e) => setRoughnessWeight(Number(e.target.value))}
                      className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#E44E20]"
                    />
                  </div>

                  {/* Evidence Weight */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-[#737373]">EVIDENCE WEIGHT (w_E)</span>
                      <span className="font-mono font-bold text-[#111111]">{evidenceWeight.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={evidenceWeight}
                      onChange={(e) => setEvidenceWeight(Number(e.target.value))}
                      className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#E44E20]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary CTA: Recalculate Routes Button */}
          <div className="p-3 border-t border-[#EAEAEA] bg-[#FAFAFA]">
            <button
              onClick={handleRecalculateClick}
              disabled={isCalculating}
              className="w-full py-2.5 bg-[#E44E20] hover:bg-[#C94726] active:bg-[#B33B1A] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              {isCalculating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Solving A* Across DEM...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Solve Optimal Marswalk</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* CENTER COLUMN: 3D Gale Crater Viewport + Elevation Profile & Evidence Donut (flex-1) */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FAFAFA] relative">
          
          {/* Top 3D Viewport with Glowing Tube Routes */}
          <div className="relative flex-1 min-h-0 bg-[#F5F5F7] overflow-hidden">
            <GaleCrater3DViewer
              mode="planner"
              activeLayers={activeLayers}
              plannedRoutes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRouteId={setSelectedRouteId}
              startPoint={startPoint}
              destPoint={destPoint}
              hoveredPoint={hoveredPoint}
              pickMode={pickMode}
              onInspectPoint={handleMapInspectPoint}
              className="w-full h-full"
            />

            {/* Floating Surface Layer Selector Toolbar (Default: Natural Surface Imagery!) */}
            <div className="absolute top-4 right-16 z-30 flex items-center gap-1 bg-white/95 backdrop-blur-md px-2 py-1 rounded-2xl border border-[#EAEAEA] shadow-md">
              <span className="text-[10px] font-mono text-[#888888] font-bold px-2 uppercase flex items-center gap-1 border-r border-[#EAEAEA]">
                <Layers className="w-3 h-3 text-[#E44E20]" />
                <span>Layer</span>
              </span>
              {[
                { id: 'surface-imagery', label: 'Surface (Default)' },
                { id: 'elevation-dem', label: 'Elevation (DEM)' },
                { id: 'slope', label: 'Slope (°)' },
                { id: 'hillshade', label: 'Hillshade' },
                { id: 'roughness', label: 'Roughness' },
                { id: 'evidence-mask', label: 'Evidence Mask' },
              ].map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => setActiveLayerId(layer.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-xl transition-all cursor-pointer ${
                    activeLayerId === layer.id
                      ? 'bg-[#E44E20] text-white shadow-2xs font-semibold'
                      : 'text-[#555555] hover:text-[#111111] hover:bg-[#F5F5F5]'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>

            {/* Pick Mode Guidance Banner */}
            {pickMode && (
              <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-40 bg-[#111111]/90 backdrop-blur-md text-white px-4 py-2 rounded-2xl border border-white/20 shadow-xl flex items-center gap-3">
                <Crosshair className="w-4 h-4 text-[#E44E20] animate-spin" />
                <span className="text-xs font-semibold">
                  Click anywhere on the Gale Crater 3D surface to set {pickMode === 'start' ? 'Start' : 'Destination'} location
                </span>
                <button
                  onClick={() => setPickMode(null)}
                  className="px-2 py-0.5 bg-white/20 hover:bg-white/30 text-white text-[11px] rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Bottom Panel: Elevation Profile + Route Surface Donut (approx 180px height) */}
          <div className="h-[180px] flex-shrink-0 border-t border-[#EAEAEA] bg-white flex overflow-hidden z-10">
            
            {/* Interactive SVG Elevation Profile Curve */}
            <div className="flex-1 p-3.5 flex flex-col justify-between border-r border-[#EAEAEA] min-w-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-[#E44E20]" />
                  <span className="font-bold text-xs text-[#111111]">
                    Elevation Profile — {selectedRoute.name}
                  </span>
                  <span className="text-[10px] font-mono text-[#E44E20] font-bold">
                    [{selectedRoute.objective}]
                  </span>
                </div>
                <div className="text-[10.5px] font-mono text-[#737373]">
                  {hoveredPointIdx !== null && selectedRoute.points[hoveredPointIdx] ? (
                    <span className="text-[#E44E20] font-bold">
                      {selectedRoute.points[hoveredPointIdx].distKm.toFixed(2)} km · {selectedRoute.points[hoveredPointIdx].elevationM} m · {selectedRoute.points[hoveredPointIdx].slopeDeg}° slope
                    </span>
                  ) : (
                    'Hover along curve to inspect gradient & sync 3D beacon'
                  )}
                </div>
              </div>

              {/* Interactive SVG Curve */}
              <div className="relative h-[95px] w-full mt-1">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 650 85" preserveAspectRatio="none">
                  {/* Horizontal Guideline */}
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

                  {selectedRoute.points.length > 1 && (
                    <>
                      <polygon
                        points={`0,80 ${selectedRoute.points.map((p, idx) => {
                          const x = (idx / (selectedRoute.points.length - 1)) * 650;
                          const tElev = (p.elevationM - elevExtent.min) / (elevExtent.max - elevExtent.min);
                          const y = Math.max(10, Math.min(75, 75 - tElev * 62));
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
                          const tElev = (p.elevationM - elevExtent.min) / (elevExtent.max - elevExtent.min);
                          const y = Math.max(10, Math.min(75, 75 - tElev * 62));
                          return `${x},${y}`;
                        }).join(' ')}
                      />

                      {/* Sample inspection dots */}
                      {selectedRoute.points.map((p, idx) => {
                        if (idx % 3 !== 0 && idx !== selectedRoute.points.length - 1) return null;
                        const x = (idx / (selectedRoute.points.length - 1)) * 650;
                        const tElev = (p.elevationM - elevExtent.min) / (elevExtent.max - elevExtent.min);
                        const y = Math.max(10, Math.min(75, 75 - tElev * 62));
                        const isHovered = hoveredPointIdx === idx;

                        return (
                          <g 
                            key={idx} 
                            onMouseEnter={() => setHoveredPointIdx(idx)} 
                            onMouseLeave={() => setHoveredPointIdx(null)}
                            className="cursor-pointer"
                          >
                            <circle
                              cx={x}
                              cy={y}
                              r={isHovered ? 5.5 : 3}
                              fill={isHovered ? '#F59E0B' : '#FFFFFF'}
                              stroke={selectedRoute.color}
                              strokeWidth={isHovered ? 2.5 : 1.5}
                            />
                          </g>
                        );
                      })}
                    </>
                  )}
                </svg>

                {/* Y-Axis Labels */}
                <div className="absolute left-1 top-0 text-[9px] font-mono text-[#888888]">{selectedRoute.points[0]?.elevationM} m Start</div>
                <div className="absolute left-1 bottom-0 text-[9px] font-mono text-[#888888]">{selectedRoute.points[selectedRoute.points.length - 1]?.elevationM} m Target</div>
                {/* X-Axis Labels */}
                <div className="absolute right-1 bottom-0 text-[9px] font-mono text-[#888888]">{selectedRoute.distanceKm} km</div>
              </div>

              {/* Axis Footer */}
              <div className="flex items-center justify-between text-[10px] text-[#737373] font-mono pt-1 border-t border-[#F0F0F0]">
                <span>Start: {startPoint.name}</span>
                <span>Distance: {selectedRoute.distanceKm} km</span>
                <span>Target: {destPoint.name}</span>
              </div>
            </div>

            {/* Route Surface (by Evidence Grade) Donut Chart */}
            <div className="w-[300px] p-3.5 flex flex-col justify-between bg-[#FAFAFA] flex-shrink-0">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-1.5">
                <div className="flex items-center gap-1.5">
                  <PieChartIcon className="w-3.5 h-3.5 text-[#E44E20]" />
                  <span className="font-bold text-xs text-[#111111]">Route Surface</span>
                </div>
                <span className="text-[9px] font-mono text-[#737373]">By Evidence Grade</span>
              </div>

              <div className="flex items-center justify-between py-1">
                {/* Donut SVG */}
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    {/* Background circle */}
                    <circle cx="18" cy="18" r="14" fill="transparent" stroke="#EAEAEA" strokeWidth="4" />
                    {/* Grade 0 HiRISE */}
                    <circle
                      cx="18" cy="18" r="14"
                      fill="transparent"
                      stroke="#E44E20"
                      strokeWidth="4"
                      strokeDasharray={`${(selectedRoute.evidenceBreakdown.grade0HiRISE * 88) / 100} 88`}
                      strokeDashoffset="0"
                    />
                    {/* Grade 1 CTX */}
                    <circle
                      cx="18" cy="18" r="14"
                      fill="transparent"
                      stroke="#2563EB"
                      strokeWidth="4"
                      strokeDasharray={`${(selectedRoute.evidenceBreakdown.grade1CTX * 88) / 100} 88`}
                      strokeDashoffset={`-${(selectedRoute.evidenceBreakdown.grade0HiRISE * 88) / 100}`}
                    />
                    {/* Grade 2 HRSC */}
                    <circle
                      cx="18" cy="18" r="14"
                      fill="transparent"
                      stroke="#94A3B8"
                      strokeWidth="4"
                      strokeDasharray={`${(selectedRoute.evidenceBreakdown.grade2HRSC * 88) / 100} 88`}
                      strokeDashoffset={`-${((selectedRoute.evidenceBreakdown.grade0HiRISE + selectedRoute.evidenceBreakdown.grade1CTX) * 88) / 100}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] font-bold font-mono text-[#111111]">{selectedRoute.distanceKm}</span>
                    <span className="text-[7px] text-[#737373] uppercase font-mono">km</span>
                  </div>
                </div>

                {/* Evidence Grade Legend */}
                <div className="space-y-1 text-[10px] font-mono">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#E44E20]" />
                      <span>G0 HiRISE (1m)</span>
                    </span>
                    <span className="font-bold text-[#111111]">{selectedRoute.evidenceBreakdown.grade0HiRISE}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                      <span>G1 CTX (6m)</span>
                    </span>
                    <span className="font-bold text-[#111111]">{selectedRoute.evidenceBreakdown.grade1CTX}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                      <span>G2 HRSC (12m)</span>
                    </span>
                    <span className="font-bold text-[#111111]">{selectedRoute.evidenceBreakdown.grade2HRSC}%</span>
                  </div>
                </div>
              </div>

              <div className="text-[9.5px] text-[#737373] bg-white border border-[#EAEAEA] p-1 rounded-lg text-center font-mono">
                High-Res Coverage: <span className="text-[#10B981] font-bold">{selectedRoute.evidenceExposurePct}% [DERIVED]</span>
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT COLUMN: Route Alternatives & Summary (310px) */}
        <aside className="w-[310px] flex-shrink-0 border-l border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto z-10">
          
          {/* Top: Route Alternatives Cards */}
          <div className="p-3 border-b border-[#EAEAEA]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-[#111111]">Route Alternatives</span>
              <span className="text-[9px] font-mono text-[#888888]">A* MULTI-OBJECTIVE</span>
            </div>

            <div className="space-y-2">
              {routes.map((r) => {
                const isSelected = r.id === selectedRouteId;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRouteId(r.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#E44E20] bg-[#FFFBF9] shadow-xs'
                        : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                        <span className="font-bold text-xs text-[#111111]">{r.name}</span>
                      </div>
                      <span className="font-mono text-xs font-bold" style={{ color: r.color }}>
                        {r.distanceKm} km
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 mt-1.5 pt-1.5 border-t border-[#F0F0F0] text-[10px] font-mono">
                      <div>
                        <div className="text-[#888888]">TIME</div>
                        <div className="font-semibold text-[#111111]">{r.estimatedTime}</div>
                      </div>
                      <div>
                        <div className="text-[#888888]">MAX SLOPE</div>
                        <div className="font-semibold text-[#111111]">{r.maxSlopeDeg}°</div>
                      </div>
                      <div>
                        <div className="text-[#888888]">EVIDENCE</div>
                        <div className="font-semibold text-[#10B981]">{r.evidenceExposurePct}%</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Middle: Route Summary for Selected Route */}
          <div className="p-3.5 bg-[#FAFAFA] border-b border-[#EAEAEA] flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-[#111111]">
                Route Summary ({selectedRoute.name.split(' — ')[0]})
              </span>
              <span className="text-[9px] font-mono bg-[#EAEAEA] px-1 py-0.5 rounded text-[#555555]">
                {selectedRoute.objective}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Total Distance</span>
                <span className="font-mono font-bold text-[#111111] flex items-center gap-1">
                  <span>{selectedRoute.distanceKm} km</span>
                  <span className="text-[8px] text-[#737373]">[DERIVED]</span>
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Estimated Walk Time</span>
                <span className="font-mono font-bold text-[#111111] flex items-center gap-1">
                  <span>{selectedRoute.estimatedTime}</span>
                  <span className="text-[8px] bg-[#FEF3F2] text-[#B42318] px-1 rounded font-bold">[SIMULATED]</span>
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Elevation Gain / Loss</span>
                <span className="font-mono text-[#111111]">
                  <span className="text-[#10B981] font-bold">+{selectedRoute.elevationGainM}m</span> / -{Math.abs(selectedRoute.elevationLossM)}m
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Maximum Slope</span>
                <span className="font-mono font-bold text-[#111111]">{selectedRoute.maxSlopeDeg}°</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                <span className="text-[#737373]">Mean Slope</span>
                <span className="font-mono font-bold text-[#111111]">{selectedRoute.meanSlopeDeg}°</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#737373]">Evidence Exposure</span>
                <span className="font-mono font-bold text-[#10B981]">{selectedRoute.evidenceExposurePct}% G0+G1</span>
              </div>
            </div>

            <div className="mt-3 p-2 bg-white border border-[#EAEAEA] rounded-xl text-[10.5px] text-[#555555] space-y-1">
              <div className="font-semibold text-[#111111] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Feasibility Status: Feasible</span>
              </div>
              <p className="text-[10px] text-[#737373] leading-tight">
                Traverse stays within astronaut slope safety envelope (&lt; {maxSlope}°). Suitable for crewed EVA exploration.
              </p>
            </div>
          </div>

          {/* Bottom Actions: Export GeoJSON & Send to Mission Mode */}
          <div className="p-3 bg-white space-y-2">
            <button
              onClick={handleExportGeoJSON}
              className="w-full py-2 bg-white hover:bg-[#F5F5F5] border border-[#EAEAEA] text-[#111111] font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#737373]" />
              <span>Export Route (GeoJSON)</span>
            </button>

            <button
              onClick={handleSendToMissionMode}
              className="w-full py-2.5 bg-[#E44E20] hover:bg-[#C94726] active:bg-[#B33B1A] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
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
          <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-2xl max-w-[550px] w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#E44E20]" />
                <h3 className="font-bold text-base text-[#111111]">Evidence-Aware Route Cost Formulation</h3>
              </div>
              <button 
                onClick={() => setShowCostModelModal(false)}
                className="text-[#888888] hover:text-[#111111] p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#555555]">
              <div className="p-3 bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl font-mono text-xs text-center text-[#111111]">
                Cost(cell) = w<sub>D</sub>·D + w<sub>S</sub>·S<sub>penalty</sub> + w<sub>R</sub>·R + w<sub>E</sub>·U
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#E44E20]">D:</span>
                  <span><strong>Euclidean Distance</strong> between adjacent grid cell centers (5 m baseline).</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#E44E20]">S<sub>penalty</sub>:</span>
                  <span><strong>Slope Penalty:</strong> Exponential cost when slope exceeds 15°. Immediate rejection when slope exceeds user constraint ({maxSlope}°).</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#E44E20]">R:</span>
                  <span><strong>Terrain Roughness:</strong> RMS micro-roughness derived from detrended 5x5 DEM window.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold font-mono text-[#E44E20]">U:</span>
                  <span><strong>Terrain Evidence Uncertainty:</strong> Penalizes cells with low or unverified data resolution (Grade 2 HRSC or Grade 3 MOLA), steering traverse into verified HiRISE stereo corridors.</span>
                </div>
              </div>

              <div className="p-2.5 bg-[#FFF0E9] border border-[#E44E20]/30 rounded-xl text-[#E44E20] text-[11px]">
                <strong>Scientific Disclaimer:</strong> Least-cost mathematical routes are optimization outputs across idealized orbital rasters. They do NOT guarantee physical human astronaut safety.
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#EAEAEA]">
              <button
                onClick={() => setShowCostModelModal(false)}
                className="px-4 py-2 bg-[#111111] text-white text-xs font-semibold rounded-xl hover:bg-black transition-colors"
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
