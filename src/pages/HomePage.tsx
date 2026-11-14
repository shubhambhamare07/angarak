import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { MarsGlobe3D } from '../features/globe/MarsGlobe3D';
import { ForegroundAstronautRover3D } from '../features/globe/ForegroundAstronautRover3D';
import { PlanetaryProfile } from '../components/PlanetaryProfile';
import { FeaturedGaleCard } from '../components/FeaturedGaleCard';
import { Footer } from '../components/Footer';
import { 
  Play, 
  Layers, 
  Route as RouteIcon, 
  Crosshair, 
  ArrowRight,
  ShieldCheck,
  Mountain,
  Eye,
  CheckCircle2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col overflow-x-hidden antialiased">
      {/* 1. Global Navigation Bar */}
      <Navbar />

      {/* 2. Main Hero Viewport (Matching Reference Composition 1672 x 941) */}
      <main className="relative w-full min-h-[calc(100vh-70px)] lg:h-[871px] lg:max-h-[871px] flex flex-col justify-between overflow-hidden bg-white">
        
        {/* Layer 1: Background Martian Landscape spanning the lower half */}
        <div className="absolute bottom-0 left-0 w-full h-[360px] sm:h-[420px] lg:h-[480px] pointer-events-none select-none overflow-hidden z-0">
          <img 
            src="/images/martian-landscape-hero.png"
            alt="Cinematic Martian landscape terrain with regolith and layered mountains"
            className="w-full h-full object-cover object-bottom"
          />
          {/* Top gradient blend fading naturally into the white hero background */}
          <div className="absolute inset-0 bg-gradient-to-b from-white via-white/30 to-transparent pointer-events-none" />
        </div>

        {/* Layer 2: Main Upper Content, Globe & Profile Grid */}
        <div className="relative z-10 max-w-[1720px] w-full mx-auto px-6 sm:px-10 lg:px-14 pt-6 sm:pt-10 lg:pt-12 pb-4 flex-1 flex flex-col justify-between">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Editorial Section (Cols 1 to 5) */}
            <div className="lg:col-span-5 flex flex-col text-left z-20 pt-2">
              
              {/* Eyebrow Label with short orange line */}
              <div className="flex items-center gap-3 mb-4 select-none">
                <span className="w-[30px] h-[2.5px] bg-[#C94726] rounded-full inline-block" />
                <span className="font-display font-medium text-[12px] sm:text-[12.5px] tracking-[0.25em] text-[#111111] uppercase">
                  PLANETARY EXPLORATION INTELLIGENCE
                </span>
              </div>

              {/* Main Heading: Exactly Two Lines at target desktop viewport */}
              <h1 className="font-display font-extrabold text-[52px] sm:text-[66px] lg:text-[74px] 2xl:text-[78px] leading-[1.02] tracking-[-0.035em] text-[#111111] mb-5 max-w-[580px]">
                A new perspective <br />
                on <span className="text-[#C94726] font-display italic font-extrabold">Mars.</span>
              </h1>

              {/* Description Copy: Approx 3 lines */}
              <p className="font-sans font-normal text-[16px] sm:text-[18.5px] lg:text-[19px] leading-[1.46] text-[#666666] max-w-[550px] mb-7 sm:mb-8">
                Explore the Martian surface with real NASA mission data, understand terrain uncertainty, and plan evidence-based exploration traverses for future human missions.
              </p>

              {/* Dual Action CTAs */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-5 mb-8 sm:mb-9">
                {/* Primary CTA: Explore Mars */}
                <Link
                  to="/explore"
                  className="group relative inline-flex items-center justify-center gap-3 bg-[#C94726] hover:bg-[#B53C1D] text-white text-[16px] font-bold px-8 sm:px-9 py-3.5 sm:py-4 rounded-full shadow-[0_6px_20px_rgba(201,71,38,0.22)] hover:shadow-[0_10px_28px_rgba(201,71,38,0.32)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none"
                >
                  <Play className="w-4 h-4 fill-current transition-transform duration-200 group-hover:scale-110" />
                  <span>Explore Mars</span>
                </Link>

                {/* Secondary CTA: Plan a Marswalk */}
                <Link
                  to="/planner"
                  className="group relative inline-flex items-center justify-center gap-3 bg-white hover:bg-[#FAFAFA] text-[#111111] text-[16px] font-bold px-8 sm:px-9 py-3.5 sm:py-4 rounded-full border border-[#EAEAEA] hover:border-[#C94726] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none"
                >
                  <RouteIcon className="w-5 h-5 text-[#C94726] transition-transform duration-200 group-hover:scale-110" />
                  <span>Plan a Marswalk</span>
                </Link>
              </div>

              {/* Three Product Feature Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-3 pb-2 border-t border-[#EAEAEA] max-w-[560px]">
                
                {/* Indicator 1: Real NASA Data */}
                <Link 
                  to="/data" 
                  className="group flex items-start gap-2.5 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform flex-shrink-0">
                    <Layers className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-[14.5px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Real NASA Data
                    </h2>
                    <p className="font-sans text-[12px] text-[#858585] leading-tight mt-1">
                      Orbital & Rover Missions
                    </p>
                  </div>
                </Link>

                {/* Indicator 2: Terrain-Aware */}
                <Link 
                  to="/terrain" 
                  className="group flex items-start gap-2.5 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform flex-shrink-0">
                    <RouteIcon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-[14.5px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Terrain-Aware
                    </h2>
                    <p className="font-sans text-[12px] text-[#858585] leading-tight mt-1">
                      Evidence-Guided Routes
                    </p>
                  </div>
                </Link>

                {/* Indicator 3: Curiosity Validated */}
                <Link 
                  to="/rover-replay" 
                  className="group flex items-start gap-2.5 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform flex-shrink-0">
                    <Crosshair className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-[14.5px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                      Curiosity Validated
                    </h2>
                    <p className="font-sans text-[12px] text-[#858585] leading-tight mt-1">
                      Ground-Truth Replay
                    </p>
                  </div>
                </Link>
              </div>

            </div>

            {/* Central Large 3D Mars Globe (Cols 6 to 10) */}
            <div className="lg:col-span-5 h-[440px] sm:h-[520px] lg:h-[590px] 2xl:h-[630px] relative flex items-center justify-center">
              <MarsGlobe3D onSelectGaleCrater={() => navigate('/explore')} />
            </div>

            {/* Right Mars Profile Column (Cols 11 to 12) */}
            <div className="hidden lg:block lg:col-span-2 pt-6 pl-2 2xl:pl-6">
              <PlanetaryProfile />
            </div>

          </div>

          {/* Lower Hero Foreground Layer: Featured Destination Card (Left) & 3D Astronaut + Rover (Right) */}
          <div className="relative w-full flex items-end justify-between min-h-[150px] mt-2">
            
            {/* Featured Gale Crater Card (Lower-Left Foreground) */}
            <div className="z-30 w-full max-w-[645px]">
              <FeaturedGaleCard imageSrc="/images/gale-crater-aerial.png" />
            </div>

            {/* 3D Foreground Astronaut & Rover (Lower-Right Foreground sitting on terrain) */}
            <div className="hidden lg:block absolute right-0 bottom-[-15px] w-[620px] h-[340px] z-20 pointer-events-none">
              <ForegroundAstronautRover3D className="w-full h-full" />
            </div>

          </div>

        </div>

      </main>

      {/* ========================================================================= */}
      {/* 3. Below-the-Fold Exploration Sections (Editorial Storytelling)           */}
      {/* ========================================================================= */}

      {/* Section A: "A planet. A thousand discoveries." */}
      <section className="w-full py-24 sm:py-32 bg-white border-t border-[#EAEAEA]">
        <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 text-left">
          
          <div className="max-w-2xl mb-16">
            <span className="font-display font-semibold text-[13px] text-[#C94726] uppercase tracking-wider block mb-2">
              Planetary Surface Intelligence
            </span>
            <h2 className="font-display font-extrabold text-[36px] sm:text-[48px] text-[#111111] tracking-tight leading-tight">
              A planet. A thousand discoveries.
            </h2>
            <p className="font-sans text-[17px] text-[#666666] mt-4 leading-relaxed">
              ANGARAK synthesizes authentic elevation, orbital imagery, and rover telemetry from NASA missions into an integrated planetary analysis environment.
            </p>
          </div>

          {/* 3 Interactive Destination Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Card 1: Explore the Surface */}
            <div 
              onClick={() => navigate('/explore')}
              className="group cursor-pointer rounded-[24px] border border-[#EAEAEA] bg-white p-8 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#C94726] mb-6 group-hover:scale-110 transition-transform">
                  <Eye className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[22px] text-[#111111] mb-3">
                  Explore the Surface
                </h3>
                <p className="font-sans text-[15px] text-[#666666] leading-relaxed">
                  Navigate high-resolution 3D planetary terrain with genuine orbital data from MRO, Mars Express, and Mars Global Surveyor.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-2 text-[14px] font-bold text-[#C94726]">
                <span>Launch Explorer</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>

            {/* Card 2: Understand the Terrain */}
            <div 
              onClick={() => navigate('/terrain')}
              className="group cursor-pointer rounded-[24px] border border-[#EAEAEA] bg-white p-8 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#C94726] mb-6 group-hover:scale-110 transition-transform">
                  <Mountain className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[22px] text-[#111111] mb-3">
                  Understand the Terrain
                </h3>
                <p className="font-sans text-[15px] text-[#666666] leading-relaxed">
                  Inspect digital elevation models, derived slopes, surface roughness, and data certainty with our Terrain Evidence Mask.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-2 text-[14px] font-bold text-[#C94726]">
                <span>Inspect Terrain</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>

            {/* Card 3: Plan with Confidence */}
            <div 
              onClick={() => navigate('/planner')}
              className="group cursor-pointer rounded-[24px] border border-[#EAEAEA] bg-white p-8 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-center text-[#C94726] mb-6 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[22px] text-[#111111] mb-3">
                  Plan with Confidence
                </h3>
                <p className="font-sans text-[15px] text-[#666666] leading-relaxed">
                  Compute evidence-aware traverse paths that balance travel distance, slope hazards, and terrain uncertainty.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-2 text-[14px] font-bold text-[#C94726]">
                <span>Open Planner</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Section B: The Scientific Heart — Terrain Evidence Routing Equation */}
      <section className="w-full py-24 sm:py-32 bg-[#FAFAFA] border-t border-[#EAEAEA]">
        <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 text-left">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6">
              <span className="font-display font-semibold text-[13px] text-[#C94726] uppercase tracking-wider block mb-2">
                Core Innovation
              </span>
              <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] text-[#111111] tracking-tight leading-tight mb-6">
                Evidence-weighted pathfinding across alien topography.
              </h2>
              <p className="font-sans text-[17px] text-[#666666] leading-relaxed mb-6">
                Standard pathfinding algorithms treat all raster pixels equally. ANGARAK introduces an uncertainty penalty based on instrument provenance — steering missions away from unverified terrain voids.
              </p>
              <div className="flex items-center gap-4 text-[14px] font-semibold text-[#111111]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#25865A]" />
                  <span>HiRISE 0.25m Precision</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#25865A]" />
                  <span>CTX Morphological Baselines</span>
                </div>
              </div>
            </div>

            {/* Equation Presentation Card */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#EAEAEA] shadow-sm text-left">
                <span className="text-[12px] font-mono uppercase tracking-wider text-[#888888] block mb-4">
                  MATHEMATICAL TRAVERSE COST FORMULATION
                </span>
                <div className="py-6 px-4 bg-[#FAFAFA] rounded-2xl border border-[#F0F0F0] text-center my-4 overflow-x-auto">
                  <div className="font-mono text-[18px] sm:text-[22px] font-bold text-[#111111] tracking-tight">
                    C(u, v) = w<sub>d</sub>·d + w<sub>s</sub>·S + w<sub>h</sub>·H + w<sub>u</sub>·U
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-[13px] text-[#666666] mt-6">
                  <div><strong className="text-[#111111]">d:</strong> Surface Distance (m)</div>
                  <div><strong className="text-[#111111]">S:</strong> Horn Slope Gradient (deg)</div>
                  <div><strong className="text-[#111111]">H:</strong> Surface Roughness Penalty</div>
                  <div><strong className="text-[#C94726]">U:</strong> Terrain Evidence Uncertainty</div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Global Scientific Footer */}
      <Footer />
    </div>
  );
};
