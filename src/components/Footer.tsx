import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, ShieldCheck, Compass, Database } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#FAFAFA] border-t border-[#EAEAEA] text-[#111111]">
      <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 py-16">
        
        {/* Top Tier: Brand & Core Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-14 border-b border-[#EAEAEA]">
          
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden shadow-sm flex-shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <radialGradient id="ftMarsGrad" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#F49575" />
                      <stop offset="40%" stopColor="#C94726" />
                      <stop offset="80%" stopColor="#7E240D" />
                      <stop offset="100%" stopColor="#3B0E03" />
                    </radialGradient>
                  </defs>
                  <circle cx="50" cy="50" r="49" fill="url(#ftMarsGrad)" />
                  <ellipse cx="60" cy="38" rx="8" ry="6" fill="#581708" opacity="0.65" />
                  <ellipse cx="36" cy="64" rx="11" ry="8" fill="#4B1306" opacity="0.6" />
                </svg>
              </div>
              <div className="flex items-baseline gap-1.5 select-none">
                <span className="font-display font-extrabold text-[22px] tracking-tight text-[#111111]">
                  ANGARAK
                </span>
                <span className="font-sans font-medium text-[14px] text-[#666666]">
                  (अंगारक)
                </span>
              </div>
            </Link>
            
            <p className="font-sans text-[14px] text-[#666666] leading-relaxed max-w-sm">
              Every step on Mars. Mapped. Measured. Mission-ready. An evidence-graded planetary exploration intelligence platform developed for the NASA International Space Apps Challenge 2026.
            </p>

            {/* Epistemic Badges Summary */}
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                [MEASURED]
              </span>
              <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                [DERIVED]
              </span>
              <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                [ASSUMED]
              </span>
              <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                [SIMULATED]
              </span>
            </div>
          </div>

          {/* Column 2: Exploration Platform */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-[14px] text-[#111111] uppercase tracking-wider">
              Exploration
            </h4>
            <ul className="space-y-2 text-[14px] text-[#666666]">
              <li>
                <Link to="/explore" className="hover:text-mars-accent transition-colors">
                  Explore Mars
                </Link>
              </li>
              <li>
                <Link to="/terrain" className="hover:text-mars-accent transition-colors">
                  Terrain Intelligence
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-mars-accent transition-colors">
                  Mission Planner
                </Link>
              </li>
              <li>
                <Link to="/science" className="hover:text-mars-accent transition-colors">
                  Science Explorer
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Mission Operations */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-[14px] text-[#111111] uppercase tracking-wider">
              Operations
            </h4>
            <ul className="space-y-2 text-[14px] text-[#666666]">
              <li>
                <Link to="/rover-replay" className="hover:text-mars-accent transition-colors">
                  Curiosity Rover Replay
                </Link>
              </li>
              <li>
                <Link to="/mission" className="hover:text-mars-accent transition-colors">
                  Astronaut Mission Mode
                </Link>
              </li>
              <li>
                <Link to="/data" className="hover:text-mars-accent transition-colors">
                  NASA Data & Sources
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Scientific Provenance */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-[14px] text-[#111111] uppercase tracking-wider">
              NASA Mission Sources
            </h4>
            <ul className="space-y-2 text-[13px] text-[#666666]">
              <li>MRO HiRISE (1 m/px DTM)</li>
              <li>MRO CTX (6 m/px Imagery)</li>
              <li>MSL Curiosity Ground Tracks</li>
              <li>MGS MOLA (Areoid Datum)</li>
              <li>USGS Gale Merged DEM v3</li>
            </ul>
          </div>
        </div>

        {/* Bottom Tier: Statutory Disclaimer & Credits */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px] text-[#858585]">
          <p className="max-w-2xl leading-relaxed">
            ANGARAK is an independent hackathon project developed for the NASA International Space Apps Challenge 2026 under the track: <em>"Interplanetary Survival Guide: Martian Map"</em>. All planetary datasets are open data products provided by NASA, JPL-Caltech, and USGS. This software is not endorsed, certified, or sponsored by NASA or ISRO.
          </p>
          <div className="flex-shrink-0 text-left md:text-right">
            <span>© 2026 ANGARAK Project Contributors. Open Source (MIT).</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

