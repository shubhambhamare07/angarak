import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from '../components/Navbar';
import { GaleCrater3DViewer, MissionTelemetryData } from '../features/terrain/GaleCrater3DViewer';
import { generatePlannedRoutes, PlannedRoute, SCIENCE_TARGETS } from '../data/galeScienceData';
import { 
  Play, 
  Pause, 
  Clock, 
  Mountain, 
  Navigation, 
  Crosshair, 
  Thermometer, 
  Gauge, 
  Radio, 
  Wind, 
  Sun, 
  CheckCircle2, 
  ChevronRight, 
  Camera, 
  Eye, 
  Glasses, 
  Footprints, 
  Layers, 
  TrendingUp, 
  X,
  AlertTriangle,
  UserCheck,
  Zap,
  Activity,
  HeartPulse,
  Compass
} from 'lucide-react';

export const MissionPage: React.FC = () => {
  const allRoutes = useMemo(() => generatePlannedRoutes(), []);
  const [customPlannedRoute, setCustomPlannedRoute] = useState<PlannedRoute | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<'route-a' | 'route-b' | 'route-c'>('route-c');

  // Check localStorage for active route passed from Mission Planner
  useEffect(() => {
    try {
      const stored = localStorage.getItem('angarak_active_mission_route');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.route) {
          setCustomPlannedRoute(parsed.route);
          if (parsed.route.id) setSelectedRouteId(parsed.route.id);
        }
      }
    } catch (e) {
      console.warn('Could not read stored mission route', e);
    }
  }, []);

  const selectedRoute = customPlannedRoute || allRoutes.find((r) => r.id === selectedRouteId) || allRoutes[2];

  // Simulation & Exploration mode state
  const [isMissionPlaying, setIsMissionPlaying] = useState<boolean>(false);
  const [missionProgress, setMissionProgress] = useState<number>(0.53); // Matches 6.8 km / 12.9 km (53%)
  const [viewMode, setViewMode] = useState<'third-person' | 'first-person' | 'follow-route'>('third-person');
  const [explorationMode, setExplorationMode] = useState<'route' | 'free'>('route');
  const [selectedLayer, setSelectedLayer] = useState<string>('surface-imagery');

  // Overlays
  const [showRoute, setShowRoute] = useState<boolean>(true);
  const [showEvidenceMask, setShowEvidenceMask] = useState<boolean>(false);
  const [showSlopeMap, setShowSlopeMap] = useState<boolean>(false);
  const [showScienceTargets, setShowScienceTargets] = useState<boolean>(true);

  // Synchronized layer selection
  const handleSelectLayer = (id: string) => {
    setSelectedLayer(id);
    setShowEvidenceMask(id === 'evidence-mask');
    setShowSlopeMap(id === 'slope');
  };

  // Live telemetry broadcast from GaleCrater3DViewer
  const [liveTelemetry, setLiveTelemetry] = useState<MissionTelemetryData | null>(null);

  // Astronaut Life-Support Model Simulation (HIDH Baseline)
  const [oxygenPct, setOxygenPct] = useState<number>(98.4);
  const [batteryPct, setBatteryPct] = useState<number>(94.2);
  const [suitPressureKpa, setSuitPressureKpa] = useState<number>(29.6); // 29.6 kPa pure O2 standard EVA
  const [heartRateBpm, setHeartRateBpm] = useState<number>(76);

  // Life support consumption loop
  useEffect(() => {
    const timer = setInterval(() => {
      const isMoving = liveTelemetry?.isMoving || isMissionPlaying;
      const isSprinting = liveTelemetry?.isSprinting;

      setOxygenPct((prev) => {
        const rate = isSprinting ? 0.045 : isMoving ? 0.018 : 0.004;
        return Math.max(12.0, Number((prev - rate).toFixed(3)));
      });

      setBatteryPct((prev) => {
        const rate = isSprinting ? 0.035 : isMoving ? 0.015 : 0.005;
        return Math.max(8.0, Number((prev - rate).toFixed(3)));
      });

      setHeartRateBpm(() => {
        if (isSprinting) return 132 + Math.floor(Math.random() * 6);
        if (isMoving) return 96 + Math.floor(Math.random() * 6);
        return 74 + Math.floor(Math.random() * 4);
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [liveTelemetry?.isMoving, liveTelemetry?.isSprinting, isMissionPlaying]);

  // Observation Capture Modal
  const [captureModalOpen, setCaptureModalOpen] = useState<boolean>(false);
  const [activeTargetName, setActiveTargetName] = useState<string>('Pahrump Hills Basal Outcrop');
  const [sampleNote, setSampleNote] = useState<string>('Hematite-bearing bedrock outcrop inspected with hand lens and Raman spectrometer.');
  const [capturedSamples, setCapturedSamples] = useState<string[]>(['SAMPLE-GALE-01', 'SAMPLE-GALE-02']);

  // Simulation auto-walk loop along route
  useEffect(() => {
    if (!isMissionPlaying) return;

    const interval = setInterval(() => {
      setMissionProgress((prev) => {
        const next = prev + 0.0015;
        if (next >= 1.0) {
          setIsMissionPlaying(false);
          return 1.0;
        }
        return next;
      });
    }, 60);

    return () => clearInterval(interval);
  }, [isMissionPlaying]);

  // Active terrain layers dynamically mapped to 3D shaders
  const activeLayers = useMemo(() => ({
    'surface-imagery': selectedLayer === 'surface-imagery',
    'elevation-dem': selectedLayer === 'elevation-dem',
    'slope': selectedLayer === 'slope' || showSlopeMap,
    'hillshade': selectedLayer === 'hillshade',
    'roughness': selectedLayer === 'roughness',
    'evidence-mask': selectedLayer === 'evidence-mask' || showEvidenceMask,
    'curiosity-traverse': false,
  }), [selectedLayer, showSlopeMap, showEvidenceMask]);

  // Telemetry values derived live from character location
  const currentLat = liveTelemetry ? liveTelemetry.lat : -4.685;
  const currentLon = liveTelemetry ? liveTelemetry.lon : 137.382;
  const elevationCurrent = liveTelemetry ? liveTelemetry.elevationM : Math.round(-3980 + missionProgress * (-4350 - -3980) + 120);
  const currentSlope = liveTelemetry ? liveTelemetry.slopeDeg : 12.4;
  const currentRoughness = liveTelemetry ? liveTelemetry.roughness : 0.18;
  const currentEvidenceGrade = liveTelemetry ? liveTelemetry.evidenceGrade : 'Grade 0: HiRISE Stereo (1.0 m/px)';
  const distanceCovered = liveTelemetry ? liveTelemetry.distanceWalked : Number((missionProgress * selectedRoute.distanceKm).toFixed(1));
  const currentHeading = liveTelemetry ? liveTelemetry.heading : 32;

  // Temperature & pressure dynamically calculated based on altitude
  const surfaceTemp = Math.round(-62 - (elevationCurrent + 4000) * 0.005);
  const atmPressure = Math.round(610 * Math.exp(-elevationCurrent / 11100));

  const handleCaptureSample = () => {
    const newId = `SAMPLE-GALE-0${capturedSamples.length + 1}`;
    setCapturedSamples([...capturedSamples, newId]);
    setCaptureModalOpen(false);
  };

  const handleOpenTargetCapture = (targetName: string) => {
    setActiveTargetName(targetName);
    setCaptureModalOpen(true);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-white text-[#111111] antialiased select-none font-sans">
      {/* 1. Global Apple-style Top Navigation Header */}
      <Navbar />

      {/* 2. Compact Screen Sub-Header */}
      <section className="h-[64px] border-b border-[#EAEAEA] bg-white px-6 flex items-center justify-between shrink-0 z-20">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <span className="w-4 h-[2px] bg-[#C94726]" />
            <span className="text-[10px] font-bold tracking-widest text-[#C94726] uppercase font-mono">
              ASTRONAUT MISSION MODE
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[17px] font-extrabold text-[#111111] tracking-tight leading-tight">
              Astronaut Mission Mode
            </h1>
            <span className="text-[11.5px] text-[#737373] hidden xl:inline">
              Experience a crewed Marswalk on the planned route with real-time telemetry, 3D astronaut avatar, and environmental conditions using NASA data from Gale Crater.
            </span>
          </div>
        </div>

        {/* Header Telemetry Pills */}
        <div className="flex items-center gap-2">
          {/* EVA Identification */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <div className="w-5 h-5 rounded-lg bg-[#FCE9E2] flex items-center justify-center text-[#C94726]">
              <Footprints className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11.5px] font-bold text-[#111111] leading-none">EVA-01: Gale Crater</span>
              <span className="text-[9.5px] text-[#737373] font-medium leading-tight">Crewed Exploration (Simulated)</span>
            </div>
          </div>

          {/* Route Distance */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Navigation className="w-3.5 h-3.5 text-[#C94726]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Route (Balanced)</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">{selectedRoute.distanceKm} km</span>
            </div>
          </div>

          {/* Est. Duration */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-[#737373]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Est. Duration</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">~ 5 h 27 min</span>
            </div>
          </div>

          {/* Elevation Gain */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Mountain className="w-3.5 h-3.5 text-[#C94726]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Elevation Gain</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">+{selectedRoute.elevationGainM} m</span>
            </div>
          </div>

          {/* Evidence Exposure */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Crosshair className="w-3.5 h-3.5 text-[#34A853]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Evidence Exposure</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">{selectedRoute.evidenceExposurePct}% (G0–G1)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Workspace Grid */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4 bg-[#F8F9FA]">
        {/* Left Column: Mission Setup (w-[315px]) */}
        <div className="w-[315px] bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col justify-between shrink-0 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-3.5">
            {/* Header */}
            <div className="flex items-center gap-2 border-b border-[#F0F0F0] pb-2.5">
              <UserCheck className="w-4 h-4 text-[#C94726]" />
              <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Mission Setup</h2>
            </div>

            {/* Selected Route Dropdown */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#111111]">Selected Route</label>
              <div className="relative">
                <select
                  value={selectedRouteId}
                  onChange={(e) => setSelectedRouteId(e.target.value as any)}
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] text-[12px] font-semibold text-[#111111] rounded-xl px-3 py-2 appearance-none focus:outline-none focus:ring-1 focus:ring-[#C94726] cursor-pointer"
                >
                  <option value="route-c">Route C — Balanced (12.9 km)</option>
                  <option value="route-a">Route A — Shortest (10.4 km)</option>
                  <option value="route-b">Route B — Lower Slope (14.8 km)</option>
                </select>
                <div className="absolute right-3 top-2.5 pointer-events-none text-[#737373]">
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>

            {/* Astronaut Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#111111]">Astronaut</label>
              <div className="flex items-center justify-between p-2 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#EAEAEA] bg-white flex items-center justify-center">
                    <img 
                      src="/images/foreground-astronaut-rover.png" 
                      alt="Astronaut Avatar" 
                      className="w-full h-full object-cover scale-150" 
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[12px] font-bold text-[#111111]">EVA Crew–01</span>
                    <span className="text-[10px] text-[#737373]">Surface Exploration</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#737373] rotate-90" />
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#111111]">View Mode</label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => setViewMode('third-person')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                    viewMode === 'third-person'
                      ? 'bg-[#C94726] border-[#C94726] text-white shadow-2xs'
                      : 'bg-[#FAFAFA] border-[#EAEAEA] text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  <Footprints className="w-4 h-4" />
                  <span className="text-[10px] font-bold">Third Person</span>
                </button>

                <button
                  onClick={() => setViewMode('first-person')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                    viewMode === 'first-person'
                      ? 'bg-[#C94726] border-[#C94726] text-white shadow-2xs'
                      : 'bg-[#FAFAFA] border-[#EAEAEA] text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  <Glasses className="w-4 h-4" />
                  <span className="text-[10px] font-bold">First Person</span>
                </button>

                <button
                  onClick={() => setViewMode('follow-route')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                    viewMode === 'follow-route'
                      ? 'bg-[#C94726] border-[#C94726] text-white shadow-2xs'
                      : 'bg-[#FAFAFA] border-[#EAEAEA] text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  <Navigation className="w-4 h-4" />
                  <span className="text-[10px] font-bold">Follow Route</span>
                </button>
              </div>
            </div>

            {/* Exploration Mode Switcher */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-[#F5F5F5]">
              <label className="text-[11px] font-bold text-[#111111]">Navigation Mode</label>
              <div className="grid grid-cols-2 gap-1.5 bg-[#FAFAFA] p-1 rounded-xl border border-[#EAEAEA]">
                <button
                  onClick={() => { setExplorationMode('route'); setShowRoute(true); }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    explorationMode === 'route'
                      ? 'bg-[#C94726] text-white shadow-2xs'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Follow Route
                </button>
                <button
                  onClick={() => { setExplorationMode('free'); setShowRoute(false); }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    explorationMode === 'free'
                      ? 'bg-[#C94726] text-white shadow-2xs'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Free Explore (WASD)
                </button>
              </div>
            </div>

            {/* Overlays */}
            <div className="flex flex-col gap-2 pt-2 border-t border-[#F5F5F5]">
              <span className="text-[11px] font-bold text-[#111111]">Overlays</span>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <Navigation className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Mission Route</span>
                </div>
                <button
                  onClick={() => setShowRoute(!showRoute)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    showRoute ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                    showRoute ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Terrain Evidence Mask</span>
                </div>
                <button
                  onClick={() => {
                    const next = !showEvidenceMask;
                    setShowEvidenceMask(next);
                    if (next) {
                      setSelectedLayer('evidence-mask');
                      setShowSlopeMap(false);
                    } else if (selectedLayer === 'evidence-mask') {
                      setSelectedLayer('surface-imagery');
                    }
                  }}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    showEvidenceMask ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                    showEvidenceMask ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <Mountain className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Slope Map</span>
                </div>
                <button
                  onClick={() => {
                    const next = !showSlopeMap;
                    setShowSlopeMap(next);
                    if (next) {
                      setSelectedLayer('slope');
                      setShowEvidenceMask(false);
                    } else if (selectedLayer === 'slope') {
                      setSelectedLayer('surface-imagery');
                    }
                  }}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    showSlopeMap ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                    showSlopeMap ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Science Targets</span>
                </div>
                <button
                  onClick={() => setShowScienceTargets(!showScienceTargets)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    showScienceTargets ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                    showScienceTargets ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action Button: Start Mission */}
          <div className="pt-2">
            <button
              onClick={() => {
                if (!isMissionPlaying && missionProgress >= 0.98) {
                  setMissionProgress(0);
                }
                setIsMissionPlaying(!isMissionPlaying);
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#C94726] hover:bg-[#B33B1D] text-white text-[13px] font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md cursor-pointer"
            >
              {isMissionPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  Pause Mission
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  Start Mission
                </>
              )}
            </button>
          </div>
        </div>

        {/* Center Column: 3D Marswalk Simulation Viewport */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div className="flex-1 bg-white rounded-2xl border border-[#EAEAEA] shadow-xs relative overflow-hidden flex flex-col">
            <GaleCrater3DViewer
              mode="mission"
              explorationMode={explorationMode}
              activeLayers={activeLayers}
              layerOpacity={{
                'surface-imagery': 100,
                'elevation-dem': 95,
                'slope': 90,
                'hillshade': 80,
                'roughness': 85,
                'evidence-mask': 85,
              }}
              missionRoute={selectedRoute}
              missionProgress={missionProgress}
              onMissionProgressChange={(prog) => setMissionProgress(prog)}
              viewMode={viewMode}
              isMissionPlaying={isMissionPlaying}
              showRouteOverlay={showRoute}
              showEvidenceOverlay={showEvidenceMask}
              scienceTargets={showScienceTargets ? SCIENCE_TARGETS : []}
              onMissionTelemetryUpdate={(data) => setLiveTelemetry(data)}
              onTargetClick={handleOpenTargetCapture}
              className="w-full h-full"
            />

            {/* Floating Surface Layer Selector */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-1 border border-[#EAEAEA] shadow-md flex items-center gap-1">
                {[
                  { id: 'surface-imagery', label: 'Surface Imagery' },
                  { id: 'elevation-dem', label: 'Elevation DEM' },
                  { id: 'slope', label: 'Slope Map' },
                  { id: 'hillshade', label: 'Hillshade' },
                  { id: 'roughness', label: 'Roughness' },
                  { id: 'evidence-mask', label: 'Evidence Mask' },
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => handleSelectLayer(l.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      selectedLayer === l.id
                        ? 'bg-[#C94726] text-white shadow-2xs'
                        : 'text-[#666666] hover:text-[#111111] hover:bg-[#FAFAFA]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Analytics Strip: 4 Cards */}
          <div className="h-[148px] shrink-0 grid grid-cols-4 gap-3">
            {/* Card 1: Mission Progress */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="text-[12px] font-bold text-[#111111]">Mission Progress</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#F0F0F0" strokeWidth="4" />
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="#C94726"
                      strokeWidth="4"
                      strokeDasharray="88 88"
                      strokeDashoffset={88 - 88 * missionProgress}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-[11px] font-black font-mono text-[#111111]">
                    {Math.round(missionProgress * 100)}%
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[12px] font-bold text-[#111111] font-mono">
                    {distanceCovered} km / {selectedRoute.distanceKm} km
                  </span>
                  <span className="text-[9.5px] text-[#737373]">Distance Covered</span>
                </div>
              </div>
            </div>

            {/* Card 2: Terrain & Safety */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="text-[12px] font-bold text-[#111111]">Terrain & Safety</span>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#34A853] flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <span className="text-[11px] text-[#111111]">
                    Slope: <strong className="font-mono">{currentSlope.toFixed(1)}°</strong> (Nominal)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#34A853] flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <span className="text-[11px] text-[#111111]">
                    Roughness: <strong className="font-mono">{currentRoughness.toFixed(2)}</strong> (&lt; 0.25)
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Evidence Along Route */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="text-[12px] font-bold text-[#111111]">Current Evidence</span>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#34A853]" />
                  <span className="text-[11px] font-bold text-[#111111] line-clamp-1">{currentEvidenceGrade}</span>
                </div>
                {/* Horizontal Multi-color Bar */}
                <div className="w-full h-2 rounded-full overflow-hidden flex bg-[#F0F0F0]">
                  <div className="h-full bg-[#34D399]" style={{ width: '52%' }} title="Grade 0: HiRISE (52%)" />
                  <div className="h-full bg-[#FBBF24]" style={{ width: '37%' }} title="Grade 1: CTX (37%)" />
                  <div className="h-full bg-[#F97316]" style={{ width: '11%' }} title="Grade 2: HRSC (11%)" />
                </div>
                <div className="flex items-center justify-between text-[9.5px] text-[#737373]">
                  <span>G0: 52%</span>
                  <span>G1: 37%</span>
                  <span>G2: 11%</span>
                </div>
              </div>
            </div>

            {/* Card 4: Mission Status */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34A853]" />
                <span className="text-[12px] font-bold text-[#111111]">Mission Status</span>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#34A853] flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <span className="text-[11px] text-[#111111]">Route within safety limits</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#34A853] flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <span className="text-[11px] text-[#111111]">Environment stable</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Telemetry & Next Target (w-[315px]) */}
        <div className="w-[315px] flex flex-col gap-3 shrink-0 overflow-y-auto custom-scrollbar">
          {/* Card 1: Mission Telemetry */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-2">
              <div className="flex items-center gap-2">
                <Radio className="w-3.5 h-3.5 text-[#C94726]" />
                <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Mission Telemetry</h2>
              </div>
              <span className="flex items-center gap-1 text-[9.5px] font-bold text-[#34A853] bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                Nominal
              </span>
            </div>

            <div className="flex flex-col gap-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Compass className="w-3 h-3 text-[#C94726]" />
                  Coordinates
                </span>
                <span className="font-mono font-bold text-[#111111]">{currentLat.toFixed(4)}° S, {currentLon.toFixed(4)}° E</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Mountain className="w-3 h-3 text-[#C94726]" />
                  MOLA Elevation
                </span>
                <span className="font-mono font-bold text-[#111111]">{elevationCurrent} m</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Thermometer className="w-3 h-3 text-[#C94726]" />
                  Surface Temp.
                </span>
                <span className="font-mono font-bold text-[#111111]">~ {surfaceTemp} °C</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Gauge className="w-3 h-3 text-[#C94726]" />
                  Atmospheric Pressure
                </span>
                <span className="font-mono font-bold text-[#111111]">~ {atmPressure} Pa</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Radio className="w-3 h-3 text-[#C94726]" />
                  Radiation (RAD)
                </span>
                <span className="font-mono font-bold text-[#111111]">0.21 mSv / day</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Wind className="w-3 h-3 text-[#C94726]" />
                  Wind Speed
                </span>
                <span className="font-mono font-bold text-[#111111]">~ 5.4 m/s</span>
              </div>
            </div>
          </div>

          {/* Card 2: Life Support Systems (HIDH Model) */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-[#C94726]" />
                <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Life Support</h2>
              </div>
              <span className="text-[9px] font-mono text-[#737373] bg-[#FAFAFA] px-1.5 py-0.5 rounded border border-[#EAEAEA]">
                [SIMULATED HIDH MODEL]
              </span>
            </div>

            {/* Oxygen Gauge */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#666666] font-medium flex items-center gap-1">
                  <Wind className="w-3 h-3 text-[#34A853]" />
                  O2 Reserve
                </span>
                <span className="font-mono font-bold text-[#111111]">{oxygenPct.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#F0F0F0] overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${oxygenPct > 50 ? 'bg-[#34A853]' : oxygenPct > 25 ? 'bg-[#FBBF24]' : 'bg-[#EF4444]'}`} 
                  style={{ width: `${oxygenPct}%` }}
                />
              </div>
            </div>

            {/* Suit Battery Gauge */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#666666] font-medium flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#F59E0B]" />
                  Suit Battery
                </span>
                <span className="font-mono font-bold text-[#111111]">{batteryPct.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#F0F0F0] overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${batteryPct > 40 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'}`} 
                  style={{ width: `${batteryPct}%` }}
                />
              </div>
            </div>

            {/* Suit Pressure & Heart Rate */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#F5F5F5] text-center">
              <div className="bg-[#FAFAFA] p-2 rounded-xl border border-[#EAEAEA]">
                <span className="text-[9.5px] text-[#737373] block">Suit Pure O2</span>
                <span className="text-[12px] font-bold font-mono text-[#111111]">{suitPressureKpa} kPa</span>
              </div>
              <div className="bg-[#FAFAFA] p-2 rounded-xl border border-[#EAEAEA]">
                <span className="text-[9.5px] text-[#737373] block flex items-center justify-center gap-1">
                  <HeartPulse className="w-2.5 h-2.5 text-[#C94726]" />
                  Heart Rate
                </span>
                <span className="text-[12px] font-bold font-mono text-[#111111]">{heartRateBpm} bpm</span>
              </div>
            </div>
          </div>

          {/* Card 3: Next Target */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col justify-between">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-3.5 h-3.5 text-[#C94726]" />
                  <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Active Target</h2>
                </div>
                {liveTelemetry?.nearestTarget && (
                  <span className="text-[9.5px] font-bold text-[#34A853] bg-[#E6F4EA] px-2 py-0.5 rounded-full animate-pulse">
                    In Range (&lt; 2 km)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA]">
                <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0 border border-[#EAEAEA]">
                  <img src="/images/gale-crater-aerial.png" alt="Science Target" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[12px] font-bold text-[#111111] truncate">
                    {liveTelemetry?.nearestTarget ? liveTelemetry.nearestTarget.name : activeTargetName}
                  </span>
                  <span className="text-[9.5px] text-[#737373] font-mono">
                    {liveTelemetry?.nearestTarget ? `Sol ${liveTelemetry.nearestTarget.sol} • Verified Outcrop` : 'Sol ~ 2,979 • Outcrop Ahead'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setCaptureModalOpen(true)}
                className="w-full py-2.5 px-3 rounded-xl border border-[#C94726] text-[#C94726] hover:bg-[#FDF2EE] text-[12px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                Capture Field Observation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Astronaut Observation Capture Modal */}
      {captureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-[#EAEAEA] shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#C94726]" />
                <h3 className="text-[16px] font-bold text-[#111111]">
                  Field Observation & Sample Capture
                </h3>
              </div>
              <button
                onClick={() => setCaptureModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#737373] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-[12px]">
              <div>
                <label className="text-[11px] font-bold text-[#111111]">Target Feature</label>
                <div className="p-2.5 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] font-semibold text-[12px] text-[#111111]">
                  {activeTargetName}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#111111]">Surface Coordinates & Telemetry</label>
                <div className="p-2.5 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] font-mono text-[11px] text-[#111111]">
                  Lat: {currentLat.toFixed(4)}° S | Lon: {currentLon.toFixed(4)}° E | Elevation: {elevationCurrent} m | Local Slope: {currentSlope.toFixed(1)}°
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#111111]">Sample Log Notes</label>
                <textarea
                  value={sampleNote}
                  onChange={(e) => setSampleNote(e.target.value)}
                  rows={3}
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] text-[11.5px] text-[#111111] focus:ring-1 focus:ring-[#C94726] focus:outline-none"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#FDF2EE] border border-[#F2C0B0] text-[11px] text-[#C94726]">
                <strong>[SIMULATED MISSION LOG]</strong> Recorded under simulated EVA-01 walk-back protocols with authentic USGS terrain slope validation.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F0F0F0]">
              <button
                onClick={() => setCaptureModalOpen(false)}
                className="px-4 py-2 rounded-xl text-[#666666] hover:bg-[#FAFAFA] text-[12px] font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCaptureSample}
                className="px-4 py-2 rounded-xl bg-[#C94726] hover:bg-[#B33B1D] text-white text-[12px] font-bold flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Save Sample Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

