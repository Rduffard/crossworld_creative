import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import LintyEdge from "./LintyEdge.jsx";
import { squashDemoUrl } from "./studioRoutes.js";
import { contact } from "./studioUpdates.js";
import "./studio-engineering.css";

const defectStages = [
  ["Open", "Record the steps to reproduce the issue and assign a priority."],
  ["In progress", "Track the fix while someone investigates and makes changes."],
  ["Resolved", "Mark the fix ready for verification."],
  ["Closed", "Close the defect after checking the fix."],
];

const releaseStages = [
  ["Build", "React frontends build independently. The shared Express API and MongoDB support application workflows such as Squash projects and Archipelago campaigns."],
  ["Verify", "Backend CI runs lint and automated suites against an isolated MongoDB instance. Coverage includes project permissions, revision conflicts and database transactions."],
  ["Release", "GitHub Actions packages the verified backend for a cloud VM. The release scripts check the new runtime and can restore the previous version if activation fails."],
];

function Workbench({ paused }) {
  const [stage, setStage] = useState(0);
  const next = (stage + 1) % defectStages.length;

  return (
    <figure className="cw-eng-bench" aria-labelledby="cw-eng-bench-label">
      <LintyEdge paused={paused} />
      <figcaption id="cw-eng-bench-label" className="cw-eng-label">Squash workflow demo</figcaption>
      <div className="cw-eng-board">
        <ol aria-label="Defect stages">
          {defectStages.map(([label], index) => (
            <li key={label} aria-current={index === stage ? "step" : undefined}>
              <span aria-hidden="true" />{label}
            </li>
          ))}
        </ol>
        <div className="cw-eng-ticket">
          <div className="cw-eng-ticket-art" aria-hidden="true"><i /><i /><i /></div>
          <div>
            <p className="cw-eng-label">Sample defect</p>
            <h2>Filter resets after refresh</h2>
          </div>
        </div>
      </div>
      <div className="cw-eng-bench-controls">
        <p role="status"><strong>{defectStages[stage][0]}.</strong> {defectStages[stage][1]}</p>
        <button type="button" onClick={() => setStage(next)}>
          {next ? `Move to ${defectStages[next][0].toLowerCase()}` : "Reset demo"}
        </button>
      </div>
    </figure>
  );
}

