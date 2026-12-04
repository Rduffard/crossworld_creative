import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, NavLink, useLocation, useParams } from "react-router-dom";
import AuthModal from "../components/Auth/AuthModal/AuthModal.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { contact, disciplines, previewBase, updates } from "./previewContent.js";
import PreviewTransitionLink from "./PreviewTransitionLink.jsx";
import StudioAtmosphere from "./StudioAtmosphere.jsx";
import brandMark from "./art/brand-mark.webp";
import heroArt from "./art/orbits.webp";
import heroArtMobile from "./art/orbits-mobile.webp";
import lintyIdle from "./art/linty-idle.webp";
import lintyPoster from "./art/linty-idle-poster.png";
import squashArt from "./art/squash.webp";
import "./StudioPreview.css";

const iconPaths = {
  engineering: "M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  games: "M7 7h10a3 3 0 0 1 2.8 2l2 5.5a2.5 2.5 0 0 1-4 2.8L15 15H9l-2.8 2.3a2.5 2.5 0 0 1-4-2.8l2-5.5A3 3 0 0 1 7 7ZM8 9.5v4m-2-2h4m5 0h.01M18 13h.01",
  music: "M9 17V6l11-3v12M9 10l11-3M9 17c0 1.1-1.4 2-3 2s-3-.9-3-2 1.4-2 3-2 3 .9 3 2Zm11-2c0 1.1-1.4 2-3 2s-3-.9-3-2 1.4-2 3-2 3 .9 3 2Z",
  writing: "M12 7v13m0-13c-3-3-6-4-10-3v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 3Z",
  community: "M16 15c3 0 5 1.5 5 4m-5-9a3 3 0 1 0 0-6M3 19c0-2.5 2.6-4 6-4s6 1.5 6 4m-3-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  chevron: "m9 5 7 7-7 7",
};

function Icon({ name }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  );
}

function ResourceLink({ to, children, ...props }) {
  return to.startsWith("/") ?
    <Link {...props} to={to}>{children}</Link> :
    <a {...props} href={to}>{children}</a>;
}

function PreviewHeader({ signedIn, onSignIn, accountControl }) {
  return (
    <header className="cw-preview-header">
      <div className="cw-preview-width cw-preview-header-inner">
        <Link className="cw-preview-brand" to={previewBase} aria-label="Crossworld Creative studio">
          <img src={brandMark} width="50" height="47" alt="" />
          <span>Crossworld <b>Creative</b></span>
        </Link>
        <nav className="cw-preview-nav" aria-label="Primary">
          <NavLink to={previewBase} end>Studio</NavLink>
          {disciplines.map(({ id, name }) => <NavLink key={id} to={`${previewBase}/${id}`}>{name}</NavLink>)}
        </nav>
        <div className="cw-preview-utility">
          <PreviewTransitionLink className="cw-preview-entrance" to="/">Entrance</PreviewTransitionLink>
          {signedIn ?
            <Link className="cw-preview-signin" ref={accountControl} to="/settings"><Icon name="user" /> Account</Link> :
            <button className="cw-preview-signin" ref={accountControl} type="button" onClick={onSignIn}>
              <Icon name="user" /> Sign In
            </button>
          }
        </div>
      </div>
    </header>
  );
}

function LintyIllustration() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="cw-preview-linty">
      <div className="cw-preview-feature-art">
        <img className="cw-preview-linty-backdrop" src={squashArt} width="460" height="282" alt="" loading="lazy" />
        <img className="cw-preview-linty-art" src={playing ? lintyIdle : lintyPoster} width="384" height="288" alt="Linty, the Squash mascot" loading="lazy" />
      </div>
      <button type="button" onClick={() => setPlaying(!playing)}>
        {playing ? "Stop Linty animation" : "Animate Linty"}
      </button>
    </div>
  );
}

