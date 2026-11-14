import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { PlaceholderScreen } from './pages/PlaceholderScreen';

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Screen 01: Home (Fully Implemented) */}
        <Route path="/" element={<HomePage />} />

        {/* Screen 02: Explore Mars (Upcoming in Screen-by-Screen Protocol) */}
        <Route 
          path="/explore" 
          element={
            <PlaceholderScreen 
              screenNumber="02"
              title="Explore Mars"
              route="/explore"
              description="Navigate the Red Planet with real NASA mission data, explore key regions, and study the terrain in scientific detail."
            />
          } 
        />

        {/* Screen 03: Terrain Intelligence */}
        <Route 
          path="/terrain" 
          element={
            <PlaceholderScreen 
              screenNumber="03"
              title="Terrain Intelligence"
              route="/terrain"
              description="Analyze Martian terrain using NASA data — elevation, slope, roughness and the Terrain Evidence Mask."
            />
          } 
        />

        {/* Screen 04: Mission Planner */}
        <Route 
          path="/planner" 
          element={
            <PlaceholderScreen 
              screenNumber="04"
              title="Mission Planner"
              route="/planner"
              description="Compute evidence-aware routes across Gale Crater using NASA terrain data, slope, roughness and data reliability."
            />
          } 
        />

        {/* Screen 05: Science Explorer */}
        <Route 
          path="/science" 
          element={
            <PlaceholderScreen 
              screenNumber="05"
              title="Science Explorer"
              route="/science"
              description="Discover and analyze key scientific observations from NASA Mars missions — rover targets, drill sites, and geological features."
            />
          } 
        />

        {/* Screen 06: Curiosity Rover Replay */}
        <Route 
          path="/rover-replay" 
          element={
            <PlaceholderScreen 
              screenNumber="06"
              title="Curiosity Rover Replay"
              route="/rover-replay"
              description="Relive the real journey of NASA's Curiosity rover across Gale Crater. Explore its traverse and key waypoints."
            />
          } 
        />

        {/* Screen 07: Astronaut Mission Mode */}
        <Route 
          path="/mission" 
          element={
            <PlaceholderScreen 
              screenNumber="07"
              title="Astronaut Mission Mode"
              route="/mission"
              description="Experience a crewed Marswalk on the planned route with real-time telemetry, 3D astronaut avatar, and HUD instrumentation."
            />
          } 
        />

        {/* Screen 08: Data & Sources */}
        <Route 
          path="/data" 
          element={
            <PlaceholderScreen 
              screenNumber="08"
              title="NASA Data & Sources"
              route="/data"
              description="Explore, verify and access authentic NASA datasets, products and mission records used in ANGARAK."
            />
          } 
        />
      </Routes>
    </Router>
  );
};

export default App;
