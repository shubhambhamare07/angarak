import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { TerrainPage } from './pages/TerrainPage';
import { PlannerPage } from './pages/PlannerPage';
import { SciencePage } from './pages/SciencePage';
import { RoverReplayPage } from './pages/RoverReplayPage';
import { MissionPage } from './pages/MissionPage';
import { DataSourcesPage } from './pages/DataSourcesPage';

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

        {/* Screen 06: Curiosity Rover Replay (Fully Implemented) */}
        <Route path="/rover-replay" element={<RoverReplayPage />} />

        {/* Screen 07: Astronaut Mission Mode (Fully Implemented) */}
        <Route path="/mission" element={<MissionPage />} />

        {/* Screen 08: NASA Data & Sources (Fully Implemented) */}
        <Route path="/data" element={<DataSourcesPage />} />
      </Routes>
    </Router>
  );
};

export default App;
