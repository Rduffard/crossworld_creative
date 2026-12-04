import { preload } from "react-dom";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import DashboardShell from "../components/DashboadShell/DashboardShell.jsx";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

import Login from "../Pages/Login/Login";
import { getContinueDestination } from "../Pages/Login/authHandoff";
import StudioEntrance from "../Pages/Login/StudioEntrance.jsx";
import Dashboard from "../Pages/Dashboard/Dashboard";
import Projects, { ProjectDetail } from "../Pages/Projects/Projects";
import Music, { SoloProjects } from "../Pages/Music/Music";
import Games, { TaxiCopGame } from "../Pages/Games/Games";
import Literature, { LiteratureDetail } from "../Pages/Literature/Literature";
import Community from "../Pages/Community/Community";
import CommunitySpace from "../Pages/Community/CommunitySpace";
import Profile from "../Pages/Profile/Profile";
import Settings from "../Pages/Settings/Settings";
import StudioPreview from "../studio-preview/StudioPreview.jsx";
import StudioLab from "../studio-lab/StudioLab.jsx";
import { useAuth } from "../hooks/useAuth.js";
import logo from "../assets/logo-noBG.png";

import "./App.css";

function Entrance() {
  const { search } = useLocation();
  const { loaded, isAuthenticated } = useAuth();
  const app = new URLSearchParams(search).get("continue");
  if (getContinueDestination(app)) return <Login key={app} />;

  preload(logo, { as: "image", fetchPriority: "high" });

  if (!loaded) return <div className="login__page" aria-busy="true" />;
  if (isAuthenticated) return <Navigate to="/studio" replace />;
  return <StudioEntrance />;
}

function ProductionStudio() {
  return (
    <div data-studio-production>
      <StudioLab production />
    </div>
  );
}

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Entrance />} />
        <Route path="/studio" element={<ProductionStudio />} />
        <Route path="/login" element={<Login initiallyOpen />} />
        <Route path="/studio-preview/:section?" element={<StudioPreview />} />
        <Route path="/studio-lab" element={<StudioLab />} />

        {/* Dashboard section (public) */}
        <Route path="/dashboard" element={<DashboardShell />}>
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:projectId" element={<ProjectDetail />} />
          <Route path="music" element={<Music />} />
          <Route path="music/solo-projects" element={<SoloProjects />} />
          <Route path="games" element={<Games />} />
          <Route path="games/taxi-cop" element={<TaxiCopGame />} />
          <Route path="literature" element={<Literature />} />
          <Route path="literature/:workId" element={<LiteratureDetail />} />
          <Route path="community" element={<Community />} />
          <Route path="community/spaces/:spaceSlug" element={<CommunitySpace />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <DashboardShell />
            </ProtectedRoute>
          }
        >
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/games/taxi-cop" element={<Navigate to="/dashboard/games/taxi-cop" replace />} />
        <Route path="/music/solo-projects" element={<Navigate to="/dashboard/music/solo-projects" replace />} />
        <Route path="/literature/:workId" element={<DashboardShell />}>
          <Route index element={<LiteratureDetail />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
