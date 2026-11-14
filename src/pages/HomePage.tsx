import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { MarsGlobe3D } from '../features/globe/MarsGlobe3D';
import { PlanetaryProfile } from '../components/PlanetaryProfile';
import { FeaturedGaleCard } from '../components/FeaturedGaleCard';
import { Footer } from '../components/Footer';
import { 
  Play, 
  Layers, 
  Route as RouteIcon, 
  Crosshair, 
  Compass, 
  ArrowRight,
  ShieldCheck,
  Activity,
  Mountain,
  Eye,
  CheckCircle2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col overflow-x-hidden">
      {/* 1. Global Navigation Bar */}
      <Navbar />

      {/* 2. Main Hero Viewport (Matching Reference Composition 1672 x 941) */}
      <main className="relative w-full min-h-[calc(100vh-70px)] lg:min-h-[920px] flex flex-col justify-between overflow-hidden bg-white">
        
        {/* Upper Hero Grid: Content, Globe & Profile */}
        <div className="relative z-10 max-w-[1720px] w-full mx-auto px-6 sm:px-10 lg:px-12 pt-8 sm:pt-12 lg:pt-16 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Editorial Section (Cols 1 to 5) */}
            <div className="lg:col-span-5 flex flex-col text-left z-20">
              
              {/* Eyebrow Label */}
              <div className="flex items-center gap-3 mb-5 animate-fadeIn">
                <span className="w-[34px] h-[3px] bg-[#C94726] rounded-full inline-block" />
                <span className="font-display font-medium text-[12px] sm:text-[13px] tracking-[0.25em] text-[#111111] uppercase select-none">
                  PLANETARY EXPLORATION INTELLIGENCE
                </span>
              </div>

              {/* Main Heading */}
              <h1 className="font-display font-extrabold text-[46px] sm:text-[64px] lg:text-[74px] 2xl:text-[80px] leading-[1.02] tracking-[-0.03em] text-[#111111] mb-6">
                A new perspective <br />
                on <span className="text-[#C94726] font-display italic font-extrabold">Mars.</span>
              </h1>

              {/* Description Copy */}
              <p className="font-sans font-normal text-[16px] sm:text-[18px] lg:text-[19px] leading-[1.45] text-[#666666] max-w-[540px] mb-8 sm:mb-10">
                Explore the Martian surface with real NASA mission data, understand terrain uncertainty, and plan evidence-based exploration traverses for future human missions.
              </p>

              {/* Dual Action CTAs */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-5 mb-10 sm:mb-12">
                {/* Primary CTA: Explore Mars */}
                <Link
                  to="/explore"
                  className="group relative inline-flex items-center justify-center gap-3 bg-[#C94726] hover:bg-[#B53C1D] text-white text-[16px] sm:text-[17px] font-bold px-8 sm:px-9 py-4 rounded-full shadow-[0_6px_20px_rgba(201,71,38,0.25)] hover:shadow-[0_10px_28px_rgba(201,71,38,0.35)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none"
                >
                  <Play className="w-4 h-4 fill-current transition-transform duration-200 group-hover:scale-110" />
                  <span>Explore Mars</span>
                </Link>

                {/* Secondary CTA: Plan a Marswalk */}
                <Link
                  to="/planner"
                  className="group relative inline-flex items-center justify-center gap-3 bg-white hover:bg-surface-subtle text-[#111111] text-[16px] sm:text-[17px] font-bold px-8 sm:px-9 py-4 rounded-full border border-[#EAEAEA] hover:border-[#C94726] shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none"
                >
                  <RouteIcon className="w-5 h-5 text-[#C94726] transition-transform duration-200 group-hover:scale-110" />
                  <span>Plan a Marswalk</span>
                </Link>
              </div>

              {/* Three Product Value Propositions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 pb-4 border-t border-[#EAEAEA]/80 max-w-[580px]">
                
                {/* Value 1: Real NASA Data */}
                <Link 
                  to="/data" 
                  className="group flex items-start gap-3 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform flex-shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-[15px] text-[#111111] leading-tight group-hover:text-mars-accent transition-colors">
                      Real NASA Data
                    </h2>
                    <p className="font-sans text-[12.5px] text-[#858585] leading-tight mt-1">
                      Orbital & Rover Missions
                    </p>
                  </div>
                </Link>

                {/* Value 2: Terrain-Aware */}
                <Link 
                  to="/terrain" 
                  className="group flex items-start gap-3 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform flex-shrink-0">
                    <RouteIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-[15px] text-[#111111] leading-tight group-hover:text-mars-accent transition-colors">
                      Terrain-Aware
                    </h2>
                    <p className="font-sans text-[12.5px] text-[#858585] leading-tight mt-1">
                      Evidence-Guided Routes
                    </p>
                  </div>
                </Link>

                {/* Value 3: Curiosity Validated */}
                <Link 
                  to="/rover-replay" 
                  className="group flex items-start gap-3 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="mt-0.5 text-[#C94726] group-hover:scale-110 transition-transform flex-shrink-0">
                    <Crosshair className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-[15px] text-[#111111] leading-tight group-hover:text-mars-accent transition-colors">
                      Curiosity Validated
                    </h2>
                    <p className="font-sans text-[12.5px] text-[#858585] leading-tight mt-1">
                      Ground-Truth Replay
                    </p>
                  </div>
                </Link>
              </div>

            </div>

            {/* Centre 3D Mars Globe (Cols 6 to 10) */}
            <div className="lg:col-span-5 h-[420px] sm:h-[540px] lg:h-[620px] 2xl:h-[680px] relative flex items-center justify-center">
              <MarsGlobe3D onSelectGaleCrater={() => navigate('/explore')} />
            </div>

            {/* Right Mars Profile Column (Cols 11 to 12) */}
            <div className="hidden lg:block lg:col-span-2 pt-6 pl-4 2xl:pl-8">
              <PlanetaryProfile />
            </div>

          </div>
        </div>

        {/* Lower Foreground Martian Scene & Featured Destination Card */}
        <div className="relative w-full mt-auto">
          
          {/* Panoramic Foreground Backdrop (Rocks, Astronaut, Rover) */}
          <div className="relative w-full h-[240px] sm:h-[300px] lg:h-[360px] pointer-events-none select-none overflow-hidden">
            <img 
              src="/images/foreground-astronaut-rover.png"
              alt="Astronaut and Mars rover on Gale Crater rocky ridge"
              className="w-full h-full object-cover object-bottom"
            />
            {/* Top gradient blend fading into pure white */}
            <div className="absolute inset-0 bg-gradient-to-b from-white via-white/40 to-transparent pointer-events-none" />
          </div>

          {/* Floating Featured Gale Crater Card (Positioned on the lower-left overlay) */}
          <div className="absolute left-6 sm:left-10 lg:left-12 bottom-6 sm:bottom-8 lg:bottom-10 z-30">
            <FeaturedGaleCard imageSrc="/images/gale-crater-aerial.png" />
          </div>

        </div>

      </main>

      {/* ========================================================================= */}
      {/* 3. Below-the-Fold Exploration Sections (Editorial Storytelling)           */}
      {/* ========================================================================= */}

      {/* Section A: "A planet. A thousand discoveries." */}
      <section className="w-full py-24 sm:py-32 bg-white border-t border-[#EAEAEA]">
        <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 text-left">
          
          {/* Section Header */}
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
            <Link 
              to="/explore"
              className="group bg-[#FAFAFA] hover:bg-white border border-[#EAEAEA] rounded-[24px] p-8 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAEAEA] flex items-center justify-center text-[#C94726] mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[22px] text-[#111111] mb-2 group-hover:text-mars-accent transition-colors">
                  Explore the Surface
                </h3>
                <p className="font-sans text-[15px] text-[#666666] leading-relaxed">
                  Fly across Gale Crater, Mount Sharp, and the Martian equator with high-resolution MRO orbital imagery and global MOLA baselines.
                </p>
              </div>
              <div className="pt-8 flex items-center text-[14px] font-semibold text-[#C94726] gap-2">
                <span>Launch Explorer</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Card 2: Understand the Terrain */}
            <Link 
              to="/terrain"
              className="group bg-[#FAFAFA] hover:bg-white border border-[#EAEAEA] rounded-[24px] p-8 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAEAEA] flex items-center justify-center text-[#C94726] mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  <Mountain className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[22px] text-[#111111] mb-2 group-hover:text-mars-accent transition-colors">
                  Understand the Terrain
                </h3>
                <p className="font-sans text-[15px] text-[#666666] leading-relaxed">
                  Evaluate slope gradients, roughness, and our hallmark Terrain Evidence Mask to distinguish high-confidence HiRISE DTMs from interpolated voids.
                </p>
              </div>
              <div className="pt-8 flex items-center text-[14px] font-semibold text-[#C94726] gap-2">
                <span>Inspect Terrain Layers</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Card 3: Discover Science */}
            <Link 
              to="/science"
              className="group bg-[#FAFAFA] hover:bg-white border border-[#EAEAEA] rounded-[24px] p-8 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAEAEA] flex items-center justify-center text-[#C94726] mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  <Eye className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[22px] text-[#111111] mb-2 group-hover:text-mars-accent transition-colors">
                  Discover Science
                </h3>
                <p className="font-sans text-[15px] text-[#666666] leading-relaxed">
                  Investigate 128+ verified scientific observation targets, drill holes, and ChemCam rock records discovered by NASA's Curiosity rover.
                </p>
              </div>
              <div className="pt-8 flex items-center text-[14px] font-semibold text-[#C94726] gap-2">
                <span>View Science Directory</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

          </div>

        </div>
      </section>

      {/* Section B: "Plan every step with terrain evidence." */}
      <section className="w-full py-24 bg-[#FAFAFA] border-t border-[#EAEAEA]">
        <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="font-display font-semibold text-[13px] text-[#C94726] uppercase tracking-wider block">
                The Core Innovation
              </span>
              <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] text-[#111111] leading-tight">
                Plan every step with terrain evidence.
              </h2>
              <p className="font-sans text-[17px] text-[#666666] leading-relaxed">
                Most pathfinders treat terrain elevation as 100% certain. On Mars, elevation is a mosaic of sub-meter stereo models and coarse orbital altimetry. ANGARAK incorporates terrain uncertainty directly into its multi-objective cost function:
              </p>
              
              <div className="p-5 rounded-2xl bg-white border border-[#EAEAEA] font-mono text-[14px] sm:text-[15px] text-[#111111] shadow-sm">
                <span className="text-[#858585] block text-[12px] uppercase font-sans mb-1 font-semibold">Traversal Cost Equation</span>
                <span className="font-bold text-[#C94726]">C</span> = w<sub>d</sub>·<span className="text-[#111111]">D</span> + w<sub>s</sub>·<span className="text-[#111111]">S</span> + w<sub>h</sub>·<span className="text-[#111111]">H</span> + w<sub>u</sub>·<span className="text-[#C94726] font-bold">U</span>
              </div>

              <ul className="space-y-3 pt-2 text-[15px] text-[#666666]">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span><strong>Grade 0 (HiRISE 1m DTM)</strong>: Full micro-topographic certainty ($U = 0$)</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span><strong>Grade 1 (CTX ~20m DTM)</strong>: Regional slope certainty ($U = 1$)</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <span><strong>Grade 3 (MOLA Global Void)</strong>: Penalizes unmapped blind spots ($U = 8$)</span>
                </li>
              </ul>

              <div className="pt-4">
                <Link
                  to="/planner"
                  className="inline-flex items-center gap-2 bg-[#C94726] hover:bg-[#B53C1D] text-white font-bold text-[15px] px-7 py-3.5 rounded-full shadow-md transition-all hover:-translate-y-0.5"
                >
                  <span>Launch Mission Planner</span>
                  <span>→</span>
                </Link>
              </div>
            </div>

            {/* Visual Route Alternatives Representation */}
            <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-[28px] border border-[#EAEAEA] shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="font-display font-bold text-[18px] text-[#111111]">Route Alternatives</h4>
                  <p className="text-[13px] text-[#858585]">Computed over 5 m/px Gale Planning Grid</p>
                </div>
                <span className="text-[12px] font-semibold px-3 py-1 bg-[#FAF0EC] text-[#C94726] rounded-full">
                  Sol 4534 Boxwork Study Area
                </span>
              </div>

              {/* Preset Cards Preview */}
              <div className="space-y-3">
                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-600" />
                    <div>
                      <span className="font-bold text-[15px] text-[#111111] block">Route A — Shortest</span>
                      <span className="text-[12px] text-[#666666]">12.3 km • Slope 24.8° • 86% Evidence</span>
                    </div>
                  </div>
                  <span className="text-[13px] font-mono text-[#666666]">~5 h 08 min</span>
                </div>

                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-600" />
                    <div>
                      <span className="font-bold text-[15px] text-[#111111] block">Route B — Lower Slope</span>
                      <span className="text-[12px] text-[#666666]">13.7 km • Slope 16.2° • 91% Evidence</span>
                    </div>
                  </div>
                  <span className="text-[13px] font-mono text-[#666666]">~5 h 42 min</span>
                </div>

                <div className="p-4 rounded-xl border border-[#C94726] bg-[#FAF0EC]/60 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#C94726]" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[15px] text-[#111111]">Route C — Balanced</span>
                        <span className="text-[11px] font-bold px-2 py-0.5 bg-[#C94726] text-white rounded">Recommended</span>
                      </div>
                      <span className="text-[12px] text-[#666666]">12.9 km • Slope 20.1° • 89% Evidence</span>
                    </div>
                  </div>
                  <span className="text-[13px] font-mono text-[#C94726] font-bold">~5 h 27 min</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Section C: Curiosity Ground-Truth Replay */}
      <section className="w-full py-24 bg-white border-t border-[#EAEAEA]">
        <div className="max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-12 text-left">
          <div className="max-w-2xl mb-12">
            <span className="font-display font-semibold text-[13px] text-[#C94726] uppercase tracking-wider block mb-2">
              Empirical Benchmarking
            </span>
            <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] text-[#111111] leading-tight">
              Built on the legacy of robotic exploration.
            </h2>
            <p className="font-sans text-[17px] text-[#666666] mt-4 leading-relaxed">
              We benchmark our orbital slope calculations and route planners against the authentic, 34.8-kilometer historical traverse of NASA's Curiosity rover across lower Mount Sharp.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-12">
            <div className="p-6 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA]">
              <span className="text-[13px] text-[#858585] block font-medium">Mission Duration</span>
              <span className="font-display font-extrabold text-[28px] text-[#111111] mt-1 block">2012 – Present</span>
            </div>
            <div className="p-6 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA]">
              <span className="text-[13px] text-[#858585] block font-medium">Total Traverse</span>
              <span className="font-display font-extrabold text-[28px] text-[#C94726] mt-1 block">~ 34.8 km</span>
            </div>
            <div className="p-6 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA]">
              <span className="text-[13px] text-[#858585] block font-medium">Recorded Sols</span>
              <span className="font-display font-extrabold text-[28px] text-[#111111] mt-1 block">0 – 4,844</span>
            </div>
            <div className="p-6 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA]">
              <span className="text-[13px] text-[#858585] block font-medium">Key Waypoints</span>
              <span className="font-display font-extrabold text-[28px] text-[#111111] mt-1 block">228 Verified</span>
            </div>
          </div>

          <Link
            to="/rover-replay"
            className="inline-flex items-center gap-2 text-[#C94726] font-bold text-[16px] hover:underline"
          >
            <span>Explore Curiosity Rover Replay</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 4. Global Scientific Footer */}
      <Footer />
    </div>
  );
};

