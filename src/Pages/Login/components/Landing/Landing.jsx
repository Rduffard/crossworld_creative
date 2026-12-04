import { Link } from "react-router-dom";
import logo from "../../../../assets/logo-noBG.png";
import PreviewTransitionLink from "../../../../studio-preview/PreviewTransitionLink.jsx";
import "./Landing.css";

function Landing({ phase, onEnter, onTransitionEnd }) {
  return (
    <section
      className="login__landing"
      aria-hidden={phase !== "landing"}
      onTransitionEnd={onTransitionEnd}
    >
      <div className="login__landing-stack">
        <div className="login__brand">
          <img
            className="login__logo"
            src={logo}
            alt="Crossworld Creative"
            width="1024"
            height="1024"
            fetchPriority="high"
            draggable="false"
          />
          <p className="login__tagline">Reality is just the first draft.</p>
        </div>

        <div className="login__landing-actions">
          <button
            type="button"
            className="login__enter-button"
            onClick={onEnter}
            disabled={phase !== "landing"}
          >
            Enter
          </button>
          {phase === "landing" && (
            <div className="login__preview-links">
              <PreviewTransitionLink className="login__preview-link" to="/studio-preview">
                Explore the Studio — Preview
              </PreviewTransitionLink>
              <Link className="login__preview-link" to="/studio-lab">
                Studio Lab — Experimental Preview
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Landing;
