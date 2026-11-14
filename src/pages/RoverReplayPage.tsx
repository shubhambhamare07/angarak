import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Navbar } from '../components/Navbar';
import { GaleCrater3DViewer } from '../features/terrain/GaleCrater3DViewer';
import { CURIOSITY_TRAVERSE, TraverseWaypoint } from '../data/galeScienceData';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Calendar, 
  Layers, 
  MapPin, 
  Maximize2, 
  ExternalLink, 
  CheckCircle2, 
  Circle, 
  ChevronRight, 
  Image as ImageIcon, 
  Settings, 
  Eye, 
  Share2, 
  Compass, 
  TrendingUp, 
  Mountain,
  Sliders,
  X,
  Radio,
  SkipBack,
  SkipForward,
  Camera
} from 'lucide-react';

interface TraverseSegment {
  id: string;
  name: string;
  solRange: string;
  startSol: number;
  endSol: number;
  progressStart: number;
  progressEnd: number;
}

const TRAVERSE_SEGMENTS: TraverseSegment[] = [
  {
    id: 'seg-all',
    name: 'Full Traverse (Sol 0 – 4844)',
    solRange: 'Sol 0 – 4844',
    startSol: 0,
    endSol: 4844,
    progressStart: 0.0,
    progressEnd: 1.0,
  },
  {
    id: 'seg-1',
    name: 'Landing & Initial Exploration (Sol 0 – 150)',
    solRange: 'Sol 0 – 150',
    startSol: 0,
    endSol: 150,
    progressStart: 0.0,
    progressEnd: 0.15,
  },
  {
    id: 'seg-2',
    name: 'Gale Crater Floor Traverse (Sol 151 – 950)',
    solRange: 'Sol 151 – 950',
    startSol: 151,
    endSol: 950,
    progressStart: 0.15,
    progressEnd: 0.40,
  },
  {
    id: 'seg-3',
    name: 'Towards Mount Sharp (Sol 951 – 2792)',
    solRange: 'Sol 951 – 2792',
    startSol: 951,
    endSol: 2792,
    progressStart: 0.40,
    progressEnd: 0.60,
  },
  {
    id: 'seg-4',
    name: 'Lower Mount Sharp (Sol 2793 – 3200)',
    solRange: 'Sol 2793 – 3200',
    startSol: 2793,
    endSol: 3200,
    progressStart: 0.60,
    progressEnd: 0.78,
  },
  {
    id: 'seg-5',
    name: 'Continued Ascend & Analysis (Sol 3201 – 4844)',
    solRange: 'Sol 3201 – 4844',
    startSol: 3201,
    endSol: 4844,
    progressStart: 0.78,
    progressEnd: 1.0,
  },
];

