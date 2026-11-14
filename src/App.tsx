import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { TerrainPage } from './pages/TerrainPage';
import { PlannerPage } from './pages/PlannerPage';
import { SciencePage } from './pages/SciencePage';
import { PlaceholderScreen } from './pages/PlaceholderScreen';

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Screen 01: Home (Fully Implemented) */}
        <Route path="/" element={<HomePage />} />

        {/* Screen 02: Explore Mars (Fully Implemented) */}
        <Route path="/explore" element={<ExplorePage />} />

        {/* Screen 03: Terrain Intelligence (Fully Implemented) */}
        <Route path="/terrain" element={<TerrainPage />} />

        {/* Screen 04: Mission Planner (Fully Implemented) */}
        <Route path="/planner" element={<PlannerPage />} />

        {/* Screen 05: Science Explorer (Fully Implemented) */}
        <Route path="/science" element={<SciencePage />} />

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

