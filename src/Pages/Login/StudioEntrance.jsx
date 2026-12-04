import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import Landing from "./components/Landing/Landing.jsx";
import "./StudioEntrance.css";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const logoHold = 340;
const arrivalDuration = 620;
const transitionClass = "cw-studio-handoff";

function showStudioHandoff(entrance) {
  const root = document.documentElement;
  const curtain = document.createElement("div");
  curtain.className = "login__page cw-studio-handoff-curtain";
  curtain.inert = true;
  curtain.setAttribute("aria-hidden", "true");

  const logo = entrance.querySelector(".login__logo");
  if (logo?.naturalWidth) {
    const { left, top, width, height } = logo.getBoundingClientRect();
    const anchor = document.createElement("img");
    anchor.className = "cw-studio-handoff-logo";
    anchor.src = logo.currentSrc || logo.src;
    anchor.alt = "";
    Object.assign(anchor.style, {
      left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`,
      filter: getComputedStyle(logo).filter,
    });
    curtain.append(anchor);
  }

  const lifetime = new AbortController();
  const events = { signal: lifetime.signal };
  const timer = window.setTimeout(finish, arrivalDuration + 80);
  function finish() {
    lifetime.abort();
    window.clearTimeout(timer);
    curtain.remove();
    root.classList.remove(transitionClass);
  }

  curtain.addEventListener("animationend", (event) => {
    if (event.target === curtain) finish();
  }, events);
  window.addEventListener("popstate", finish, events);
  window.addEventListener("pagehide", finish, events);
  document.addEventListener("pointerdown", finish, { ...events, capture: true });
  document.addEventListener("keydown", finish, { ...events, capture: true });
  root.classList.add(transitionClass);
  document.body.append(curtain);
}

export default function StudioEntrance() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const entering = useRef(false);
  const entrance = useRef(null);
  const exitTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(exitTimer.current), []);

  function enter() {
    if (entering.current) return;
    entering.current = true;

    function openStudio() {
      navigate("/studio", { state: { enteredFromEntrance: true } });
    }

    const motion = window.matchMedia(reducedMotion);
    if (motion.matches || document.hidden) {
      openStudio();
      return;
    }

    const tagline = entrance.current.querySelector(".login__tagline");
    const caption = getComputedStyle(tagline);
    tagline.style.setProperty("--cw-caption-opacity", caption.opacity);
    tagline.style.setProperty("--cw-caption-transform", caption.transform);
    tagline.style.setProperty("--cw-caption-filter", caption.filter);
    setLeaving(true);
    exitTimer.current = window.setTimeout(() => {
      const activeEntrance = entrance.current;
      if (!activeEntrance) return;
      if (!motion.matches && !document.hidden) showStudioHandoff(activeEntrance);
      flushSync(openStudio);
    }, logoHold);
  }

  return (
    <main ref={entrance} className={`login__page login__page--landing cw-studio-entrance${leaving ? " cw-studio-entrance--leaving" : ""}`} inert={leaving || undefined}>
      <Landing phase="landing" onEnter={enter} />
    </main>
  );
}
