import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { GaleCrater3DViewer } from '../features/terrain/GaleCrater3DViewer';
import { SCIENCE_TARGETS, ScienceTarget } from '../data/galeScienceData';
import { 
  FlaskConical, 
  Mountain, 
  Layers, 
  Sparkles, 
  Search, 
  ExternalLink, 
  CheckCircle2, 
  Sliders, 
  RotateCcw, 
  ArrowRight, 
  Compass, 
  Eye, 
  ChevronRight,
  Maximize2,
  X,
  Target
} from 'lucide-react';

export const SciencePage: React.FC = () => {
  const navigate = useNavigate();

  // Filter States
  const [selectedMissions, setSelectedMissions] = useState<string[]>(['Curiosity (MSL)']);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([
    'drill',
    'geological',
    'stratigraphic',
    'sedimentary',
    'mineral'
  ]);
  const [minSol, setMinSol] = useState(0);
  const [maxSol, setMaxSol] = useState(4534);
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Target state
  const [selectedTargetId, setSelectedTargetId] = useState<string>('rocknest');
  const [imageModalOpen, setImageModalOpen] = useState(false);

  // Filtered Science Targets
  const filteredTargets = useMemo(() => {
    return SCIENCE_TARGETS.filter((t) => {
      // Mission match
      if (!selectedMissions.includes(t.mission)) return false;
      // Type match
      if (!selectedTypes.includes(t.type)) return false;
      // Sol range match
      if (t.sol < minSol || t.sol > maxSol) return false;
      // Search query match
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchesName = t.name.toLowerCase().includes(q);
        const matchesType = t.typeName.toLowerCase().includes(q);
        const matchesSol = t.sol.toString().includes(q);
        const matchesFinding = t.keyFinding.toLowerCase().includes(q);
        if (!matchesName && !matchesType && !matchesSol && !matchesFinding) return false;
      }
      return true;
    });
  }, [selectedMissions, selectedTypes, minSol, maxSol, searchQuery]);

  const selectedTarget = useMemo(() => {
    const found = filteredTargets.find((t) => t.id === selectedTargetId);
    return found || filteredTargets[0] || SCIENCE_TARGETS[0];
  }, [filteredTargets, selectedTargetId]);

  // Target counts by type in full dataset
  const targetCounts = useMemo(() => {
    const counts = { drill: 0, geological: 0, stratigraphic: 0, sedimentary: 0, mineral: 0 };
    SCIENCE_TARGETS.forEach((t) => {
      if (counts[t.type] !== undefined) counts[t.type]++;
    });
    return counts;
  }, []);

  const handleToggleType = (typeKey: string) => {
    setSelectedTypes((prev) =>
      prev.includes(typeKey) ? prev.filter((t) => t !== typeKey) : [...prev, typeKey]
    );
  };

  const handleResetFilters = () => {
    setSelectedMissions(['Curiosity (MSL)']);
    setSelectedTypes(['drill', 'geological', 'stratigraphic', 'sedimentary', 'mineral']);
    setMinSol(0);
    setMaxSol(4534);
    setSearchQuery('');
  };

  const handleAddToPlanner = (target: ScienceTarget) => {
    // Navigate to planner with target id
    navigate(`/planner?dest=${target.id}`);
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
              SCIENCE EXPLORER
            </span>
            <span className="text-[10px] bg-[#FFF0E9] text-[#D94B24] px-2 py-0.5 rounded-full font-mono font-medium flex items-center gap-1.5 border border-[#D94B24]/20 shadow-2xs">
              <img src="/images/nasa-seal-logo.webp" alt="NASA Seal" className="w-3.5 h-3.5 object-contain" />
              NASA PDS ARCHIVE SYNCHRONIZED
            </span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-[17px] font-display font-bold text-[#171717] leading-tight">
              Science Explorer
            </h1>
            <span className="text-[12px] text-[#737373] hidden lg:inline">
              Discover and analyze key scientific observations from NASA Mars missions — rover targets, drill sites, and geological features.
            </span>
          </div>
        </div>

        {/* Top-Right Mission Statistics */}
        <div className="flex items-center gap-6 text-xs">
          {/* Mission */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#D94B24]">
              <Target className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">PRIMARY MISSION</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">Curiosity (MSL)</div>
            </div>
          </div>

          {/* Total Targets */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#4F83CC]">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">TOTAL TARGETS</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">{filteredTargets.length} Loaded</div>
            </div>
          </div>

          {/* Drill Sites */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#F07824]">
              <FlaskConical className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">DRILL SITES</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">{targetCounts.drill} Verified</div>
            </div>
          </div>

          {/* Observations */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#25865A]">
              <Eye className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[10px] text-[#888888] font-mono leading-none">OBSERVATIONS</div>
              <div className="font-semibold text-[#171717] leading-tight text-[12px]">4,260+ Records</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Three-Column Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: Filter Targets Panel (280px) */}
        <aside className="w-[280px] flex-shrink-0 border-r border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto">
          <div className="p-3 border-b border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#D94B24]" />
              <span className="font-semibold text-[13px] text-[#171717]">Filter Targets</span>
            </div>
            <button
              onClick={handleResetFilters}
              className="text-[11px] font-mono text-[#737373] hover:text-[#D94B24] flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="p-3 space-y-4 flex-1 overflow-y-auto text-xs">
            {/* 1. Mission Filter */}
            <div>
              <div className="text-[11px] font-mono text-[#888888] uppercase mb-1.5 font-semibold">
                MISSION
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] cursor-pointer hover:border-[#D4D4D4]">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedMissions.includes('Curiosity (MSL)')}
                      onChange={() => {
                        setSelectedMissions((prev) =>
                          prev.includes('Curiosity (MSL)')
                            ? prev.filter((m) => m !== 'Curiosity (MSL)')
                            : [...prev, 'Curiosity (MSL)']
                        );
                      }}
                      className="accent-[#D94B24] rounded"
                    />
                    <span className="font-medium text-[#171717]">Curiosity (MSL)</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#737373] bg-white px-1.5 py-0.5 rounded border border-[#EAEAEA]">
                    12
                  </span>
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] cursor-not-allowed opacity-60">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      disabled
                      checked={false}
                      className="rounded"
                    />
                    <span className="font-medium text-[#737373]">Perseverance (Jezero)</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#888888]">
                    0
                  </span>
                </label>
              </div>
            </div>

            {/* 2. Target Type Filters */}
            <div>
              <div className="text-[11px] font-mono text-[#888888] uppercase mb-1.5 font-semibold">
                TARGET TYPE
              </div>
              <div className="space-y-1.5">
                {/* Drill / Sample Site */}
                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-white cursor-pointer hover:border-[#D4D4D4]">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes('drill')}
                      onChange={() => handleToggleType('drill')}
                      className="accent-[#F07824] rounded"
                    />
                    <span className="w-2 h-2 rounded-full bg-[#F07824]" />
                    <span className="font-medium text-[#171717]">Drill / Sample Site</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#737373]">{targetCounts.drill}</span>
                </label>

                {/* Geological Feature */}
                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-white cursor-pointer hover:border-[#D4D4D4]">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes('geological')}
                      onChange={() => handleToggleType('geological')}
                      className="accent-[#4285F4] rounded"
                    />
                    <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                    <span className="font-medium text-[#171717]">Geological Feature</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#737373]">{targetCounts.geological}</span>
                </label>

                {/* Stratigraphic Layer */}
                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-white cursor-pointer hover:border-[#D4D4D4]">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes('stratigraphic')}
                      onChange={() => handleToggleType('stratigraphic')}
                      className="accent-[#A142E8] rounded"
                    />
                    <span className="w-2 h-2 rounded-full bg-[#A142E8]" />
                    <span className="font-medium text-[#171717]">Stratigraphic Layer</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#737373]">{targetCounts.stratigraphic}</span>
                </label>

                {/* Sedimentary Structure */}
                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-white cursor-pointer hover:border-[#D4D4D4]">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes('sedimentary')}
                      onChange={() => handleToggleType('sedimentary')}
                      className="accent-[#34D399] rounded"
                    />
                    <span className="w-2 h-2 rounded-full bg-[#34D399]" />
                    <span className="font-medium text-[#171717]">Sedimentary Structure</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#737373]">{targetCounts.sedimentary}</span>
                </label>

                {/* Mineral / Composition */}
                <label className="flex items-center justify-between p-2 rounded-lg border border-[#EAEAEA] bg-white cursor-pointer hover:border-[#D4D4D4]">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes('mineral')}
                      onChange={() => handleToggleType('mineral')}
                      className="accent-[#06B6D4] rounded"
                    />
                    <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
                    <span className="font-medium text-[#171717]">Mineral / Composition</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#737373]">{targetCounts.mineral}</span>
                </label>
              </div>
            </div>

            {/* 3. Sol Range Slider */}
            <div>
              <div className="flex justify-between text-[11px] font-mono text-[#888888] mb-1">
                <span className="uppercase font-semibold">SOL RANGE</span>
                <span className="text-[#171717] font-bold">Sol {minSol} – {maxSol}</span>
              </div>
              <input
                type="range"
                min="0"
                max="4534"
                step="50"
                value={maxSol}
                onChange={(e) => setMaxSol(Number(e.target.value))}
                className="w-full h-1 bg-[#EAEAEA] rounded-lg appearance-none cursor-pointer accent-[#D94B24]"
              />
              <div className="flex justify-between text-[9px] text-[#A3A3A3] font-mono mt-0.5">
                <span>Sol 0 Landing</span>
                <span>Sol 4534 Present</span>
              </div>
            </div>
          </div>

          {/* Bottom Action: Apply Filters */}
          <div className="p-3 border-t border-[#EAEAEA] bg-[#FAFAFA]">
            <button
              onClick={() => {}}
              className="w-full py-2 bg-[#D94B24] hover:bg-[#C94726] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <span>Apply Filters ({filteredTargets.length})</span>
            </button>
          </div>
        </aside>

        {/* CENTER COLUMN: 3D Scientific Gale Crater Map + Target Directory (flex-1) */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FAFAFA]">
          
          {/* Top 3D Viewport with 3D Science Target Pins (approx 58% height) */}
          <div className="relative flex-1 min-h-0 bg-[#F5F5F7] overflow-hidden">
            <GaleCrater3DViewer
              mode="science"
              scienceTargets={filteredTargets}
              selectedTarget={selectedTarget}
              onSelectTarget={(target) => setSelectedTargetId(target.id)}
              className="w-full h-full"
            />
          </div>

          {/* Bottom Panel: Target Directory Table (approx 175px height) */}
          <div className="h-[175px] flex-shrink-0 border-t border-[#EAEAEA] bg-white flex flex-col justify-between overflow-hidden">
            {/* Table Header & Search input */}
            <div className="px-3 py-2 border-b border-[#EAEAEA] flex items-center justify-between bg-[#FAFAFA]">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#D94B24]" />
                <span className="font-semibold text-xs text-[#171717]">
                  Target List ({filteredTargets.length})
                </span>
                <span className="text-[10px] font-mono text-[#737373]">
                  · Gale Crater Mount Sharp Corridor
                </span>
              </div>

              {/* Search Box */}
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 text-[#A3A3A3] absolute left-2.5 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search target, sol or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1 bg-white border border-[#EAEAEA] rounded-md text-[#171717] focus:outline-none focus:border-[#D94B24]"
                />
              </div>
            </div>

            {/* Target Rows Table */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFAFA] text-[10px] font-mono text-[#737373] uppercase sticky top-0 border-b border-[#EAEAEA]">
                  <tr>
                    <th className="py-1.5 px-3">Target / Site</th>
                    <th className="py-1.5 px-3">Type</th>
                    <th className="py-1.5 px-3">Sol</th>
                    <th className="py-1.5 px-3">Latitude</th>
                    <th className="py-1.5 px-3">Longitude</th>
                    <th className="py-1.5 px-3">Key Scientific Finding</th>
                    <th className="py-1.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0]">
                  {filteredTargets.map((t) => {
                    const isSelected = t.id === selectedTarget.id;
                    return (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTargetId(t.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#FFFBF9]' : 'hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <td className="py-1.5 px-3 font-semibold text-[#171717] flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{
                              backgroundColor:
                                t.type === 'drill'
                                  ? '#F07824'
                                  : t.type === 'geological'
                                  ? '#4285F4'
                                  : t.type === 'stratigraphic'
                                  ? '#A142E8'
                                  : t.type === 'sedimentary'
                                  ? '#34D399'
                                  : '#06B6D4',
                            }}
                          />
                          <span>{t.name}</span>
                        </td>
                        <td className="py-1.5 px-3 text-[11px] text-[#555555]">
                          {t.typeName.split(' / ')[0]}
                        </td>
                        <td className="py-1.5 px-3 font-mono text-[11px] text-[#737373]">
                          Sol {t.sol}
                        </td>
                        <td className="py-1.5 px-3 font-mono text-[11px] text-[#737373]">
                          {t.lat.toFixed(2)}° N
                        </td>
                        <td className="py-1.5 px-3 font-mono text-[11px] text-[#737373]">
                          {t.lon.toFixed(2)}° E
                        </td>
                        <td className="py-1.5 px-3 text-[11px] text-[#555555] max-w-md truncate">
                          {t.keyFinding}
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          <ChevronRight className="w-3.5 h-3.5 text-[#A3A3A3] inline-block" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        {/* RIGHT COLUMN: Selected Target Details Inspector (320px) */}
        <aside className="w-[320px] flex-shrink-0 border-l border-[#EAEAEA] bg-white flex flex-col justify-between overflow-y-auto">
          
          {/* Target Imagery Preview */}
          <div className="p-3 border-b border-[#EAEAEA]">
            <div className="relative h-36 rounded-lg overflow-hidden border border-[#EAEAEA] group">
              <img
                src={selectedTarget.image}
                alt={selectedTarget.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              <button
                onClick={() => setImageModalOpen(true)}
                className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/70 text-white rounded transition-colors"
                title="Expand Image"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <div className="absolute bottom-2 left-2 right-2 text-white">
                <div className="text-[10px] font-mono text-white/80">MSL Mastcam / ChemCam Observation</div>
                <div className="font-bold text-sm leading-tight">{selectedTarget.name}</div>
              </div>
            </div>
          </div>

          {/* Target Metadata & Verification */}
          <div className="p-3 space-y-2.5 flex-1 overflow-y-auto text-xs">
            {/* Header info */}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-[#171717]">{selectedTarget.name}</h3>
                <span className="text-[10px] font-mono text-[#25865A] flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#25865A]" />
                  {selectedTarget.verificationStatus}
                </span>
              </div>
              <div className="text-[11px] text-[#737373] font-mono">
                {selectedTarget.mission} · Sol {selectedTarget.sol}
              </div>
            </div>

            {/* Coordinates & Elevation */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                <div className="text-[9px] text-[#888888]">COORDINATES</div>
                <div className="font-semibold text-[#171717] mt-0.5">
                  {selectedTarget.lat}° N, {selectedTarget.lon}° E
                </div>
              </div>
              <div className="p-2 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                <div className="text-[9px] text-[#888888]">ELEVATION</div>
                <div className="font-semibold text-[#171717] mt-0.5">
                  {selectedTarget.elevation} m
                </div>
              </div>
            </div>

            {/* Target Type & Instruments */}
            <div className="p-2.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] space-y-1.5">
              <div>
                <div className="text-[9px] text-[#888888] font-mono">TARGET CLASSIFICATION</div>
                <div className="font-semibold text-[#171717] text-xs mt-0.5">
                  {selectedTarget.typeName}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-[#888888] font-mono">KEY INSTRUMENTS</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedTarget.instruments.map((inst) => (
                    <span key={inst} className="text-[9px] font-mono bg-white border border-[#EAEAEA] px-1.5 py-0.5 rounded text-[#555555]">
                      {inst}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Scientific Context */}
            <div className="space-y-1">
              <div className="text-[10px] font-mono text-[#888888] uppercase font-semibold">
                SCIENTIFIC CONTEXT
              </div>
              <p className="text-[11.5px] text-[#555555] leading-relaxed bg-[#FFFBF9] border border-[#D94B24]/20 p-2.5 rounded-lg">
                {selectedTarget.scientificContext}
              </p>
            </div>
          </div>

          {/* Action Buttons: View NASA Record & Add to Mission Planner */}
          <div className="p-3 bg-white border-t border-[#EAEAEA] space-y-2">
            <a
              href={selectedTarget.nasaRecordUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 bg-white hover:bg-[#F5F5F5] border border-[#EAEAEA] text-[#171717] font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <span>View NASA Record</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#D94B24]" />
            </a>

            <button
              onClick={() => handleAddToPlanner(selectedTarget)}
              className="w-full py-2.5 bg-[#D94B24] hover:bg-[#C94726] active:bg-[#B33B1A] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span>Add to Mission Planner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>

      {/* Target Image Fullscreen Modal */}
      {imageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-white rounded-xl overflow-hidden shadow-2xl">
            <button
              onClick={() => setImageModalOpen(false)}
              className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black text-white rounded-full transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedTarget.image}
              alt={selectedTarget.name}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
            <div className="p-4 bg-white border-t border-[#EAEAEA] flex items-center justify-between">
              <div>
                <h4 className="font-bold text-base text-[#171717]">{selectedTarget.name}</h4>
                <div className="text-xs text-[#737373] font-mono">
                  {selectedTarget.mission} · Sol {selectedTarget.sol} · {selectedTarget.typeName}
                </div>
              </div>
              <a
                href={selectedTarget.nasaRecordUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#D94B24] hover:underline flex items-center gap-1"
              >
                <span>NASA PDS Record ↗</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SciencePage;