function Overview({ titleRef, motionPaused, onToggleMotion }) {
  return (
    <>
      <section className="cw-preview-hero" aria-labelledby="cw-preview-title">
        <div className="cw-preview-landscape" aria-hidden="true">
          <picture>
            <source media="(max-width: 650px)" srcSet={heroArtMobile} />
            <img src={heroArt} width="1536" height="1024" alt="" fetchPriority="high" />
          </picture>
        </div>
        {!motionPaused && <StudioAtmosphere />}
        <div className="cw-preview-width cw-preview-hero-inner">
          <div className="cw-preview-hero-copy">
            <h1 id="cw-preview-title" ref={titleRef} tabIndex={-1}>Reality is just<br /><em>the first draft.</em></h1>
            <p>A creative studio for software, interactive worlds and original storytelling.</p>
            <div className="cw-preview-actions">
              <a className="cw-preview-button cw-preview-button-primary" href="#disciplines">Explore the work</a>
              <a className="cw-preview-button" href="#about">About the studio</a>
            </div>
          </div>
        </div>
        <button className="cw-preview-motion" type="button" onClick={onToggleMotion}>
          {motionPaused ? "Resume ambient motion" : "Pause ambient motion"}
        </button>
      </section>
      <div className="cw-preview-width cw-preview-home">
        <section id="disciplines" aria-labelledby="cw-preview-disciplines" tabIndex={-1}>
          <div className="cw-preview-rule">
            <h2 id="cw-preview-disciplines">Studio disciplines</h2>
            <span aria-hidden="true" />
          </div>
          <div className="cw-preview-card-grid">
            {disciplines.map(({ id, name, art, summary }) => (
              <Link className="cw-preview-card" key={id} to={`${previewBase}/${id}`}>
                <div className="cw-preview-card-frame">
                  <div className="cw-preview-card-image"><img src={art} width="640" height="274" alt="" /></div>
                  <div className="cw-preview-card-copy">
                    <span className="cw-preview-card-icon"><Icon name={id} /></span>
                    <h3>{name}<Icon name="chevron" /></h3>
                    <p>{summary}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="cw-preview-dispatch">
          <section className="cw-preview-feature" aria-labelledby="cw-preview-feature-title">
            <LintyIllustration />
            <div>
              <p className="cw-preview-kicker">Featured project</p>
              <h2 id="cw-preview-feature-title">Squash</h2>
              <p>Project and defect management for software teams doing QA work.</p>
              <Link className="cw-preview-text-link" to={`${previewBase}/engineering`}>Explore Squash</Link>
            </div>
          </section>
          <section className="cw-preview-updates" id="updates" aria-labelledby="cw-preview-updates-title" tabIndex={-1}>
            <h2 className="cw-preview-kicker" id="cw-preview-updates-title">Development updates</h2>
            <ul>
              {updates.map(({ date, day, project, note, to }) => (
                <li key={date}>
                  <time dateTime={date}>{day}</time>
                  <p><Link to={to}>{project}</Link><span>{note}</span></p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="cw-preview-about" id="about" aria-labelledby="cw-preview-about-title" tabIndex={-1}>
          <div>
            <h2 id="cw-preview-about-title">About Crossworld Creative</h2>
            <p>Crossworld Creative is Romain Duffard’s studio for software, games, music and fiction. Explore the projects to see what’s live and what’s taking shape.</p>
          </div>
          <div className="cw-preview-actions">
            <Link className="cw-preview-button" to="/dashboard/projects">Professional portfolio</Link>
            <a className="cw-preview-text-link" href={`${contact}?subject=R%C3%A9sum%C3%A9%20request`}>Request résumé</a>
          </div>
        </section>
      </div>
    </>
  );
}

function DisciplinePage({ discipline, titleRef }) {
  return (
    <div className="cw-preview-width cw-preview-discipline" key={discipline.id}>
      <header className="cw-preview-discipline-hero">
        <img src={discipline.art} width="640" height="274" alt="" />
        <div>
          <p className="cw-preview-kicker"><Link to={previewBase}>Studio</Link></p>
          <h1 id="cw-preview-title" ref={titleRef} tabIndex={-1}>{discipline.name}</h1>
          <p>{discipline.intro}</p>
        </div>
      </header>
      <div className="cw-preview-entries">
        {discipline.entries.map(({ title, status, body, links }) => (
          <article className="cw-preview-entry" key={title}>
            <p className="cw-preview-kicker">{status}</p>
            <h2>{title}</h2>
            {body && <p>{body}</p>}
            {links && <div className="cw-preview-actions">
              {links.map(([label, to]) => <ResourceLink className="cw-preview-text-link" key={to} to={to}>{label}</ResourceLink>)}
            </div>}
          </article>
        ))}
      </div>
    </div>
  );
}

function PreviewFooter({ signedIn, owner, onSignOut }) {
  return (
    <footer className="cw-preview-footer">
      <div className="cw-preview-width">
        <span>Crossworld Creative</span>
        <nav aria-label="Studio and professional links">
          <Link to={`${previewBase}#about`}>About</Link>
          <a href={contact}>Contact</a>
          <a href="https://github.com/rduffard">GitHub</a>
          <a href="https://www.linkedin.com/in/romain-duffard/">LinkedIn</a>
          {owner && <a href="https://ops.crossworldcreative.com/sso/start">Operations</a>}
          {signedIn && <button type="button" onClick={onSignOut}>Sign Out</button>}
        </nav>
      </div>
    </footer>
  );
}

export default function StudioPreview() {
  const { section } = useParams();
  const { pathname, hash } = useLocation();
  const discipline = disciplines.find(({ id }) => id === section);
  const { user, owner, loaded, logout } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(() => sessionStorage.getItem("cw-preview-motion-paused") === "true");
  const accountControl = useRef(null);
  const titleRef = useRef(null);
  const signedIn = Boolean(loaded && user);
  const closeAuth = useCallback(() => {
    setAuthOpen(false);
    requestAnimationFrame(() => accountControl.current?.focus());
  }, []);

  function toggleMotion() {
    const next = !motionPaused;
    setMotionPaused(next);
    sessionStorage.setItem("cw-preview-motion-paused", String(next));
  }

  useEffect(() => {
    const previous = document.title;
    document.title = `${discipline?.name ?? "Living Studio Preview"} | Crossworld Creative`;
    return () => { document.title = previous; };
  }, [discipline]);

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      target?.focus({ preventScroll: true });
      target?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);

  if (section && !discipline) return <Navigate replace to={previewBase} />;

  return (
    <div className="cw-preview">
      <div inert={authOpen || undefined}>
        <a className="cw-preview-skip" href="#cw-preview-main">Skip to content</a>
        <PreviewHeader signedIn={signedIn} accountControl={accountControl} onSignIn={() => setAuthOpen(true)} />
        <main id="cw-preview-main" tabIndex={-1}>
          {discipline ? <DisciplinePage discipline={discipline} titleRef={titleRef} /> :
            <Overview titleRef={titleRef} motionPaused={motionPaused} onToggleMotion={toggleMotion} />}
        </main>
        <PreviewFooter signedIn={signedIn} owner={signedIn && owner} onSignOut={logout} />
      </div>
      {authOpen && <AuthModal isOpen onClose={closeAuth} />}
    </div>
  );
}
