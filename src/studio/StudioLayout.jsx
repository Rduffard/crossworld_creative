import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, matchPath, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import AuthModal from "../components/Auth/AuthModal/AuthModal.jsx";
import { useAuth } from "../hooks/useAuth.js";
import logo from "../assets/logo-noBG.png";
import { studioRoutes } from "./studioRoutes.js";
import "./studio-home.css";

const reducedMotion = "(prefers-reduced-motion: reduce)";

function useMotionPreference() {
  const [preference, setPreference] = useState(null);
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotion).matches);
  useEffect(() => {
    const media = window.matchMedia(reducedMotion);
    function sync(event) { setReduced(event.matches); }
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return [preference ?? reduced, setPreference];
}

export default function StudioLayout() {
  const [paused, setPaused] = useMotionPreference();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { pathname, hash } = location;
  const isReader = Boolean(matchPath("/writing/taxi-cop", pathname));
  const route = studioRoutes.find(({ path }) =>
    matchPath({ path, end: path !== "/community" }, isReader ? "/writing" : pathname));
  const isStudio = route.path === "/studio";
  const pageTitle = isReader ? "Taxi Cop" : route.label;
  const authRequired = Boolean(location.state?.authRequired);
  const [authOpen, setAuthOpen] = useState(authRequired);
  const signIn = useRef(null);
  const account = useRef(null);
  const main = useRef(null);
  const signedInThisVisit = useRef(false);
  const { user, loaded, logout } = useAuth();
  const signedIn = Boolean(loaded && user);
  const from = location.state?.from;
  const returnTo = authRequired && (from?.pathname === "/settings" || from?.pathname === "/profile") ? from : null;

  const closeAuth = useCallback(() => {
    setAuthOpen(false);
    if (authRequired && !signedInThisVisit.current) {
      navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, { replace: true });
    }
    requestAnimationFrame(() => (account.current ?? signIn.current)?.focus());
  }, [authRequired, location.hash, location.pathname, location.search, navigate]);

  function onAuthSuccess() {
    if (!returnTo) return;
    signedInThisVisit.current = true;
    navigate({ pathname: returnTo.pathname, search: returnTo.search, hash: returnTo.hash }, { replace: true });
  }

  useEffect(() => {
    const previous = document.title;
    document.title = `Crossworld Creative | ${pageTitle}`;
    return () => { document.title = previous; };
  }, [pageTitle]);

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else if (navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
      main.current?.querySelector("h1")?.focus({ preventScroll: true });
    }
  }, [pathname, hash, navigationType]);

  return (
    <div data-studio-production={isStudio ? "" : undefined}>
      <div className="cw-lab" data-paused={paused}>
        <div inert={authOpen || undefined}>
          <a className="cw-lab-skip" href="#cw-lab-main">Skip to content</a>
          <header className="cw-lab-header cw-lab-wrap">
            <Link className="cw-lab-brand" to="/studio">
              <img src={logo} width="1024" height="1024" alt="Crossworld Creative" />
            </Link>
            <nav aria-label="Studio disciplines" className="cw-lab-nav">
              {studioRoutes.map(({ label, path }) => <NavLink key={path} to={path} end={path !== "/writing" && path !== "/community"}>{label}</NavLink>)}
            </nav>
            <div className={signedIn ? "cw-lab-account cw-lab-account--signed-in" : "cw-lab-account"}>
              {signedIn ? <Link ref={account} to="/settings">Account</Link> :
                <button ref={signIn} type="button" onClick={() => setAuthOpen(true)} aria-haspopup="dialog">Account</button>}
              {signedIn && (
                <button type="button" onClick={async () => {
                  await logout();
                  navigate("/");
                }}>Sign out</button>
              )}
            </div>
          </header>
          <main id="cw-lab-main" ref={main} tabIndex={-1}>
            <Outlet context={{ paused, setPaused, openAuth: () => setAuthOpen(true) }} />
          </main>
          <footer className="cw-lab-footer cw-lab-wrap">
            <span>Crossworld Creative</span>
            <nav aria-label="Studio and portfolio links">
              <Link to="/">Entrance</Link>
              <Link to="/dashboard">Portfolio</Link>
            </nav>
          </footer>
        </div>
        {authOpen && <AuthModal isOpen onClose={closeAuth} onSuccess={onAuthSuccess} />}
      </div>
    </div>
  );
}
