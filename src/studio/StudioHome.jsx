import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { southernImplicationAvailability } from "./studioRoutes.js";
import { contact, updates } from "./studioUpdates.js";
import LintyDesk from "./LintyDesk.jsx";
import RecordArt from "./RecordArt.jsx";
import SanguineChart from "./SanguineChart.jsx";
import WorldsInMotion from "./WorldsInMotion.jsx";

function Work({ paused }) {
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
              <Link to="/engineering">Engineering portfolio</Link>
            </div>
          </div>
          <LintyDesk paused={paused} />
        </article>
        <article className="cw-lab-games cw-lab-panel" id="games" tabIndex={-1} aria-labelledby="cw-lab-games-title">
          <SanguineChart paused={paused} />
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
              <span>The Southern Implication · {southernImplicationAvailability}</span>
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
            <p className="cw-lab-eyebrow">Writing · Published digital edition</p>
            <h3 id="cw-lab-writing-title">Taxi Cop<span aria-hidden="true" className="cw-lab-cursor">_</span></h3>
            <p>A sci-fi noir about grief and multiversal desperation, set in the city of Bastion.</p>
            <div className="cw-lab-link-row">
              <Link to="/writing/taxi-cop">Read the digital edition</Link>
              <Link to="/writing">More writing</Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export default function StudioHome() {
  const { paused, setPaused } = useOutletContext();

  return (
    <>
      <section className="cw-lab-hero cw-lab-wrap" id="studio" aria-labelledby="cw-lab-title" tabIndex={-1}>
        <div className="cw-lab-hero-copy">
          <p className="cw-lab-eyebrow"><span aria-hidden="true">✳</span> Crossworld Creative Studio Lab</p>
          <h1 id="cw-lab-title" tabIndex={-1}>Reality is just<br /><em>the first draft.</em></h1>
          <p className="cw-lab-deck">An independent studio for software, games, music, writing and the communities that grow around them.</p>
          <div className="cw-lab-hero-actions">
            <a className="cw-lab-button" href="#work">Explore the work</a>
            <a className="cw-lab-text-link" href="#about">About the studio</a>
          </div>
        </div>
        <WorldsInMotion paused={paused} />
        <button className="cw-lab-motion" type="button" onClick={() => setPaused(!paused)}>
          {paused ? "Enable site animation" : "Pause site animation"}
        </button>
      </section>
      <Work paused={paused} />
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
          <p>Browse public discussions and studio announcements in the Common Room. Sign in to join conversations and access chat.</p>
          <Link className="cw-lab-text-link" to="/community">Browse the Common Room</Link>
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
    </>
  );
}
