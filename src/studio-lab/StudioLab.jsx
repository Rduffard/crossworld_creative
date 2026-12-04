import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import AuthModal from "../components/Auth/AuthModal/AuthModal.jsx";
import { useAuth } from "../hooks/useAuth.js";
import logo from "../assets/logo-noBG.png";
import { contact, updates } from "../studio-preview/previewContent.js";
import LintyDesk from "./LintyDesk.jsx";
import RecordArt from "./RecordArt.jsx";
import SanguineChart from "./SanguineChart.jsx";
import WorldsInMotion from "./WorldsInMotion.jsx";
import pressPoster from "./art/draft-press.webp";
import "./studio-lab.css";

const destinations = [
  ["Studio", "studio"], ["Engineering", "engineering"], ["Games", "games"],
  ["Music", "music"], ["Writing", "writing"], ["Community", "community"],
];
const editionNames = ["Double exposure", "Twin peaks", "Pocket planet"];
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

function DraftPress({ paused }) {
  const host = useRef(null);
  const renderer = useRef(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [edition, setEdition] = useState(0);
  const [printed, setPrinted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const target = host.current;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = host.current;
    let disposed = false;
    import("./pressScene.js").then(({ mountPress }) => {
      if (disposed) return null;
      return mountPress(target);
    }).then((press) => {
      if (!press) return;
      if (disposed) {
        press.destroy();
        return;
      }
      renderer.current = press;
      setReady(true);
    }).catch(() => { if (!disposed) setFailed(true); });

    return () => {
      disposed = true;
      renderer.current?.destroy();
      renderer.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) renderer.current?.pause(paused || !visible);
  }, [ready, paused, visible]);

  function run() {
    const next = (edition + 1) % editionNames.length;
    setEdition(next);
    setPrinted(true);
    renderer.current?.run(next);
  }

  return (
    <figure className="cw-lab-press">
      <div className="cw-lab-press-art" ref={host} aria-hidden="true"
        onPointerMove={(event) => {
          if (paused || event.pointerType === "touch") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          renderer.current?.look((event.clientX - bounds.left) / bounds.width);
        }}
        onPointerLeave={() => renderer.current?.look(null)}
      >
        {!ready && <img src={pressPoster} width="720" height="548" alt="" />}
      </div>
      <figcaption>
        <div>
          <span>Studio apparatus</span>
          <strong>Draft Press</strong>
        </div>
        <button className="cw-lab-press-button" type="button" onClick={run} disabled={!ready}>
          <span aria-hidden="true">✦</span> Run the press
        </button>
      </figcaption>
      <span className="cw-lab-sr" role="status">
        {failed ? "A still illustration of the Draft Press is displayed." : printed ? `Print selected: ${editionNames[edition]}.` : ""}
      </span>
    </figure>
  );
}

function GameInk() {
  return (
    <div className="cw-lab-game-ink" aria-hidden="true">
      <span className="cw-lab-game-stamp">SAN<br />GUINE</span>
      <div className="cw-lab-contour cw-lab-contour--a" />
      <div className="cw-lab-contour cw-lab-contour--b" />
      <div className="cw-lab-contour cw-lab-contour--c" />
      <div className="cw-lab-contour cw-lab-contour--d" />
      <div className="cw-lab-islet cw-lab-islet--a" />
      <div className="cw-lab-islet cw-lab-islet--b" />
      <div className="cw-lab-islet cw-lab-islet--c" />
      <span className="cw-lab-map-cross cw-lab-map-cross--a">+</span>
      <span className="cw-lab-map-cross cw-lab-map-cross--b">+</span>
      <span className="cw-lab-sail">▲</span>
    </div>
  );
}

