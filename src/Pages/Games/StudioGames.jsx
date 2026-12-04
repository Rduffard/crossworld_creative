import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import LintyEdge from "../../studio/LintyEdge.jsx";
import SanguineChart from "../../studio/SanguineChart.jsx";
import coast from "./art/archipelago-coast.webp";
import quarters from "./art/captains-quarters.webp";
import saltwind from "./art/saltwind.png";
import sheet from "./art/sanguine-sheet.jpg";
import "./StudioGames.css";

const companion = "https://archipelago.crossworldcreative.com";

function Archipelago({ paused }) {
  const [showChart, setShowChart] = useState(false);
  const [sailing, setSailing] = useState(false);

  return (
    <section className="cw-games-world" id="archipelago" aria-labelledby="cw-games-archipelago">
      <div className="cw-games-world-copy">
        <div className="cw-games-label">Flagship world <span aria-hidden="true">✦</span> Tabletop RPG</div>
        <h2 id="cw-games-archipelago">Sanguine{" "}<br />Archipelago</h2>
        <p>
          An original nautical fantasy RPG set among fractured islands and contested waters.
          Allegiances shape where you can go, who will help you, and what your choices cost.
        </p>
        <div className="cw-games-actions">
          <a className="cw-lab-button" href="#at-the-table">Explore the tabletop tools</a>
          <Link className="cw-games-link" to="/dashboard/projects/archipelago">About the project</Link>
        </div>
      </div>
      <figure className="cw-games-scene">
        <div className="cw-games-scene-art" id="cw-games-scene-art">
          {showChart ? (
            <div className="cw-games-chart" role="img" aria-label="Illustrated chart with five islands, a compass rose, and a ship on a marked route.">
              <SanguineChart paused={paused || !sailing} />
            </div>
          ) : (
            <img src={coast} width="1500" height="1000" fetchPriority="high"
              alt="A red-sailed ship enters a channel between steep islands as the sun drops into the sea." />
          )}
        </div>
        <figcaption>
          <span className="cw-games-label">{showChart ? "Illustrated sailing chart" : "Coastal illustration"}</span>
          <div className="cw-games-scene-controls">
            {showChart && !paused && (
              <button type="button" onClick={() => setSailing(!sailing)}>
                {sailing ? "Pause ship" : "Set sail"}
              </button>
            )}
            <button type="button" aria-controls="cw-games-scene-art" onClick={() => {
              setSailing(false);
              setShowChart(!showChart);
            }}>
              {showChart ? "Show coast" : "Show chart"}
            </button>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}

function TabletopTools() {
  return (
    <section id="at-the-table" className="cw-games-table" aria-labelledby="cw-games-table-title">
      <header className="cw-games-section-head">
        <h2 id="cw-games-table-title">At the table</h2>
        <p className="cw-games-availability">Available online <span aria-hidden="true">·</span> Sign-in required</p>
      </header>
      <div className="cw-games-tools">
        <article className="cw-games-tool">
          <div className="cw-games-tool-copy">
            <h3>Character creator</h3>
            <p>Build an Archipelago character and save their sheet for your campaign.</p>
            <a className="cw-games-link" href={`${companion}/characters/new`}>Create a character</a>
          </div>
          <div className="cw-games-character-art">
            <img src={saltwind} width="360" height="480" loading="lazy" alt="Saltwind character study" />
          </div>
        </article>
        <article className="cw-games-tool">
          <div className="cw-games-tool-copy">
            <h3>Tabletop companion</h3>
            <p>Organize campaigns and bring your character sheets to the table.</p>
            <a className="cw-games-link" href={companion}>Open the companion</a>
          </div>
          <div className="cw-games-companion-art">
            <img className="cw-games-quarters" src={quarters} width="1280" height="800" loading="lazy" alt="" />
            <img className="cw-games-sheet" src={sheet} width="1905" height="856" loading="lazy"
              alt="The companion’s character sheet, open to its Actions tab." />
          </div>
        </article>
      </div>
    </section>
  );
}

function Workshop() {
  return (
    <section className="cw-games-workshop" id="workshop" aria-labelledby="cw-games-workshop-title">
      <header className="cw-games-section-head">
        <h2 id="cw-games-workshop-title">In the workshop</h2>
      </header>
      <div className="cw-games-projects">
        <article className="cw-games-project cw-games-loom">
          <div className="cw-games-loom-art" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="cw-games-project-copy">
            <p className="cw-games-label">Virtual tabletop <span aria-hidden="true">·</span> In development</p>
            <h3>Loom</h3>
            <p>A shared virtual table for players and game masters. A public build is unavailable.</p>
            <Link className="cw-games-link" to="/dashboard/projects/loom">About Loom</Link>
          </div>
        </article>
        <article className="cw-games-project cw-games-taxi">
          <div className="cw-games-taxi-art" aria-hidden="true"><i /><i /><i /></div>
          <div className="cw-games-project-copy">
            <p className="cw-games-label">Action noir <span aria-hidden="true">·</span> Game concept</p>
            <h3>Taxi Cop</h3>
            <p>Science fiction, noir, and an unusual fare.</p>
            <Link className="cw-games-link" to="/games/taxi-cop">Explore the concept</Link>
          </div>
        </article>
      </div>
    </section>
  );
}

function BrowserGames({ paused }) {
  const shelf = useRef(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(shelf.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={shelf} className="cw-games-browser" id="browser-games" aria-labelledby="cw-games-browser-title">
      <div>
        <p className="cw-games-label">Future experiments</p>
        <h2 id="cw-games-browser-title">Browser games</h2>
        <p>There’s room here for a future Linty game. In the meantime, say hello to the studio mascot.</p>
      </div>
      <div className="cw-games-linty">
        <LintyEdge paused={paused || !onScreen} />
      </div>
    </section>
  );
}

export default function StudioGames() {
  const { paused } = useOutletContext();

  return (
    <article className="cw-games cw-lab-wrap" aria-labelledby="cw-games-title">
      <header className="cw-games-heading">
        <div>
          <h1 id="cw-games-title" tabIndex={-1}>Games<em>.</em></h1>
          <p>Original worlds for the tabletop and the screen.</p>
        </div>
        <nav aria-label="On this page">
          <a href="#at-the-table">Tabletop tools</a>
          <a href="#workshop">Workshop</a>
          <a href="#browser-games">Browser games</a>
        </nav>
      </header>
      <Archipelago paused={paused} />
      <TabletopTools />
      <Workshop />
      <BrowserGames paused={paused} />
    </article>
  );
}
