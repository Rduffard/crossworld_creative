import { Link } from "react-router-dom";
import TaxiCopArt from "./TaxiCopArt.jsx";
import "./writing.css";

const upcoming = [{ title: "Persona Non Grata", id: "persona-non-grata" }];

export default function Writing() {
  return (
    <div className="cw-writing cw-lab-wrap">
      <header className="cw-writing-masthead">
        <h1 id="cw-writing-title" tabIndex={-1}>Writing</h1>
        <p>Fiction from Crossworld Creative</p>
      </header>

      <article className="cw-writing-feature" aria-labelledby="cw-writing-taxi-cop">
        <div className="cw-writing-feature-copy">
          <p className="cw-writing-label">Featured novel <span aria-hidden="true">/</span> Science fiction noir</p>
          <h2 id="cw-writing-taxi-cop">Taxi Cop</h2>
          <p className="cw-writing-deck">
            In Bastion, a fare can take you somewhere the map doesn’t reach.
            Griff Lane and his patched-up Interceptor know the city by its service roads,
            but some routes run deeper than either of them can see.
          </p>
          <div className="cw-writing-actions">
            <Link className="cw-writing-cta" to="/writing/taxi-cop">Read the Novel</Link>
            <p>Complete digital edition</p>
          </div>
        </div>
        <figure className="cw-writing-cover">
          <TaxiCopArt priority />
          <div className="cw-writing-cover-type" aria-hidden="true">
            <span>Crossworld Creative</span>
            <strong>Taxi Cop</strong>
            <span>A novel</span>
          </div>
        </figure>
      </article>

      <section className="cw-writing-upcoming" aria-label="Upcoming works">
        {upcoming.map(({ title, id }) => (
          <article className="cw-writing-forthcoming" key={id} aria-labelledby={id}>
            <div>
              <p className="cw-writing-label">Coming Soon</p>
              <h2 id={id}>{title}</h2>
            </div>
            <div className="cw-writing-proof" aria-hidden="true">
              <span /><span /><span />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