function Work({ paused, production }) {
  const [recordPaused, setRecordPaused] = useState(false);
  return (
    <section className="cw-lab-work cw-lab-wrap" id="work" aria-labelledby="cw-lab-work-title" tabIndex={-1}>
      <header className="cw-lab-section-head">
        <h2 id="cw-lab-work-title">Selected work</h2>
        <span aria-hidden="true">✳</span>
      </header>
      <div className="cw-lab-work-grid">
        <article className="cw-lab-squash cw-lab-panel" id="engineering" tabIndex={-1} aria-labelledby="cw-lab-squash-title">
          <div className="cw-lab-panel-text">
            <p className="cw-lab-eyebrow">Engineering</p>
            <h3 id="cw-lab-squash-title">Squash</h3>
            <p>Project and defect management for software teams doing QA work.</p>
            <div className="cw-lab-link-row">
              <a href="https://squash.crossworldcreative.com">Open Squash</a>
              <Link to="/dashboard/projects">Engineering portfolio</Link>
            </div>
          </div>
          <LintyDesk paused={paused} />
        </article>
        <article className="cw-lab-games cw-lab-panel" id="games" tabIndex={-1} aria-labelledby="cw-lab-games-title">
          {production ? <SanguineChart paused={paused} /> : <GameInk />}
          <div className="cw-lab-panel-text">
            <p className="cw-lab-eyebrow">Games</p>
            <h3 id="cw-lab-games-title">Sanguine<br />Archipelago</h3>
            <p>A tabletop companion for building characters and running campaigns across a world of fractured islands.</p>
            <div className="cw-lab-link-row">
              <a href="https://archipelago.crossworldcreative.com">Open the companion</a>
              <Link to="/dashboard/projects/loom">Loom in development</Link>
            </div>
          </div>
        </article>
        <article className="cw-lab-music cw-lab-panel" id="music" tabIndex={-1} aria-labelledby="cw-lab-music-title">
          <div className="cw-lab-panel-text">
            <p className="cw-lab-eyebrow">Music</p>
            <h3 id="cw-lab-music-title">On the<br />turntable</h3>
            <div className="cw-lab-link-row">
              <a href="https://paleshelter.crossworldcreative.com">Pale Shelter</a>
              <a href="https://thesouthernimplication.crossworldcreative.com">The Southern Implication</a>
            </div>
            <button type="button" onClick={() => setRecordPaused(!recordPaused)} disabled={paused} className="cw-lab-small-control">
              {recordPaused || paused ? "Play record animation" : "Pause record animation"}
            </button>
          </div>
          <RecordArt paused={paused || recordPaused} />
        </article>
        <article className="cw-lab-writing cw-lab-panel" id="writing" tabIndex={-1} aria-labelledby="cw-lab-writing-title">
          <div className="cw-lab-paper-lines" aria-hidden="true" />
          <div className="cw-lab-panel-text">
            <p className="cw-lab-eyebrow">Writing · Novel in progress</p>
            <h3 id="cw-lab-writing-title">Taxi Cop<span aria-hidden="true" className="cw-lab-cursor">_</span></h3>
            <p>A sci-fi noir about grief and multiversal desperation, set in the city of Bastion.</p>
            <div className="cw-lab-link-row">
              <Link to="/dashboard/literature/taxi-cop">Explore the novel</Link>
              <Link to="/dashboard/literature">More writing</Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export default function StudioLab({ production = false }) {
  const [paused, setPaused] = useMotionPreference();
  const location = useLocation();
  const navigate = useNavigate();
  const cameFromEntrance = useNavigationType() === "PUSH" && location.state?.enteredFromEntrance;
  const authRequired = production && Boolean(location.state?.authRequired);
  const [authOpen, setAuthOpen] = useState(authRequired);
  const signIn = useRef(null);
  const account = useRef(null);
  const title = useRef(null);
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
    document.title = production ? "Crossworld Creative | Studio" : "Studio Lab | Crossworld Creative";
    const anchor = document.getElementById(window.location.hash.slice(1));
    if (anchor) anchor.scrollIntoView();
    else window.scrollTo(0, 0);
    return () => { document.title = previous; };
  }, [production]);

  useEffect(() => {
    if (production && cameFromEntrance) title.current?.focus({ preventScroll: true });
  }, [production, cameFromEntrance]);

  return (
    <div className="cw-lab" data-paused={paused}>
      <div inert={authOpen || undefined}>
        <a className="cw-lab-skip" href="#cw-lab-main">Skip to content</a>
        <header className="cw-lab-header cw-lab-wrap">
          <a className="cw-lab-brand" href="#studio">
            <img src={logo} width="1024" height="1024" alt="Crossworld Creative" />
          </a>
          <nav aria-label="Studio disciplines" className="cw-lab-nav">
            {destinations.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <div className={production && signedIn ? "cw-lab-account cw-lab-account--signed-in" : "cw-lab-account"}>
            {signedIn ? <Link ref={account} to="/settings">Account</Link> :
              <button ref={signIn} type="button" onClick={() => setAuthOpen(true)} aria-haspopup="dialog">{production ? "Account" : "Log in"}</button>}
            {production && signedIn && (
              <button type="button" onClick={async () => {
                await logout();
                navigate("/");
              }}>Sign out</button>
            )}
          </div>
        </header>
        <main id="cw-lab-main" tabIndex={-1}>
          <section className="cw-lab-hero cw-lab-wrap" id="studio" aria-labelledby="cw-lab-title" tabIndex={-1}>
            <div className="cw-lab-hero-copy">
              <p className="cw-lab-eyebrow"><span aria-hidden="true">✳</span> Crossworld Creative Studio Lab</p>
              <h1 id="cw-lab-title" ref={title} tabIndex={production ? -1 : undefined}>Reality is just<br /><em>the first draft.</em></h1>
              <p className="cw-lab-deck">An independent studio for software, games, music, writing and the communities that grow around them.</p>
              <div className="cw-lab-hero-actions">
                <a className="cw-lab-button" href="#work">Explore the work</a>
                <a className="cw-lab-text-link" href="#about">About the studio</a>
              </div>
            </div>
            {production ? <WorldsInMotion paused={paused} /> : <DraftPress paused={paused} />}
            <button className="cw-lab-motion" type="button" onClick={() => setPaused(!paused)}>
              {paused ? "Enable site animation" : "Pause site animation"}
            </button>
          </section>
          <Work paused={paused} production={production} />
          <div className="cw-lab-desk cw-lab-wrap">
            <section id="updates" className="cw-lab-updates" aria-labelledby="cw-lab-updates-title" tabIndex={-1}>
              <h2 id="cw-lab-updates-title">Development log</h2>
              <ol>
                {updates.map(({ date, day, project, note, to }) => (
                  <li key={date}>
                    <time dateTime={date}>{day}</time>
                    <div><Link to={to}>{project}</Link><p>{note}</p></div>
                  </li>
                ))}
              </ol>
            </section>
            <section className="cw-lab-community" id="community" aria-labelledby="cw-lab-community-title" tabIndex={-1}>
              <p className="cw-lab-eyebrow">Community</p>
              <h2 id="cw-lab-community-title">Find your people.</h2>
              <p>Visit the project discussions and studio announcements. Dedicated project forums and live chat rooms are planned.</p>
              <Link className="cw-lab-text-link" to="/dashboard/community">Browse community spaces</Link>
            </section>
          </div>
          <section className="cw-lab-about cw-lab-wrap" id="about" tabIndex={-1} aria-labelledby="cw-lab-about-title">
            <div>
              <p className="cw-lab-eyebrow">About the studio</p>
              <h2 id="cw-lab-about-title">Romain Duffard</h2>
              <p>I build full-stack applications and tools for software quality. Crossworld Creative is also where I make games, record music and write fiction.</p>
            </div>
            <div className="cw-lab-link-row">
              <Link to="/dashboard/projects">Professional portfolio</Link>
              <a href={`${contact}?subject=R%C3%A9sum%C3%A9%20request`}>Request résumé</a>
              <a href={contact}>Contact</a>
              <a href="https://github.com/rduffard">GitHub</a>
              <a href="https://www.linkedin.com/in/romain-duffard/">LinkedIn</a>
            </div>
          </section>
        </main>
        <footer className="cw-lab-footer cw-lab-wrap">
          <span>Crossworld Creative</span>
          <nav aria-label="Compare site experiences">
            <Link to="/">Entrance</Link>
            <Link to="/studio-preview">Living Studio preview</Link>
            <Link to="/dashboard">Original site</Link>
          </nav>
        </footer>
      </div>
      {authOpen && <AuthModal isOpen onClose={closeAuth} onSuccess={onAuthSuccess} />}
    </div>
  );
}
