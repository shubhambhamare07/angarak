import React, { useState } from 'react';
import { 
  Globe, 
  Mountain, 
  MapPin, 
  Layers, 
  ChevronUp, 
  ChevronDown, 
  ChevronRight, 
  Info, 
  ExternalLink 
} from 'lucide-react';
import { Destination, DESTINATIONS } from '../../data/destinations';
import { MapLayer, MAP_LAYERS } from '../../data/mapLayers';

interface ExploreSidebarProps {
  selectedDestination: Destination;
  onSelectDestination: (dest: Destination) => void;
  activeLayers: Record<string, boolean>;
  onToggleLayer: (layerId: string) => void;
  viewMode: 'global' | 'regional';
  onViewModeChange: (mode: 'global' | 'regional') => void;
}

export const ExploreSidebar: React.FC<ExploreSidebarProps> = ({
  selectedDestination,
  onSelectDestination,
  activeLayers,
  onToggleLayer,
  viewMode,
  onViewModeChange,
}) => {
  const [destinationsOpen, setDestinationsOpen] = useState(true);
  const [layersOpen, setLayersOpen] = useState(true);
  const [selectedLayerInfo, setSelectedLayerInfo] = useState<MapLayer | null>(null);

  const getLayerThumbnail = (layerId: string) => {
    switch (layerId) {
      case 'surface-imagery':
        return (
          <div className="w-9 h-7 rounded-md overflow-hidden border border-[#EAEAEA] bg-gradient-to-br from-[#BD5228] via-[#8F3517] to-[#4A150A] flex items-center justify-center flex-shrink-0">
            <span className="text-[7.5px] font-bold text-white/90">RGB</span>
          </div>
        );
      case 'elevation-dem':
        return (
          <div className="w-9 h-7 rounded-md overflow-hidden border border-[#EAEAEA] bg-gradient-to-r from-[#1E3A8A] via-[#10B981] via-[#F59E0B] to-[#FFFFFF] flex items-center justify-center shadow-2xs flex-shrink-0">
            <span className="text-[7.5px] font-bold text-black/80 bg-white/70 px-0.5 rounded">DEM</span>
          </div>
        );
      case 'slope':
        return (
          <div className="w-9 h-7 rounded-md overflow-hidden border border-[#EAEAEA] bg-gradient-to-r from-[#34D399] via-[#FBBF24] via-[#F97316] to-[#EF4444] flex items-center justify-center shadow-2xs flex-shrink-0">
            <span className="text-[7.5px] font-bold text-black/80 bg-white/80 px-0.5 rounded">deg°</span>
          </div>
        );
      case 'hillshade':
        return (
          <div className="w-9 h-7 rounded-md overflow-hidden border border-[#EAEAEA] bg-gradient-to-br from-[#FFFFFF] via-[#9CA3AF] to-[#1F2937] flex items-center justify-center shadow-2xs flex-shrink-0">
            <span className="text-[7.5px] font-bold text-white bg-black/60 px-0.5 rounded">315°</span>
          </div>
        );
      case 'terrain-roughness':
        return (
          <div className="w-9 h-7 rounded-md overflow-hidden border border-[#EAEAEA] bg-gradient-to-r from-[#38BDF8] via-[#34D399] via-[#FBBF24] to-[#E11D48] flex items-center justify-center shadow-2xs flex-shrink-0">
            <span className="text-[7.5px] font-bold text-black/80 bg-white/80 px-0.5 rounded">TRI</span>
          </div>
        );
      case 'terrain-evidence-mask':
        return (
          <div className="w-9 h-7 rounded-md overflow-hidden border border-[#EAEAEA] grid grid-cols-2 grid-rows-2 flex-shrink-0">
            <div className="bg-[#8B5CF6]" title="Grade 0: HiRISE" />
            <div className="bg-[#10B981]" title="Grade 1: CTX" />
            <div className="bg-[#F59E0B]" title="Grade 2: HRSC" />
            <div className="bg-[#EF4444]" title="Grade 3: MOLA" />
          </div>
        );
      default:
        return <div className="w-9 h-7 rounded-md bg-neutral-200 flex-shrink-0" />;
    }
  };

  return (
    <>
      <div className="w-full flex flex-col gap-2.5">
        {/* Section Header: Eyebrow, Title, Subtitle */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-4 h-[2px] bg-[#C94726] rounded-full" />
            <span className="text-[10.5px] font-bold tracking-[0.2em] text-[#C94726] uppercase">
              EXPLORE MARS
            </span>
          </div>

          <h1 className="font-display font-extrabold text-[30px] xl:text-[34px] text-[#111111] leading-tight tracking-tight">
            Explore Mars
          </h1>

          <p className="text-[13px] text-[#666666] mt-1 leading-snug max-w-[380px]">
            Navigate the Red Planet with real NASA mission data, explore key regions, and study the terrain in scientific detail.
          </p>
        </div>

        {/* Sidebar Controls Card */}
        <div className="bg-white rounded-[20px] border border-[#EAEAEA] shadow-2xs p-3 flex flex-col gap-2.5">
          {/* View Selector (Segmented Button) */}
          <div className="grid grid-cols-2 p-0.5 bg-[#F5F5F7] rounded-[12px] border border-[#EAEAEA]">
            <button
              onClick={() => onViewModeChange('global')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[10px] text-[12px] font-semibold transition-all duration-200 ${
                viewMode === 'global'
                  ? 'bg-white text-[#C94726] shadow-xs border border-[#C94726]/30'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Global View</span>
            </button>

            <button
              onClick={() => onViewModeChange('regional')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[10px] text-[12px] font-semibold transition-all duration-200 ${
                viewMode === 'regional'
                  ? 'bg-white text-[#C94726] shadow-xs border border-[#C94726]/30'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              <Mountain className="w-3.5 h-3.5" />
              <span>Regional View</span>
            </button>
          </div>

          {/* Destinations Accordion */}
          <div className="border border-[#EAEAEA] rounded-[14px] overflow-hidden bg-white">
            <button
              onClick={() => setDestinationsOpen(!destinationsOpen)}
              className="w-full flex items-center justify-between p-2.5 bg-[#FAFAFA] hover:bg-[#F2F2F2] transition-colors text-left"
              aria-expanded={destinationsOpen}
            >
              <div className="flex items-center gap-2 text-[#111111]">
                <MapPin className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="font-bold text-[13px]">Destinations</span>
                <span className="text-[10px] font-semibold text-[#888888] bg-white px-1.5 py-0.5 rounded-full border border-[#EAEAEA]">
                  4
                </span>
              </div>
              {destinationsOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#888888]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
              )}
            </button>

            {destinationsOpen && (
              <div className="p-1.5 space-y-1">
                {DESTINATIONS.map((dest) => {
                  const isSelected = selectedDestination.id === dest.id;
                  return (
                    <button
                      key={dest.id}
                      onClick={() => onSelectDestination(dest)}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#FCE9E1] border border-[#C94726]/40 text-[#C94726] shadow-2xs'
                          : 'hover:bg-[#FAFAFA] border border-transparent text-[#333333]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] shrink-0 bg-neutral-100">
                          <img
                            src={dest.previewImage}
                            alt={dest.displayName}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          {isSelected && (
                            <div className="absolute inset-0 border-2 border-[#C94726] rounded-lg pointer-events-none" />
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isSelected ? 'bg-[#C94726]' : 'bg-[#CCCCCC]'
                              }`}
                            />
                            <span className={`text-[12px] font-bold truncate ${isSelected ? 'text-[#C94726]' : 'text-[#111111]'}`}>
                              {dest.displayName}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#737373] truncate pl-3">
                            {dest.subtitle} • {dest.latDisplay}, {dest.lonDisplay}
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 shrink-0 ml-1 ${
                          isSelected ? 'text-[#C94726]' : 'text-[#CCCCCC]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Map Layers Accordion */}
          <div className="border border-[#EAEAEA] rounded-[14px] overflow-hidden bg-white">
            <button
              onClick={() => setLayersOpen(!layersOpen)}
              className="w-full flex items-center justify-between p-2.5 bg-[#FAFAFA] hover:bg-[#F2F2F2] transition-colors text-left"
              aria-expanded={layersOpen}
            >
              <div className="flex items-center gap-2 text-[#111111]">
                <Layers className="w-3.5 h-3.5 text-[#C94726]" />
                <span className="font-bold text-[13px]">Map Layers</span>
                <span className="text-[10px] font-semibold text-[#888888] bg-white px-1.5 py-0.5 rounded-full border border-[#EAEAEA]">
                  6
                </span>
              </div>
              {layersOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#888888]" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
              )}
            </button>

            {layersOpen && (
              <div className="p-1.5 space-y-1">
                {MAP_LAYERS.map((layer) => {
                  const isEnabled = !!activeLayers[layer.id];
                  return (
                    <div
                      key={layer.id}
                      className={`flex items-center justify-between p-1.5 rounded-[10px] transition-all duration-200 border ${
                        isEnabled
                          ? 'bg-[#FAFAFA] border-[#EAEAEA]'
                          : 'bg-white border-transparent hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0 pr-1">
                        {getLayerThumbnail(layer.id)}
                        <div className="flex-1 min-w-0">
                          <span className="text-[12px] font-medium text-[#111111] truncate block leading-tight">
                            {layer.name}
                          </span>
                          <span className="text-[9.5px] text-[#888888] block truncate leading-none mt-0.5">
                            {layer.resolution}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedLayerInfo(layer)}
                          className="p-1 text-[#888888] hover:text-[#C94726] rounded-full hover:bg-white transition-colors"
                          title="View Layer Provenance"
                          aria-label={`View info for ${layer.name}`}
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={isEnabled}
                          onClick={() => onToggleLayer(layer.id)}
                          className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            isEnabled ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              isEnabled ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Layer Scientific Information Modal */}
      {selectedLayerInfo && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedLayerInfo(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#EAEAEA] shadow-2xl max-w-lg w-full p-6 text-left animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
              <div className="flex items-center gap-3">
                {getLayerThumbnail(selectedLayerInfo.id)}
                <div>
                  <h3 className="font-display font-bold text-[18px] text-[#111111]">
                    {selectedLayerInfo.name}
                  </h3>
                  <span className="text-[11px] font-mono text-[#C94726] font-semibold">
                    Product ID: {selectedLayerInfo.productId}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedLayerInfo(null)}
                className="text-[#888888] hover:text-[#111111] text-lg font-semibold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3.5 max-h-[60vh] overflow-y-auto pr-1 text-[13px]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#737373] block mb-1">
                  Description
                </span>
                <p className="text-[#333333] leading-relaxed">
                  {selectedLayerInfo.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[12px]">
                <div className="p-2.5 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                  <span className="text-[#737373] block text-[10px] uppercase font-bold">Mission / Provider</span>
                  <span className="font-medium text-[#111111]">{selectedLayerInfo.mission}</span>
                </div>
                <div className="p-2.5 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                  <span className="text-[#737373] block text-[10px] uppercase font-bold">Instrument</span>
                  <span className="font-medium text-[#111111]">{selectedLayerInfo.instrument}</span>
                </div>
                <div className="p-2.5 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                  <span className="text-[#737373] block text-[10px] uppercase font-bold">Resolution</span>
                  <span className="font-mono font-medium text-[#111111]">{selectedLayerInfo.resolution}</span>
                </div>
                <div className="p-2.5 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                  <span className="text-[#737373] block text-[10px] uppercase font-bold">Coverage</span>
                  <span className="font-medium text-[#111111]">{selectedLayerInfo.coverage}</span>
                </div>
              </div>

              {/* Scientific Legend */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#737373] block mb-1.5">
                  Legend: {selectedLayerInfo.legend.title} {selectedLayerInfo.legend.unit && `(${selectedLayerInfo.legend.unit})`}
                </span>
                <div className="space-y-1.5 p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                  {selectedLayerInfo.legend.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-[12px]">
                      <span
                        className="w-4 h-4 rounded-md border border-black/10 flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[#333333]">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#737373] block mb-1">
                  Scientific Limitations
                </span>
                <p className="text-[12px] text-[#666666] italic bg-amber-50/60 p-2.5 rounded-xl border border-amber-200/60">
                  {selectedLayerInfo.limitations}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#F0F0F0] flex justify-between items-center">
              <span className="text-[11px] text-[#888888]">NASA PDS & USGS Verified</span>
              <a
                href={selectedLayerInfo.archiveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C94726] hover:underline"
              >
                <span>View PDS Source Archive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
