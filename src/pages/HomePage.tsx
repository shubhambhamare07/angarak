import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { PlanetaryProfile } from '../components/PlanetaryProfile';
import { 
  Play, 
  Layers, 
  Route as RouteIcon, 
  Crosshair, 
  ArrowRight
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-white text-[#111111] flex flex-col antialiased font-sans select-none relative">
      {/* 1. Global Consistent Header */}
      <Navbar />

      {/* 2. Main Hero Section — Formatted for desktop viewport with ZERO page scrolling */}
      <main className="relative w-full flex-1 flex flex-col justify-between overflow-hidden">
        
        {/* Layer 0: User-Provided Martian Exploration Artwork Background */}
        <div className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0">
          <img 
            src="/images/background-image-home-screen.png"
            alt="Martian exploration landscape with Mars globe, astronaut and rover"
            className="w-full h-full object-cover object-center"
          />
          
          {/* Epistemic badge for synthetic demonstration visual */}
          <div className="absolute bottom-3 right-4 z-10 pointer-events-auto">
            <span className="text-[9px] font-mono font-medium text-white/90 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/20 shadow-xs">
              [SYNTHETIC DEMO VISUAL — HERO ARTWORK]
            </span>
          </div>
        </div>

        {/* Layer 1: Foreground Hero Content */}
        <div className="relative z-10 max-w-[1600px] w-full mx-auto px-8 xl:px-12 pt-6 xl:pt-8 flex-1 flex flex-col justify-between">
          
          {/* Upper Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Editorial Section (Cols 1 to 5) */}
            <div className="lg:col-span-5 flex flex-col text-left z-20 pt-1">
              
              {/* Eyebrow Label with terracotta bar */}
              <div className="flex items-center gap-2.5 mb-3.5 select-none">
                <span className="w-5 h-[2.5px] bg-[#C94726] inline-block rounded-full" />
                <span className="text-[11px] font-bold tracking-[0.22em] text-[#C94726] uppercase font-mono">
                  PLANETARY EXPLORATION INTELLIGENCE
                </span>
              </div>

              {/* Main Headline: Exactly two lines */}
              <h1 className="font-extrabold text-[48px] xl:text-[54px] 2xl:text-[58px] leading-[1.04] tracking-[-0.035em] text-[#111111] mb-3.5 max-w-[540px]">
                A new perspective <br />
                on <span className="text-[#C94726] italic font-serif">Mars.</span>
              </h1>

              {/* Description Copy */}
              <p className="text-[15px] leading-[1.5] text-[#444444] max-w-[460px] mb-6 font-normal">
                Explore the Martian surface with real NASA mission data, understand terrain uncertainty, and plan evidence-based exploration traverses for future human missions.
              </p>

              {/* Dual Action CTA Buttons */}
              <div className="flex items-center gap-3.5 mb-6">
                {/* Primary CTA: Explore Mars */}
                <Link
                  to="/explore"
                  className="group relative inline-flex items-center justify-center gap-2.5 bg-[#C94726] hover:bg-[#B33B1D] text-white text-[14.5px] font-bold px-7 py-3 rounded-full shadow-[0_6px_20px_rgba(201,71,38,0.25)] hover:shadow-[0_8px_25px_rgba(201,71,38,0.35)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current transition-transform duration-200 group-hover:scale-110" />
                  <span>Explore Mars</span>
                </Link>

                {/* Secondary CTA: Plan a Marswalk */}
                <Link
                  to="/planner"
                  className="group relative inline-flex items-center justify-center gap-2.5 bg-white hover:bg-[#FAFAFA] text-[#111111] text-[14.5px] font-bold px-7 py-3 rounded-full border border-[#D5D5D5] hover:border-[#C94726] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none cursor-pointer"
                >
                  <RouteIcon className="w-4 h-4 text-[#C94726] transition-transform duration-200 group-hover:scale-110" />
                  <span>Plan a Marswalk</span>
                </Link>
              </div>

              {/* Three Product Feature Indicators */}
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#EAEAEA] max-w-[490px]">
                {/* Feature 1: Real NASA Data */}
                <Link 
                  to="/data" 
                  className="group flex items-start gap-2 text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[12.5px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Real NASA Data
                    </h2>
                    <p className="text-[10.5px] text-[#737373] leading-tight mt-0.5">
                      Orbital & Rover Missions
                    </p>
                  </div>
                </Link>

                {/* Feature 2: Terrain-Aware */}
                <Link 
                  to="/terrain" 
                  className="group flex items-start gap-2 text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform shrink-0">
                    <RouteIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[12.5px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Terrain-Aware
                    </h2>
                    <p className="text-[10.5px] text-[#737373] leading-tight mt-0.5">
                      Evidence-Guided Routes
                    </p>
                  </div>
                </Link>

                {/* Feature 3: Curiosity Validated */}
                <Link 
                  to="/rover-replay" 
                  className="group flex items-start gap-2 text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform shrink-0">
                    <Crosshair className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[12.5px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Curiosity Validated
                    </h2>
                    <p className="text-[10.5px] text-[#737373] leading-tight mt-0.5">
                      Ground-Truth Replay
                    </p>
                  </div>
                </Link>
              </div>

            </div>

            {/* Empty center-right spacer where the Mars globe in background is naturally visible */}
            <div className="hidden lg:block lg:col-span-5" />

            {/* Right Mars Profile Column (Cols 11 to 12) */}
            <div className="hidden lg:block lg:col-span-2 pt-2 flex justify-end">
              <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#EAEAEA] p-3.5 shadow-xs w-full max-w-[210px] ml-auto">
                <PlanetaryProfile />
              </div>
            </div>

          </div>

          {/* Lower Hero Foreground Layer: Featured Destination Card (Left) */}
          <div className="relative w-full flex items-end justify-between pb-5 z-20">
            {/* Featured Gale Crater Card (Lower-Left Foreground) */}
            <div 
              onClick={() => navigate('/explore')}
              className="w-full max-w-[480px] bg-white/95 backdrop-blur-md rounded-2xl border border-[#EAEAEA] shadow-md hover:shadow-lg p-3 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex items-center gap-3.5 group"
            >
              <div className="w-24 h-16 rounded-xl overflow-hidden shrink-0 border border-[#EAEAEA]">
                <img 
                  src="/images/gale-crater-aerial.png" 
                  alt="Gale Crater Aerial" 
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                />
              </div>

              <div className="flex-1 min-w-0 flex flex-col text-left">
                <span className="text-[10px] font-bold text-[#C94726] uppercase font-mono tracking-wider">
                  Featured Destination
                </span>
                <h3 className="text-[15px] font-extrabold text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                  Gale Crater
                </h3>
                <p className="text-[11.5px] text-[#666666] leading-snug line-clamp-1 mt-0.5">
                  A world-class natural laboratory with a rich record of past water and habitability.
                </p>
              </div>

              <div className="w-8 h-8 rounded-full bg-[#FAFAFA] border border-[#EAEAEA] group-hover:bg-[#C94726] group-hover:text-white group-hover:border-[#C94726] flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>

            {/* Astronaut & Rover are situated in the background artwork on the right */}
          </div>

        </div>

      </main>
    </div>
  );
};
