import React, { useState } from 'react';
import { CheckCircle2, Maximize2, Crosshair, ExternalLink, X } from 'lucide-react';
import { Destination } from '../../data/destinations';

interface DestinationDetailPanelProps {
  destination: Destination;
  onFlyToDestination: () => void;
  viewMode: 'global' | 'regional';
}

export const DestinationDetailPanel: React.FC<DestinationDetailPanelProps> = ({
  destination,
  onFlyToDestination,
  viewMode,
}) => {
  const [imageModalOpen, setImageModalOpen] = useState(false);

  return (
    <>
      <aside 
        className="w-full xl:w-[380px] 2xl:w-[390px] bg-white rounded-[22px] border border-[#EAEAEA] shadow-sm p-5 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-160px)]"
        aria-label="Destination Information Panel"
      >
        {/* Top Image Card */}
        <div className="relative w-full h-[160px] rounded-[14px] overflow-hidden bg-[#F7F8FA] border border-[#EAEAEA] group">
          <img
            src={destination.previewImage}
            alt={destination.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none" />

          {/* Expand Image Button */}
          <button
            onClick={() => setImageModalOpen(true)}
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-lg bg-black/40 hover:bg-black/60 text-white backdrop-blur-md flex items-center justify-center transition-all duration-200 hover:scale-105"
            title="Expand Full Preview"
            aria-label="Expand Image"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Floating Category Tag */}
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-medium uppercase tracking-wider backdrop-blur-md">
            {destination.type}
          </span>
        </div>

        {/* Header & Verification Badge */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-extrabold text-[26px] text-[#111111] leading-tight">
              {destination.displayName}
            </h2>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF7F0] border border-[#D1F0DC] text-[#25865A] text-[11px] font-semibold whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{destination.verificationStatus}</span>
            </div>
          </div>
          <p className="text-[13px] text-[#737373] mt-0.5 font-medium">
            {destination.subtitle}
          </p>
        </div>

        {/* Metadata Table with Epistemic Badges */}
        <div className="rounded-[16px] border border-[#EAEAEA] bg-[#FAFAFA] divide-y divide-[#EAEAEA] overflow-hidden text-[12px]">
          {destination.metrics.map((m, idx) => (
            <div key={idx} className="flex items-center justify-between px-3.5 py-2.5 hover:bg-white/80 transition-colors">
              <span className="text-[#737373] font-medium">{m.label}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-[#111111] text-[12.5px]">
                  {m.value}
                </span>
                <span 
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border leading-none ${
                    m.badge === 'MEASURED' 
                      ? 'bg-blue-50 text-blue-700 border-blue-200' 
                      : m.badge === 'DERIVED'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : m.badge === 'SIMULATED'
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                  }`}
                  title={m.provenance}
                >
                  {m.badge}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Scientific Significance */}
        <div className="p-3.5 rounded-[16px] bg-[#FAFAFA] border border-[#EAEAEA]">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C94726]" />
            <span>Scientific Significance</span>
          </h3>
          <p className="text-[12.5px] text-[#666666] leading-relaxed">
            {destination.scientificSignificance}
          </p>
        </div>

        {/* Primary Action Button: Fly to Destination */}
        <button
          onClick={onFlyToDestination}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-[14px] border-2 border-[#111111] bg-white hover:bg-[#111111] text-[#111111] hover:text-white text-[13.5px] font-bold shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
        >
          <Crosshair className="w-4 h-4 text-[#C94726]" />
          <span>
            {viewMode === 'regional' 
              ? `Centred on ${destination.displayName}` 
              : `Fly to ${destination.displayName}`}
          </span>
        </button>

        {/* Source Citation */}
        <p className="text-[10px] text-[#858585] text-center leading-normal">
          Source: {destination.verificationSource}
        </p>
      </aside>

      {/* Expanded Image Modal */}
      {imageModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setImageModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-[#EAEAEA] animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video w-full bg-black">
              <img
                src={destination.previewImage}
                alt={destination.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setImageModalOpen(false)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all duration-200"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold text-[20px] text-[#111111]">
                  {destination.displayName} — Orbital Remote Sensing
                </h3>
                <span className="text-[12px] font-semibold text-[#25865A] bg-[#EBF7F0] px-2.5 py-1 rounded-full border border-[#D1F0DC]">
                  {destination.verificationStatus}
                </span>
              </div>
              <p className="text-[13px] text-[#666666] leading-relaxed mb-4">
                {destination.imageCaption}
              </p>
              <div className="pt-3 border-t border-[#F0F0F0] flex items-center justify-between text-[11px] text-[#858585]">
                <span>Archive: {destination.verificationSource}</span>
                <a
                  href="https://astrogeology.usgs.gov/search/map/Mars"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#C94726] font-semibold hover:underline"
                >
                  <span>USGS Astrogeology Archive</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
