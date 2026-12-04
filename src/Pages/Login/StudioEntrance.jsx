import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import Landing from "./components/Landing/Landing.jsx";
import "./StudioEntrance.css";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const fallbackDuration = 170;
const transitionClass = "cw-studio-handoff";

export default function StudioEntrance() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const entering = useRef(false);
  const exitTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(exitTimer.current), []);

  function enter() {
    if (entering.current) return;
    entering.current = true;

    function openStudio(fallbackHandoff = false) {
      navigate("/studio", { state: { enteredFromEntrance: true, fallbackHandoff } });
    }

    if (window.matchMedia(reducedMotion).matches) {
      openStudio();
      return;
    }

    if (typeof document.startViewTransition === "function" && !document.hidden) {
      const root = document.documentElement;
      root.classList.add(transitionClass);
      const cleanUp = () => root.classList.remove(transitionClass);
      const transition = document.startViewTransition(() => flushSync(() => openStudio()));
      transition.finished.then(cleanUp, cleanUp);
      return;
    }

    flushSync(() => setLeaving(true));
    exitTimer.current = window.setTimeout(() => openStudio(true), fallbackDuration);
  }

  return (
    <main className={`login__page login__page--landing cw-studio-entrance${leaving ? " cw-studio-entrance--leaving" : ""}`} inert={leaving || undefined}>
      <Landing phase="landing" onEnter={enter} />
    </main>
  );
}
