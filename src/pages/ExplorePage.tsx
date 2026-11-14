import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { ExploreSidebar } from '../features/explore/ExploreSidebar';
import { ExploreMarsGlobe } from '../features/explore/ExploreMarsGlobe';
import { DestinationDetailPanel } from '../features/explore/DestinationDetailPanel';
import { BottomPlanetaryBar } from '../features/explore/BottomPlanetaryBar';
import { Destination, DESTINATIONS } from '../data/destinations';

export const ExplorePage: React.FC = () => {
  const [searchParams] = useSearchParams();

  // Selected destination state (default: Gale Crater)
  const [selectedDestination, setSelectedDestination] = useState<Destination>(DESTINATIONS[0]);

  // View mode state: 'global' or 'regional'
  const [viewMode, setViewMode] = useState<'global' | 'regional'>('global');

  // Map layer toggle states (default: Surface Imagery ON, others OFF)
  const [activeLayers, setActiveLayers] = useState<Record<string, boolean>>({
    'surface-imagery': true,
    'elevation-dem': false,
    'slope': false,
    'hillshade': false,
    'terrain-roughness': false,
    'terrain-evidence-mask': false,
  });

  // Check URL search parameters for destination
  useEffect(() => {
    const destParam = searchParams.get('dest');
    if (destParam) {
      const found = DESTINATIONS.find((d) => d.id === destParam);
      if (found) {
        setSelectedDestination(found);
      }
    }
  }, [searchParams]);

  // Handle destination selection
  const handleSelectDestination = (dest: Destination) => {
    setSelectedDestination(dest);
  };

  // Handle layer toggles
  const handleToggleLayer = (layerId: string) => {
    setActiveLayers((prev) => ({
      ...prev,
      [layerId]: !prev[layerId],
    }));
  };

  // Handle Fly to Destination action (switches to regional view)
  const handleFlyToDestination = () => {
    setViewMode('regional');
  };

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-white flex flex-col font-sans text-[#111111] antialiased">
      {/* 4. Global Navigation */}
      <Navbar 
        onSelectDestination={(id) => {
          const dest = DESTINATIONS.find((d) => d.id === id);
          if (dest) setSelectedDestination(dest);
        }} 
      />

      {/* Main Interactive Exploration Workspace — Exactly fits viewport without document scrolling */}
      <main className="flex-1 h-[calc(100vh-70px)] max-h-[calc(100dvh-70px)] max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col justify-between overflow-hidden">
        
        {/* 3-Column Core Experience: Left Sidebar | Center 3D Mars Globe | Right Detail Panel */}
        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[350px_1fr_360px] gap-4.5 items-stretch min-h-0 overflow-hidden pb-3">
          
          {/* Left Column: Explore Mars Intro & Controls Sidebar */}
          <div className="w-full overflow-y-auto no-scrollbar order-2 xl:order-1 flex flex-col justify-start">
            <ExploreSidebar
              selectedDestination={selectedDestination}
              onSelectDestination={handleSelectDestination}
              activeLayers={activeLayers}
              onToggleLayer={handleToggleLayer}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </div>

          {/* Center Column: Dominant 3D Interactive Mars Globe Viewport */}
          <div className="w-full h-full min-h-[460px] rounded-[22px] overflow-hidden border border-[#EAEAEA] shadow-2xs relative order-1 xl:order-2 bg-[#FAFAFA]">
            <ExploreMarsGlobe
              selectedDestination={selectedDestination}
              onSelectDestination={handleSelectDestination}
              activeLayers={activeLayers}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              className="w-full h-full"
            />
          </div>

          {/* Right Column: Destination Detail Panel (Gale Crater Card) */}
          <div className="w-full overflow-y-auto no-scrollbar order-3 flex flex-col justify-start">
            <DestinationDetailPanel
              destination={selectedDestination}
              onFlyToDestination={handleFlyToDestination}
              viewMode={viewMode}
            />
          </div>
        </div>

        {/* Bottom Section: Planetary Geodesy & Telemetry Bar */}
        <div className="w-full flex-shrink-0">
          <BottomPlanetaryBar />
        </div>
      </main>
    </div>
  );
};