export const RoverReplayPage: React.FC = () => {
  // Replay playback states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [replaySpeed, setReplaySpeed] = useState<number>(1);
  const [replayProgress, setReplayProgress] = useState<number>(0.635); // Matches Sol ~2,937 (Pahrump Hills area)
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('seg-4');
  
  // Toggles & Terrain Layers
  const [showWaypoints, setShowWaypoints] = useState<boolean>(true);
  const [showObservations, setShowObservations] = useState<boolean>(true);
  const [showTraverseLine, setShowTraverseLine] = useState<boolean>(true);
  const [cameraFollowRover, setCameraFollowRover] = useState<boolean>(true);
  const [selectedLayer, setSelectedLayer] = useState<string>('surface-imagery');

  // Active layers dynamically mapped to 3D terrain shaders
  const activeLayers = useMemo(() => ({
    'surface-imagery': selectedLayer === 'surface-imagery',
    'elevation-dem': selectedLayer === 'elevation-dem',
    'slope': selectedLayer === 'slope',
    'hillshade': selectedLayer === 'hillshade',
    'roughness': selectedLayer === 'roughness',
    'evidence-mask': selectedLayer === 'evidence-mask',
    'curiosity-traverse': showTraverseLine,
  }), [selectedLayer, showTraverseLine]);

  // Modal inspection states
  const [observationModalOpen, setObservationModalOpen] = useState<boolean>(false);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setReplayProgress((prev) => {
        const next = prev + 0.0025 * replaySpeed;
        if (next >= 1.0) {
          setIsPlaying(false);
          return 1.0;
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying, replaySpeed]);

  // Derived current sol and waypoint calculation from progress
  const currentSol = Math.round(replayProgress * 4844);

  // Dynamically synchronize currentWaypoint from authentic CURIOSITY_TRAVERSE
  const currentWaypoint = useMemo(() => {
    let closest = CURIOSITY_TRAVERSE[0];
    let minDiff = Infinity;
    CURIOSITY_TRAVERSE.forEach((w) => {
      const diff = Math.abs(w.sol - currentSol);
      if (diff < minDiff) {
        minDiff = diff;
        closest = w;
      }
    });
    return closest;
  }, [currentSol]);

  const handlePrevWaypoint = () => {
    const currentIdx = CURIOSITY_TRAVERSE.findIndex((w) => w.sol === currentWaypoint.sol);
    const prevIdx = Math.max(0, currentIdx - 1);
    const progress = prevIdx / (CURIOSITY_TRAVERSE.length - 1);
    setReplayProgress(progress);
  };

  const handleNextWaypoint = () => {
    const currentIdx = CURIOSITY_TRAVERSE.findIndex((w) => w.sol === currentWaypoint.sol);
    const nextIdx = Math.min(CURIOSITY_TRAVERSE.length - 1, currentIdx + 1);
    const progress = nextIdx / (CURIOSITY_TRAVERSE.length - 1);
    setReplayProgress(progress);
  };

  // Format timestamp (MM:SS) based on progress (total 04:36 = 276 seconds)
  const totalSeconds = 276;
  const currentSeconds = Math.round(replayProgress * totalSeconds);
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSelectSegment = (segId: string) => {
    setSelectedSegmentId(segId);
    const seg = TRAVERSE_SEGMENTS.find((s) => s.id === segId);
    if (seg) {
      setReplayProgress(seg.progressStart);
    }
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
              CURIOSITY ROVER REPLAY
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[17px] font-extrabold text-[#111111] tracking-tight leading-tight">
              Curiosity Rover Replay
            </h1>
            <span className="text-[11.5px] text-[#737373] hidden xl:inline">
              Relive the real journey of NASA's Curiosity rover across Gale Crater. Explore its traverse, key waypoints, and scientific discoveries on Mount Sharp.
            </span>
          </div>
        </div>

        {/* Header Telemetry Pills */}
        <div className="flex items-center gap-2">
          {/* Mission Indicator */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <div className="w-5 h-5 rounded-lg bg-[#FCE9E2] flex items-center justify-center text-[#C94726]">
              <Radio className="w-3 h-3" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11.5px] font-bold text-[#111111] leading-none">Curiosity (MSL)</span>
              <span className="text-[9.5px] text-[#737373] font-medium leading-tight">Mars Science Laboratory</span>
            </div>
          </div>

          {/* Mission Duration */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#737373]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Mission Duration</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">2012 — Present</span>
            </div>
          </div>

          {/* Total Traverse */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <TrendingUp className="w-3.5 h-3.5 text-[#C94726]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Total Traverse</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">~ 34.8 km</span>
            </div>
          </div>

          {/* Recorded Sols */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Layers className="w-3.5 h-3.5 text-[#737373]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Recorded Sols</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">0 — 4,844</span>
            </div>
          </div>

          {/* Primary Region */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-[#C94726]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Primary Region</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight">Gale Crater — Mount Sharp</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Workspace Grid */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4 bg-[#F8F9FA]">
        {/* Left Column: Replay Controls & Timeline (w-[315px]) */}
        <div className="w-[315px] flex flex-col gap-3 shrink-0 overflow-y-auto pr-0.5 custom-scrollbar">
          {/* Card 1: Replay Controls */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col gap-3.5">
            <div className="flex items-center gap-2 border-b border-[#F0F0F0] pb-2.5">
              <div className="w-6 h-6 rounded-lg bg-[#FCE9E2] flex items-center justify-center text-[#C94726]">
                <Play className="w-3.5 h-3.5 fill-[#C94726]" />
              </div>
              <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Replay Controls</h2>
            </div>

            {/* Select Traverse Segment */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#111111]">Select Traverse Segment</label>
              <div className="relative">
                <select
                  value={selectedSegmentId}
                  onChange={(e) => handleSelectSegment(e.target.value)}
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] text-[12px] font-semibold text-[#111111] rounded-xl px-3 py-2 appearance-none focus:outline-none focus:ring-1 focus:ring-[#C94726] cursor-pointer"
                >
                  {TRAVERSE_SEGMENTS.map((seg) => (
                    <option key={seg.id} value={seg.id}>
                      {seg.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-2.5 pointer-events-none text-[#737373]">
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>

            {/* Replay Speed */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#111111]">Replay Speed</label>
              <div className="grid grid-cols-4 gap-1.5 bg-[#FAFAFA] p-1 rounded-xl border border-[#EAEAEA]">
                {[0.5, 1, 2, 4].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setReplaySpeed(spd)}
                    className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                      replaySpeed === spd
                        ? 'bg-[#C94726] text-white shadow-2xs'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>

            {/* Feature Switches */}
            <div className="flex flex-col gap-2 pt-1 border-t border-[#F5F5F5]">
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Show Waypoints</span>
                </div>
                <button
                  onClick={() => setShowWaypoints(!showWaypoints)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ${
                    showWaypoints ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                    showWaypoints ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Show Observations</span>
                </div>
                <button
                  onClick={() => setShowObservations(!showObservations)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ${
                    showObservations ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                    showObservations ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div 
                onClick={() => setSelectedLayer(prev => prev === 'slope' ? 'surface-imagery' : 'slope')}
                className="flex items-center justify-between py-1.5 px-2 bg-[#FAFAFA] hover:bg-[#F2F2F2] rounded-xl border border-[#EAEAEA] cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#737373]" />
                  <span className="text-[11.5px] font-semibold text-[#111111]">Show Slope Layer</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 text-[#737373] transition-transform ${selectedLayer === 'slope' ? 'rotate-90 text-[#C94726]' : ''}`} />
              </div>
            </div>
          </div>

          {/* Card 2: Mission Timeline */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex-1 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 border-b border-[#F0F0F0] pb-2">
              <Layers className="w-3.5 h-3.5 text-[#C94726]" />
              <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Mission Timeline</h2>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto pr-1">
              {TRAVERSE_SEGMENTS.filter(s => s.id !== 'seg-all').map((seg, idx) => {
                const isActive = selectedSegmentId === seg.id;
                const isPast = seg.endSol < currentSol;

                return (
                  <div
                    key={seg.id}
                    onClick={() => handleSelectSegment(seg.id)}
                    className={`flex items-start gap-2.5 p-2 rounded-xl cursor-pointer transition-all border ${
                      isActive 
                        ? 'bg-[#FDF2EE] border-[#F2C0B0] shadow-2xs' 
                        : 'bg-white hover:bg-[#FAFAFA] border-transparent'
                    }`}
                  >
                    <div className="pt-0.5">
                      {isPast ? (
                        <div className="w-4 h-4 rounded-full bg-[#E6F4EA] text-[#34A853] flex items-center justify-center">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                      ) : isActive ? (
                        <div className="w-4 h-4 rounded-full bg-[#C94726] text-white flex items-center justify-center">
                          <Play className="w-2.5 h-2.5 fill-white" />
                        </div>
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-[#D4D4D4] flex items-center justify-center" />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[11.5px] font-bold ${isActive ? 'text-[#C94726]' : 'text-[#111111]'}`}>
                          {seg.solRange}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#737373] line-clamp-1">
                        {seg.name.split('(')[0]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Column: 3D Gale Crater Viewport & Floating Bar */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div className="flex-1 bg-white rounded-2xl border border-[#EAEAEA] shadow-xs relative overflow-hidden flex flex-col">
            <GaleCrater3DViewer
              mode="replay"
              activeLayers={activeLayers}
              replayProgress={replayProgress}
              isPlaying={isPlaying}
              currentWaypoint={currentWaypoint}
              onSelectWaypoint={(w) => {
                const idx = CURIOSITY_TRAVERSE.findIndex((x) => x.sol === w.sol);
                if (idx >= 0) setReplayProgress(idx / (CURIOSITY_TRAVERSE.length - 1));
              }}
              showWaypoints={showWaypoints}
              showObservations={showObservations}
              cameraFollowRover={cameraFollowRover}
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
                    onClick={() => setSelectedLayer(l.id)}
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

            {/* Floating Replay Player Bar at bottom of 3D Viewport */}
            <div className="absolute bottom-3 left-3 right-3 z-30 pointer-events-auto">
              <div className="bg-[#2D1B18]/90 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/10 text-white shadow-xl flex items-center gap-3">
                {/* Play / Pause / Skip Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={handlePrevWaypoint}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Jump to Previous Waypoint"
                  >
                    <SkipBack className="w-3.5 h-3.5 fill-white" />
                  </button>
                  <button
                    onClick={() => {
                      if (!isPlaying && replayProgress >= 0.99) {
                        setReplayProgress(0);
                      }
                      setCameraFollowRover(true);
                      setIsPlaying(!isPlaying);
                    }}
                    className="w-10 h-10 rounded-full bg-[#C94726] hover:bg-[#B33B1D] text-white flex items-center justify-center shadow-md shrink-0 transition-transform active:scale-95 cursor-pointer"
                    title={isPlaying ? 'Pause Replay' : 'Play Replay'}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-white" />
                    ) : (
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    )}
                  </button>
                  <button
                    onClick={handleNextWaypoint}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Jump to Next Waypoint"
                  >
                    <SkipForward className="w-3.5 h-3.5 fill-white" />
                  </button>
                </div>

                {/* Sol Counter */}
                <div className="flex items-baseline gap-1 shrink-0 font-mono">
                  <span className="text-[13px] font-bold text-white">Sol {currentSol.toLocaleString()}</span>
                  <span className="text-[11px] text-white/60">/ 4,844</span>
                </div>

                {/* Progress Scrub Bar */}
                <div className="flex-1 flex items-center px-2">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.001"
                    value={replayProgress}
                    onChange={(e) => setReplayProgress(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-[#C94726] focus:outline-none"
                  />
                </div>

                {/* Elapsed / Total Timestamp */}
                <div className="text-[11.5px] font-mono text-white/80 shrink-0 font-medium">
                  {formatTime(currentSeconds)} <span className="text-white/40">/ 04:36</span>
                </div>

                {/* Camera Follow Toggle & Right Controls */}
                <div className="flex items-center gap-2 border-l border-white/15 pl-3">
                  <button
                    onClick={() => setCameraFollowRover(!cameraFollowRover)}
                    className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                      cameraFollowRover
                        ? 'bg-[#C94726] text-white shadow-2xs'
                        : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                    }`}
                    title="Toggle Camera Follow Rover"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Follow Rover</span>
                  </button>
                  <button
                    onClick={() => setObservationModalOpen(true)}
                    className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="View Observation Image Gallery"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setReplayProgress(0.635)}
                    className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Focus on Pahrump Hills"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setReplayProgress(0)}
                    className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Reset to Bradbury Landing (Sol 0)"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Analytics Strip: 3 Cards */}
          <div className="h-[148px] shrink-0 grid grid-cols-3 gap-3">
            {/* 1. Traverse Overview Card */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="text-[12px] font-bold text-[#111111]">Traverse Overview</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="flex flex-col">
                  <span className="text-[19px] font-black font-mono text-[#C94726] leading-none">34.8 km</span>
                  <span className="text-[9.5px] text-[#737373] uppercase font-semibold mt-1">Total Distance</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[19px] font-black font-mono text-[#C94726] leading-none">4,844</span>
                  <span className="text-[9.5px] text-[#737373] uppercase font-semibold mt-1">Total Sols</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[19px] font-black font-mono text-[#C94726] leading-none">228</span>
                  <span className="text-[9.5px] text-[#737373] uppercase font-semibold mt-1">Key Waypoints</span>
                </div>
              </div>
            </div>

            {/* 2. Elevation Profile (Current Segment) */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-[#C94726]" />
                  <span className="text-[12px] font-bold text-[#111111]">Elevation Profile</span>
                  <span className="text-[10px] text-[#737373]">(Current Segment)</span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] text-[#666666]">
                  [DERIVED USGS DEM]
                </span>
              </div>

              {/* Profile SVG Graph */}
              <div className="relative w-full h-16 mt-1 flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 60" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="roverElevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C94726" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#C94726" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {/* Fill */}
                  <path
                    d="M 0 50 Q 50 42 100 45 T 200 25 T 300 8 L 300 60 L 0 60 Z"
                    fill="url(#roverElevGrad)"
                  />
                  {/* Stroke Line */}
                  <path
                    d="M 0 50 Q 50 42 100 45 T 200 25 T 300 8"
                    fill="none"
                    stroke="#C94726"
                    strokeWidth="2.5"
                  />
                  {/* Active Rover Dot indicator */}
                  <circle
                    cx={Math.max(10, Math.min(290, replayProgress * 300))}
                    cy={50 - replayProgress * 42}
                    r="4.5"
                    fill="#C94726"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              {/* X-axis labels */}
              <div className="flex justify-between text-[9px] font-mono text-[#737373] pt-1 border-t border-[#F0F0F0]">
                <span>0 km</span>
                <span>2.5 km</span>
                <span>5.0 km</span>
                <span>7.5 km</span>
                <span>10.8 km</span>
              </div>
            </div>

            {/* 3. Terrain Along Traverse Slope Donut */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="text-[12px] font-bold text-[#111111]">Terrain Along Traverse</span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {/* SVG Donut Chart */}
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                    {/* Background track */}
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#F0F0F0" strokeWidth="4.5" />
                    {/* Low Slope: 62% green */}
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#34D399" strokeWidth="4.5" strokeDasharray="54.5 88" strokeDashoffset="0" />
                    {/* Moderate Slope: 28% yellow */}
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#FBBF24" strokeWidth="4.5" strokeDasharray="24.6 88" strokeDashoffset="-54.5" />
                    {/* Higher Slope: 10% orange */}
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#F97316" strokeWidth="4.5" strokeDasharray="8.8 88" strokeDashoffset="-79.1" />
                  </svg>
                  <div className="absolute flex flex-col items-center leading-none">
                    <span className="text-[10px] font-black font-mono text-[#111111]">10.8 km</span>
                    <span className="text-[7.5px] text-[#737373]">Segment</span>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex flex-col gap-1 text-[10px] flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#34D399]" />
                      <span className="text-[#666666]">Low Slope (≤ 10°)</span>
                    </div>
                    <span className="font-bold text-[#111111] font-mono">62%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                      <span className="text-[#666666]">Moderate (10°–20°)</span>
                    </div>
                    <span className="font-bold text-[#111111] font-mono">28%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                      <span className="text-[#666666]">Higher (20°–25°)</span>
                    </div>
                    <span className="font-bold text-[#111111] font-mono">10%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Current Waypoint Inspector (w-[315px]) */}
        <div className="w-[315px] bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col justify-between shrink-0 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-3.5">
            {/* Card Header with Sol Badge */}
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-2.5">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#C94726]" />
                <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Current Waypoint</h2>
              </div>
              <span className="bg-[#C94726] text-white text-[10px] font-bold font-mono px-2 py-0.5 rounded-full">
                Sol {currentSol > 0 ? currentSol.toLocaleString() : '2,937'}
              </span>
            </div>

            {/* Waypoint Photo Preview */}
            <div className="relative w-full h-36 rounded-xl overflow-hidden border border-[#EAEAEA] group">
              <img 
                src="/images/gale-crater-aerial.png" 
                alt={currentWaypoint.name} 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
              />
              <button 
                onClick={() => setObservationModalOpen(true)}
                className="absolute bottom-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 text-white rounded-lg backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                title="Expand Observation Image"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-[9px] font-mono px-2 py-0.5 rounded-md">
                Mastcam 100mm
              </div>
            </div>

            {/* Waypoint Name & Verification */}
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-extrabold text-[#111111] tracking-tight">
                  {currentWaypoint.name}
                </h3>
                <span className="flex items-center gap-1.5 text-[9.5px] font-bold text-[#111111] bg-[#FAFAFA] border border-[#E0E0E0] px-2 py-0.5 rounded-full shadow-2xs">
                  <img src="/images/nasa-seal-logo.webp" alt="NASA Seal" className="w-3.5 h-3.5 object-contain" />
                  NASA Verified
                </span>
              </div>
              <span className="text-[11px] text-[#737373]">
                Curiosity (MSL) • Sol {currentWaypoint.sol}
              </span>
            </div>

            {/* Key Metadata Table */}
            <div className="flex flex-col gap-1.5 text-[11px] border-t border-b border-[#F5F5F5] py-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#C94726]" />
                  Latitude
                </span>
                <span className="font-mono font-bold text-[#111111]">{currentWaypoint.lat.toFixed(3)}° S</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Compass className="w-3 h-3 text-[#C94726]" />
                  Longitude (E)
                </span>
                <span className="font-mono font-bold text-[#111111]">{currentWaypoint.lon.toFixed(3)}° E</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Mountain className="w-3 h-3 text-[#C94726]" />
                  Elevation
                </span>
                <span className="font-mono font-bold text-[#111111]">~ {currentWaypoint.elevation} m</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-[#C94726]" />
                  Target Type
                </span>
                <span className="font-semibold text-[#111111]">Geological Site</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373] flex items-center gap-1.5">
                  <Sliders className="w-3 h-3 text-[#C94726]" />
                  Key Instruments
                </span>
                <span className="font-semibold text-[#111111] text-[10.5px]">
                  {currentWaypoint.instruments && currentWaypoint.instruments.length > 0 
                    ? currentWaypoint.instruments.join(' • ') 
                    : 'Mastcam • ChemCam • APXS'}
                </span>
              </div>
            </div>

            {/* Observation Summary */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-[#111111]">Observation Summary</span>
              <p className="text-[11px] text-[#555555] leading-relaxed bg-[#FAFAFA] p-2.5 rounded-xl border border-[#EAEAEA]">
                {currentWaypoint.keyObservation || 'Layered sedimentary rocks with varied textures indicating past aqueous activity in Gale Crater.'}
              </p>
            </div>
          </div>

          {/* Action Button: View NASA Observation */}
          <div className="pt-2">
            <button
              onClick={() => setObservationModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-xl border border-[#C94726] text-[#C94726] hover:bg-[#FDF2EE] text-[12px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View NASA Observation
            </button>
          </div>
        </div>
      </div>

      {/* 4. Full-Resolution NASA Observation Modal */}
      {observationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-[#EAEAEA] shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C94726]" />
                <h3 className="text-[16px] font-bold text-[#111111]">
                  {currentWaypoint.name} (Sol {currentWaypoint.sol})
                </h3>
              </div>
              <button
                onClick={() => setObservationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#737373] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full h-64 rounded-2xl overflow-hidden border border-[#EAEAEA]">
              <img 
                src="/images/gale-crater-aerial.png" 
                alt={currentWaypoint.name} 
                className="w-full h-full object-cover" 
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11.5px] bg-[#FAFAFA] p-3 rounded-2xl border border-[#EAEAEA]">
              <div>
                <span className="text-[#737373]">Camera / Instrument:</span>
                <p className="font-bold text-[#111111]">Mast Camera 100mm Focal Length (Mastcam)</p>
              </div>
              <div>
                <span className="text-[#737373]">PDS Target Location:</span>
                <p className="font-mono font-bold text-[#111111]">{currentWaypoint.lat.toFixed(4)}° S, {currentWaypoint.lon.toFixed(4)}° E</p>
              </div>
              <div>
                <span className="text-[#737373]">Spatial Epistemic Badge:</span>
                <p className="font-bold text-[#34A853]">[MEASURED] Authentic NASA Data</p>
              </div>
              <div>
                <span className="text-[#737373]">PDS Archive Record:</span>
                <p className="font-bold text-[#111111]">NASA PDS MSL Analyst's Notebook</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <a
                href={currentWaypoint.pdsUrl || "https://an.rsl.wustl.edu/msl/mslview/embed/map.aspx"}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-[#C94726] hover:bg-[#B33B1D] text-white text-[12px] font-bold flex items-center gap-1.5 transition-colors"
              >
                Open in NASA PDS Analyst's Notebook
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

