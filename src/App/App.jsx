import { lazy, Suspense } from "react";
import { preload } from "react-dom";
import { Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";

import DashboardShell from "../components/DashboadShell/DashboardShell.jsx";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

import Login from "../Pages/Login/Login";
import { getContinueDestination } from "../Pages/Login/authHandoff";
import StudioEntrance from "../Pages/Login/StudioEntrance.jsx";
import Dashboard from "../Pages/Dashboard/Dashboard";
import Projects, { ProjectDetail } from "../Pages/Projects/Projects";
import Music, { SoloProjects } from "../Pages/Music/Music";
import Games, { TaxiCopGame } from "../Pages/Games/Games";
import StudioGames from "../Pages/Games/StudioGames.jsx";
import Writing from "../Pages/Writing/Writing.jsx";
import TaxiCopReader from "../Pages/Writing/TaxiCopReader.jsx";
import Profile from "../Pages/Profile/Profile";
import Settings from "../Pages/Settings/Settings";
import StudioLayout from "../studio/StudioLayout.jsx";
import StudioHome from "../studio/StudioHome.jsx";
import StudioEngineering from "../studio/StudioEngineering.jsx";
import StudioDiscipline from "../studio/StudioDiscipline.jsx";
import { studioRoutes } from "../studio/studioRoutes.js";
import { useAuth } from "../hooks/useAuth.js";
import logo from "../assets/logo-noBG.png";

import "./App.css";

const CommunityPlatform = lazy(() => import("../Pages/Community/CommunityPlatform.jsx"));

function CommunityEntry() {
  return <Suspense fallback={<p className="cw-lab-wrap" role="status">Opening Community…</p>}><CommunityPlatform /></Suspense>;
}

function LegacyCommunitySpace() {
  const { spaceSlug } = useParams();
  return <Navigate to={"/community/spaces/" + encodeURIComponent(spaceSlug)} replace />;
}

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

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Entrance />} />
        <Route element={<StudioLayout />}>
          {studioRoutes.filter(({ path }) => path !== "/community").map(({ path, label, links }) => (
            <Route key={path} path={path} element={
              path === "/games" ? <StudioGames /> :
              path === "/engineering" ? <StudioEngineering /> :
              path === "/writing" ? <Writing /> :
              links ? <StudioDiscipline label={label} links={links} /> : <StudioHome />
            } />
          ))}
          <Route path="/community/*" element={<CommunityEntry />} />
          <Route path="/writing/taxi-cop" element={<TaxiCopReader />} />
        </Route>
        <Route path="/login" element={<Login initiallyOpen />} />

        {/* Dashboard section (public) */}
        <Route path="/dashboard" element={<DashboardShell />}>
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:projectId" element={<ProjectDetail />} />
          <Route path="music" element={<Music />} />
          <Route path="music/solo-projects" element={<SoloProjects />} />
          <Route path="games" element={<Games />} />
          <Route path="games/taxi-cop" element={<TaxiCopGame />} />
          <Route path="literature/taxi-cop" element={<Navigate to="/writing/taxi-cop" replace />} />
          <Route path="literature/*" element={<Navigate to="/writing" replace />} />
          <Route path="community" element={<Navigate to="/community" replace />} />
          <Route path="community/spaces/:spaceSlug" element={<LegacyCommunitySpace />} />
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
        <Route path="/literature/taxi-cop" element={<Navigate to="/writing/taxi-cop" replace />} />
        <Route path="/literature/*" element={<Navigate to="/writing" replace />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
