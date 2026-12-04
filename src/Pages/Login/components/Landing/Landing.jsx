import logo from "../../../../assets/logo-noBG.png";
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
        </div>
      </div>
    </section>
  );
}

export default Landing;
