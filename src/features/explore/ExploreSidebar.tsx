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
  ExternalLink,
  X 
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

  // Helper thumbnails color / style representation for each layer
  const getLayerThumbnail = (layerId: string) => {
    switch (layerId) {
      case 'surface-imagery':
        return (
          <div className="w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] bg-gradient-to-br from-[#BD5228] via-[#8F3517] to-[#4A150A] flex items-center justify-center">
            <span className="text-[8px] font-bold text-white/80">RGB</span>
          </div>
        );
      case 'elevation-dem':
        return (
          <div className="w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] bg-gradient-to-r from-[#1E3A8A] via-[#10B981] via-[#F59E0B] to-[#FFFFFF] flex items-center justify-center shadow-xs">
            <span className="text-[8px] font-bold text-black/70 bg-white/70 px-1 rounded">DEM</span>
          </div>
        );
      case 'slope':
        return (
          <div className="w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] bg-gradient-to-r from-[#34D399] via-[#FBBF24] via-[#F97316] to-[#EF4444] flex items-center justify-center shadow-xs">
            <span className="text-[8px] font-bold text-black/80 bg-white/80 px-1 rounded">deg°</span>
          </div>
        );
      case 'hillshade':
        return (
          <div className="w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] bg-gradient-to-br from-[#FFFFFF] via-[#9CA3AF] to-[#1F2937] flex items-center justify-center shadow-xs">
            <span className="text-[8px] font-bold text-white bg-black/60 px-1 rounded">315°</span>
          </div>
        );
      case 'terrain-roughness':
        return (
          <div className="w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] bg-gradient-to-r from-[#38BDF8] via-[#34D399] via-[#FBBF24] to-[#E11D48] flex items-center justify-center shadow-xs">
            <span className="text-[8px] font-bold text-black/80 bg-white/80 px-1 rounded">TRI</span>
          </div>
        );
      case 'terrain-evidence-mask':
        return (
          <div className="w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] grid grid-cols-2 grid-rows-2">
            <div className="bg-[#8B5CF6]" title="Grade 0: HiRISE" />
            <div className="bg-[#10B981]" title="Grade 1: CTX" />
            <div className="bg-[#F59E0B]" title="Grade 2: HRSC" />
            <div className="bg-[#EF4444]" title="Grade 3: MOLA" />
          </div>
        );
      default:
        return <div className="w-11 h-8 rounded-lg bg-neutral-200" />;
    }
  };

  return (
    <>
      <div className="w-full xl:w-[350px] 2xl:w-[360px] flex flex-col gap-6">
        {/* Section Header: Eyebrow, Title, Subtitle */}
        <div>
          {/* Eyebrow with orange line */}
          <div className="flex items-center gap-2 mb-2">
            <span className="w-5 h-[2px] bg-[#C94726] rounded-full" />
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#C94726] uppercase">
              EXPLORE MARS
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-display font-extrabold text-[36px] xl:text-[40px] text-[#111111] leading-[1.08] tracking-tight">
            Explore Mars
          </h1>

          {/* Description */}
          <p className="text-[14.5px] text-[#666666] mt-2.5 leading-relaxed max-w-[420px]">
            Navigate the Red Planet with real NASA mission data, explore key regions, and study the terrain in scientific detail.
          </p>
        </div>

        {/* Sidebar Controls Card */}
        <div className="bg-white rounded-[22px] border border-[#EAEAEA] shadow-sm p-4 flex flex-col gap-4">
          {/* 6.1 View Selector (Segmented Button) */}
          <div className="grid grid-cols-2 p-1 bg-[#F5F5F7] rounded-[15px] border border-[#EAEAEA]">
            <button
              onClick={() => onViewModeChange('global')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-[12px] text-[13px] font-semibold transition-all duration-200 ${
                viewMode === 'global'
                  ? 'bg-white text-[#C94726] shadow-sm border border-[#C94726]/30'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Global View</span>
            </button>

            <button
              onClick={() => onViewModeChange('regional')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-[12px] text-[13px] font-semibold transition-all duration-200 ${
                viewMode === 'regional'
                  ? 'bg-white text-[#C94726] shadow-sm border border-[#C94726]/30'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              <Mountain className="w-4 h-4" />
              <span>Regional View</span>
            </button>
          </div>

          {/* 7. Destinations Accordion */}
          <div className="border border-[#EAEAEA] rounded-[18px] overflow-hidden bg-white">
            <button
              onClick={() => setDestinationsOpen(!destinationsOpen)}
              className="w-full flex items-center justify-between p-3.5 bg-[#FAFAFA] hover:bg-[#F2F2F2] transition-colors text-left"
              aria-expanded={destinationsOpen}
            >
              <div className="flex items-center gap-2 text-[#111111]">
                <MapPin className="w-4 h-4 text-[#C94726]" />
                <span className="font-bold text-[14px]">Destinations</span>
                <span className="text-[11px] font-semibold text-[#888888] bg-white px-2 py-0.5 rounded-full border border-[#EAEAEA]">
                  4
                </span>
              </div>
              {destinationsOpen ? (
                <ChevronUp className="w-4 h-4 text-[#888888]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#888888]" />
              )}
            </button>

            {destinationsOpen && (
              <div className="p-2 space-y-1 divide-y divide-[#F5F5F5]">
                {DESTINATIONS.map((dest) => {
                  const isSelected = selectedDestination.id === dest.id;
                  return (
                    <button
                      key={dest.id}
                      onClick={() => onSelectDestination(dest)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-[12px] text-left transition-all duration-200 ${
                        isSelected
                          ? 'bg-[#FCE9E1] text-[#C94726] font-semibold'
                          : 'hover:bg-[#FAFAFA] text-[#333333]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSelected ? 'bg-[#C94726]' : 'bg-[#CCCCCC]'
                          }`}
                        />
                        <span className="text-[13px]">{dest.name}</span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 ${
                          isSelected ? 'text-[#C94726]' : 'text-[#CCCCCC]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 8. Map Layers Accordion */}
          <div className="border border-[#EAEAEA] rounded-[18px] overflow-hidden bg-white">
            <button
              onClick={() => setLayersOpen(!layersOpen)}
              className="w-full flex items-center justify-between p-3.5 bg-[#FAFAFA] hover:bg-[#F2F2F2] transition-colors text-left"
              aria-expanded={layersOpen}
            >
              <div className="flex items-center gap-2 text-[#111111]">
                <Layers className="w-4 h-4 text-[#C94726]" />
                <span className="font-bold text-[14px]">Map Layers</span>
                <span className="text-[11px] font-semibold text-[#888888] bg-white px-2 py-0.5 rounded-full border border-[#EAEAEA]">
                  6
                </span>
              </div>
              {layersOpen ? (
                <ChevronUp className="w-4 h-4 text-[#888888]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#888888]" />
              )}
            </button>

            {layersOpen && (
              <div className="p-2 space-y-2">
                {MAP_LAYERS.map((layer) => {
                  const isEnabled = !!activeLayers[layer.id];
                  return (
                    <div
                      key={layer.id}
                      className={`flex items-center justify-between p-2 rounded-[13px] transition-all duration-200 border ${
                        isEnabled
                          ? 'bg-[#FAFAFA] border-[#EAEAEA] shadow-2xs'
                          : 'bg-white border-transparent hover:bg-[#FAFAFA]'
                      }`}
                    >
                      {/* Layer Thumbnail & Name */}
                      <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                        {getLayerThumbnail(layer.id)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-medium text-[#111111] truncate">
                              {layer.name}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#888888] block truncate">
                            {layer.resolution}
                          </span>
                        </div>
                      </div>

                      {/* Right: Info Icon & Real Toggle Switch */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedLayerInfo(layer)}
                          className="p-1 text-[#888888] hover:text-[#C94726] rounded-full hover:bg-white transition-colors"
                          title="View Layer Provenance"
                          aria-label={`View info for ${layer.name}`}
                        >
                          <Info className="w-4 h-4" />
                        </button>

                        {/* Functional Toggle Switch */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isEnabled}
                          onClick={() => onToggleLayer(layer.id)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#C94726] focus:ring-offset-1 ${
                            isEnabled ? 'bg-[#C94726]' : 'bg-[#E5E5E5]'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              isEnabled ? 'translate-x-5' : 'translate-x-0'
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
