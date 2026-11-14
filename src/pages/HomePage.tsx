import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { PlanetaryProfile } from '../components/PlanetaryProfile';
import { FeaturedGaleCard } from '../components/FeaturedGaleCard';
import { 
  Play, 
  Layers, 
  Route as RouteIcon, 
  Crosshair
} from 'lucide-react';

export const HomePage: React.FC = () => {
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
            className="w-full h-full object-cover object-center animate-hero-bg"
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
            <div className="lg:col-span-5 flex flex-col text-left z-20 pt-1 animate-hero-fade">
              
              {/* Eyebrow Label with terracotta bar */}
              <div className="flex items-center gap-2.5 mb-3.5 select-none">
                <span className="w-5 h-[2.5px] bg-[#C94726] inline-block rounded-full" />
                <span className="text-[11px] font-bold tracking-[0.22em] text-[#C94726] uppercase font-mono">
                  PLANETARY EXPLORATION INTELLIGENCE
                </span>
              </div>

              {/* Main Headline: Exactly two lines */}
              <h1 className="font-extrabold text-[48px] xl:text-[54px] 2xl:text-[58px] leading-[1.04] tracking-[-0.035em] text-[#111111] mb-3.5 max-w-[540px] animate-hero-fade-delay-1">
                A new perspective <br />
                on <span className="text-[#C94726] italic font-serif">Mars.</span>
              </h1>

              {/* Description Copy */}
              <p className="text-[15px] leading-[1.5] text-[#444444] max-w-[460px] mb-6 font-normal animate-hero-fade-delay-1">
                Explore the Martian surface with real NASA mission data, understand terrain uncertainty, and plan evidence-based exploration traverses for future human missions.
              </p>

              {/* Dual Action CTA Buttons */}
              <div className="flex items-center gap-3.5 mb-6 animate-hero-fade-delay-2">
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
              <div className="grid grid-cols-1 gap-2.5 border-t border-[#EAEAEA] max-w-[490px] pt-3 animate-hero-fade-delay-3">
                {/* Feature 1: Real NASA Data */}
                <Link 
                  to="/data" 
                  className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8E8E8] bg-white px-3.5 py-3 text-left shadow-[0_3px_10px_rgba(17,17,17,0.045)] transition-all hover:-translate-y-0.5 hover:border-[#D9D9D9] hover:shadow-[0_6px_16px_rgba(17,17,17,0.08)]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] border border-[#E0E0E0] p-1.5 shadow-2xs group-hover:border-[#C94726]/40 transition-colors">
                    <img 
                      src="/images/nasa-seal-logo.webp" 
                      alt="NASA Official Seal" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-[14px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Real NASA Data
                    </h2>
                    <p className="text-[11.5px] text-[#737373] leading-tight mt-1">
                      Orbital & Rover Missions
                    </p>
                  </div>
                </Link>

                {/* Feature 2: Terrain-Aware */}
                <Link 
                  to="/terrain" 
                  className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8E8E8] bg-white px-3.5 py-3 text-left shadow-[0_3px_10px_rgba(17,17,17,0.045)] transition-all hover:-translate-y-0.5 hover:border-[#D9D9D9] hover:shadow-[0_6px_16px_rgba(17,17,17,0.08)]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF3F0] text-[#C94726] transition-colors group-hover:bg-[#FBE9E4]">
                    <RouteIcon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-[14px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Terrain-Aware
                    </h2>
                    <p className="text-[11.5px] text-[#737373] leading-tight mt-1">
                      Evidence-Guided Routes
                    </p>
                  </div>
                </Link>

                {/* Feature 3: Curiosity Validated */}
                <Link 
                  to="/rover-replay" 
                  className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8E8E8] bg-white px-3.5 py-3 text-left shadow-[0_3px_10px_rgba(17,17,17,0.045)] transition-all hover:-translate-y-0.5 hover:border-[#D9D9D9] hover:shadow-[0_6px_16px_rgba(17,17,17,0.08)]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF3F0] text-[#C94726] transition-colors group-hover:bg-[#FBE9E4]">
                    <Crosshair className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-[14px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Curiosity Validated
                    </h2>
                    <p className="text-[11.5px] text-[#737373] leading-tight mt-1">
                      Ground-Truth Replay
                    </p>
                  </div>
                </Link>
              </div>

            </div>

            {/* Empty center-right spacer where the Mars globe in background is naturally visible */}
            <div className="hidden lg:block lg:col-span-5" />

            {/* Right Mars Profile Column (Cols 11 to 12) */}
            <div className="hidden lg:block lg:col-span-2 pt-2 flex justify-end animate-hero-slide-right">
              <div className="w-full max-w-[230px] ml-auto rounded-[18px] border border-[#E8E8E8] bg-white px-4 py-4 shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
                <PlanetaryProfile />
              </div>
            </div>

          </div>

          {/* Lower Hero Foreground Layer: Featured Destination Card (Left) */}
          <div className="relative w-full flex items-end justify-between pb-5 z-20 animate-hero-fade-delay-2">
            <FeaturedGaleCard />

            {/* Astronaut & Rover are situated in the background artwork on the right */}
          </div>

        </div>

      </main>
    </div>
  );
};