function ReleaseDiagram() {
  const [stage, setStage] = useState(0);

  return (
    <div className="cw-eng-release">
      <div className="cw-eng-release-steps" role="group" aria-label="Platform and release stages">
        {releaseStages.map(([label], index) => (
          <button key={label} type="button" aria-pressed={stage === index} onClick={() => setStage(index)}>
            <span aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      <p role="status">{releaseStages[stage][1]}</p>
    </div>
  );
}

export default function StudioEngineering() {
  const { paused } = useOutletContext();

  return (
    <article className="cw-eng cw-lab-wrap" aria-labelledby="cw-eng-title">
      <section className="cw-eng-hero">
        <div>
          <p className="cw-eng-label">Crossworld Creative / Romain Duffard</p>
          <h1 id="cw-eng-title" tabIndex={-1}>Engineering<span>.</span></h1>
          <p className="cw-lab-deck">Full-stack applications, QA automation and the infrastructure that takes software from a commit to production.</p>
          <nav className="cw-eng-links" aria-label="Engineering sections">
            <a className="cw-lab-button" href="#engineering-projects">Explore projects</a>
            <a href="#engineering-profile">Résumé &amp; contact</a>
          </nav>
        </div>
        <Workbench paused={paused} />
      </section>

      <section id="engineering-projects" className="cw-eng-feature" aria-labelledby="cw-eng-squash">
        <div>
          <p className="cw-eng-label">Live product / QA workflow</p>
          <h2 id="cw-eng-squash">Squash</h2>
          <p className="cw-eng-lead">Track defects from report to closure and keep project work in view. The read-only demo uses synthetic project data.</p>
          <div className="cw-eng-links">
            <a className="cw-lab-button" href={squashDemoUrl}>Open public Squash Demo</a>
            <a href="https://squash.crossworldcreative.com">Open Squash</a>
            <a href="https://drive.google.com/file/d/1DIwfEbfLLPEC31r-mL7Kx7jRrh3YA7Bg/view">Watch early Squash walkthrough</a>
            <a href="https://github.com/Rduffard/squash/tree/305e03bf24893bfe3fefad93fb7bb1c7f514f226">Frontend source</a>
          </div>
        </div>
        <dl className="cw-eng-notes">
          <div><dt>Defects and delivery</dt><dd>The Kanban and Work Tree read the same work graph. Teams can link a bug to a testing task and keep the same bug through correction and validation.</dd></div>
          <div><dt>GitHub links</dt><dd>A project can link to its repository from Project Overview.</dd></div>
          <div><dt>Draft recovery</dt><dd>If access changes mid-edit, Squash hides the project and retains the draft in memory. Reopening it requires a fresh access check, and the API independently checks write permissions and ticket revisions.</dd></div>
        </dl>
      </section>

      <section className="cw-eng-platform" aria-labelledby="cw-eng-platform-title">
        <div>
          <p className="cw-eng-label">Platform / Automated testing / CI/CD</p>
          <h2 id="cw-eng-platform-title">How Crossworld ships</h2>
          <p className="cw-eng-lead">A shared backend supports separate products. Each release moves through checks that exercise application behavior before deployment.</p>
          <p className="cw-eng-platform-note">The Squash browser suite checks work management and project access across the UI and API.</p>
          <div className="cw-eng-links">
            <a href="https://github.com/Rduffard/squash/blob/305e03bf24893bfe3fefad93fb7bb1c7f514f226/tests/release-browser.mjs">Squash browser tests</a>
            <a href="https://github.com/Rduffard/crossworld_backend_mern/blob/c6b439f2100a3aa4ecb4cfd7d771372275c3ed97/.github/workflows/ci.yml">Backend CI</a>
            <a href="https://github.com/Rduffard/crossworld_backend_mern/blob/c6b439f2100a3aa4ecb4cfd7d771372275c3ed97/.github/scripts/activate-runtime.sh">Activation and rollback</a>
          </div>
        </div>
        <ReleaseDiagram />
      </section>

      <section className="cw-eng-other" aria-labelledby="cw-eng-other-title">
        <h2 id="cw-eng-other-title">More engineering work</h2>
        <article>
          <div><p className="cw-eng-label">Live companion / Sign-in required</p><h3>Sanguine Archipelago</h3></div>
          <div><p>A tabletop companion with character sheets and campaign organization. Backend tests exercise character progression, inventory and campaign membership.</p>
            <div className="cw-eng-links"><a href="https://archipelago.crossworldcreative.com">Open Archipelago</a></div>
          </div>
        </article>
        <article>
          <div><p className="cw-eng-label">In development</p><h3>Loom</h3></div>
          <div><p>A virtual tabletop for shared roleplaying sessions. Development includes a character data contract between the tabletop and the Crossworld backend.</p>
            <div className="cw-eng-links"><Link to="/dashboard/projects/loom">Loom project notes</Link></div>
          </div>
        </article>
        <article>
          <div><p className="cw-eng-label">Coming soon</p><h3>Crossworld Career</h3></div>
          <div><p>A career management project for job discovery, opportunity review and application tracking. The private workspace is currently offline.</p>
            <div className="cw-eng-links"><Link to="/dashboard/projects/career">About Crossworld Career</Link></div>
          </div>
        </article>
        <article>
          <div><p className="cw-eng-label">Working demo</p><h3>What to Wear</h3></div>
          <div><p>A weather-driven wardrobe app. I connected the React interface to an Express and MongoDB backend, integrated OpenWeather, and added authenticated wardrobe changes and profile editing.</p>
            <div className="cw-eng-links">
              <a href="https://wtwr.crossworldcreative.com">Open WTWR</a>
              <a href="https://github.com/rduffard/se_project_react">Frontend source</a>
              <a href="https://github.com/rduffard/se_project_express">API source</a>
            </div>
          </div>
        </article>
      </section>

      <section id="engineering-profile" className="cw-eng-profile" aria-labelledby="cw-eng-profile-title">
        <div>
          <p className="cw-eng-label">Professional profile</p>
          <h2 id="cw-eng-profile-title">Romain Duffard</h2>
          <p className="cw-eng-lead">Software engineering &amp; quality assurance</p>
          <div className="cw-eng-links">
            <a className="cw-lab-button" href={contact + "?subject=R%C3%A9sum%C3%A9%20request"}>Request résumé</a>
            <a href={contact}>Email</a>
            <a href="https://www.linkedin.com/in/romain-duffard/">LinkedIn</a>
            <a href="https://github.com/rduffard">GitHub</a>
            <Link to="/dashboard/projects">Project portfolio</Link>
          </div>
        </div>
      </section>
    </article>
  );
}
