import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loaded } = useAuth();
  const location = useLocation();

  // Avoid flicker while auth state loads (localStorage check, token verify, etc.)
  if (!loaded) return null; // swap for <Spinner /> later if you want

  if (!isAuthenticated) {
    return <Navigate to="/studio" replace state={{ authRequired: true, from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
