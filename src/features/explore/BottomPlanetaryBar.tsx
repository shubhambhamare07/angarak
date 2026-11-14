import React, { useState } from 'react';
import { Info, ExternalLink } from 'lucide-react';

export const BottomPlanetaryBar: React.FC = () => {
  const [infoOpen, setInfoOpen] = useState(false);

  const metrics = [
    { label: 'Diameter', value: '6,779 km', badge: 'MEASURED' },
    { label: 'Gravity', value: '3.71 m/s²', badge: 'MEASURED' },
    { label: 'Rotation Period', value: '24 h 37 min', badge: 'MEASURED' },
    { label: 'Solar Day (Sol)', value: '24 h 39 min', badge: 'MEASURED' },
  ];

  return (
    <>
      <footer 
        className="w-full bg-white/95 backdrop-blur-md border border-[#EAEAEA] rounded-[18px] px-6 py-3 shadow-xs flex flex-wrap items-center justify-between gap-4 select-none"
        aria-label="Mars Planetary Telemetry Bar"
      >
        {/* Left: Planetary Identification */}
        <div className="flex items-center gap-3">
          {/* Circular Mars Graphic */}
          <div className="relative w-8 h-8 rounded-full overflow-hidden shadow-xs flex-shrink-0 border border-[#C94726]/30">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <defs>
                <radialGradient id="footerMarsGrad" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#F49575" />
                  <stop offset="40%" stopColor="#C94726" />
                  <stop offset="80%" stopColor="#7E240D" />
                  <stop offset="100%" stopColor="#3B0E03" />
                </radialGradient>
              </defs>
              <circle cx="50" cy="50" r="49" fill="url(#footerMarsGrad)" />
              <ellipse cx="60" cy="38" rx="8" ry="6" fill="#581708" opacity="0.65" />
              <ellipse cx="36" cy="64" rx="11" ry="8" fill="#4B1306" opacity="0.6" />
            </svg>
          </div>

          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-display font-bold text-[14px] text-[#111111]">
                Mars
              </span>
              <span className="text-[12px] text-[#737373]">
                / Planetary View
              </span>
            </div>
            <span className="text-[10px] text-[#858585] mt-0.5 block leading-none font-mono">
              IAU 2000 Mars Reference Ellipsoid
            </span>
          </div>
        </div>

        {/* Center: Planetary Geodetic Measurements */}
        <div className="flex items-center gap-6 sm:gap-8 lg:gap-10">
          {metrics.map((m, idx) => (
            <div key={idx} className="flex flex-col text-left">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#737373] leading-none mb-1">
                {m.label}
              </span>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-mono font-bold text-[13px] text-[#111111]">
                  {m.value}
                </span>
                <span className="text-[8px] font-mono font-bold text-blue-700 bg-blue-50 px-1 py-0.5 rounded border border-blue-200">
                  {m.badge}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Info Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setInfoOpen(true)}
            className="flex items-center gap-1.5 text-[12px] font-medium text-[#737373] hover:text-[#C94726] transition-colors p-1.5 rounded-lg hover:bg-[#FAFAFA]"
            title="Geodesy Information"
            aria-label="View Mars Geodesy Information"
          >
            <Info className="w-4 h-4" />
            <span className="hidden md:inline">Telemetry Details</span>
          </button>
        </div>
      </footer>

      {/* Geodesy Information Modal */}
      {infoOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInfoOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl border border-[#EAEAEA] shadow-2xl max-w-md w-full p-6 text-left animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
              <h3 className="font-display font-bold text-[16px] text-[#111111]">
                Mars Geodesy & Astrodynamic Constants
              </h3>
              <button
                onClick={() => setInfoOpen(false)}
                className="text-[#888888] hover:text-[#111111] text-lg font-semibold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[12.5px] text-[#333333]">
              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <span className="font-bold block text-[#111111]">Volumetric Mean Radius</span>
                <span className="font-mono text-[#666666]">3,389.5 ± 0.2 km (Equatorial: 3,396.2 km, Polar: 3,376.2 km)</span>
              </div>
              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <span className="font-bold block text-[#111111]">Surface Gravitational Acceleration</span>
                <span className="font-mono text-[#666666]">3.72076 m/s² (0.3794 g at equatorial reference datum)</span>
              </div>
              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <span className="font-bold block text-[#111111]">Sidereal & Solar Day</span>
                <span className="font-mono text-[#666666]">Sidereal: 24h 37m 22.66s | Mean Sol: 24h 39m 35.244s</span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#F0F0F0] flex justify-between items-center text-[11px] text-[#888888]">
              <span>Reference: IAU WGCCRE (2000/2015)</span>
              <a
                href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html"
                target="_blank"
                rel="noreferrer"
                className="text-[#C94726] font-semibold hover:underline flex items-center gap-1"
              >
                <span>NASA Fact Sheet</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

