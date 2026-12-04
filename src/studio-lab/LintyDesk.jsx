import { useEffect, useLayoutEffect, useRef, useState } from "react";
import lintyPoster from "../studio-preview/art/linty-idle-poster.png";
import celebrationAtlas from "./art/linty-celebration.webp";
import idleAtlas from "./art/linty-idle.webp";
import timings from "./art/linty-timing.json";
import "./LintyDesk.css";

const frameWidth = 384;
const frameHeight = 288;

function decodeAtlas(url) {
  const atlas = new Image();
  atlas.src = url;
  return atlas.decode().then(() => atlas);
}

export default function LintyDesk({ paused }) {
  const deskRef = useRef(null);
  const canvasRef = useRef(null);
  const playhead = useRef({ clip: "idle", elapsed: 0 });
  const greetingTimer = useRef(0);
  const [atlases, setAtlases] = useState(null);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [greetings, setGreetings] = useState(0);
  const [showGreeting, setShowGreeting] = useState(false);
  const playing = onScreen && pageVisible && !paused;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(deskRef.current);
    const checkVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", checkVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", checkVisibility);
      window.clearTimeout(greetingTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!playing || atlases) return undefined;

    let active = true;
    // The lossless atlases and exposure timings come from Linty Cel Edition.
    Promise.all([decodeAtlas(idleAtlas), decodeAtlas(celebrationAtlas)])
      .then(([idle, celebration]) => {
        if (active && canvasRef.current?.getContext("2d")) {
          setAtlases({ idle, celebration });
        }
      })
      .catch(() => {
        // The original Linty poster and greeting remain available.
      });

    return () => { active = false; };
  }, [atlases, playing]);

  useLayoutEffect(() => {
    if (!playing || !atlases) return undefined;

    const context = canvasRef.current.getContext("2d");
    const position = playhead.current;
    let lastTick = performance.now();
    let timer;

    function drawFrame() {
      const now = performance.now();
      position.elapsed += now - lastTick;
      lastTick = now;
      let clip = timings[position.clip];

      if (position.elapsed >= clip.duration) {
        if (position.clip === "celebration") {
          position.clip = "idle";
          position.elapsed = 0;
          clip = timings.idle;
        } else {
          position.elapsed %= clip.duration;
        }
      }

      const nextIndex = clip.frames.findIndex(([start]) => start > position.elapsed);
      const currentFrame = nextIndex < 0 ? clip.frames.at(-1) : clip.frames[nextIndex - 1];
      const [, x, y] = currentFrame;
      context.clearRect(0, 0, frameWidth, frameHeight);
      context.drawImage(atlases[position.clip], x, y, frameWidth, frameHeight,
        0, 0, frameWidth, frameHeight);

      const nextExposure = nextIndex < 0 ? clip.duration : clip.frames[nextIndex][0];
      timer = window.setTimeout(drawFrame, nextExposure - position.elapsed);
    }

    drawFrame();
    return () => {
      window.clearTimeout(timer);
      position.elapsed += performance.now() - lastTick;
    };
  }, [atlases, greetings, playing]);

  function greet() {
    if (!paused) playhead.current = { clip: "celebration", elapsed: 0 };
    setGreetings((count) => count + 1);
    setShowGreeting(true);
    window.clearTimeout(greetingTimer.current);
    greetingTimer.current = window.setTimeout(() => setShowGreeting(false), 4600);
  }

  return (
    <div className="cw-lab-linty" ref={deskRef}>
      <div className="cw-lab-linty-art" role="img" aria-label="Linty, Squash’s orange caterpillar mascot">
        {!atlases && <img src={lintyPoster} width={frameWidth} height={frameHeight} loading="lazy" alt="" />}
        <canvas ref={canvasRef} width={frameWidth} height={frameHeight} hidden={!atlases} aria-hidden="true" />
      </div>
      <div className="cw-lab-linty-response" aria-live="polite" aria-atomic="true">
        {showGreeting && <span>Hi, friend!</span>}
      </div>
      <button className="cw-lab-linty-button" type="button" onClick={greet}>Say hi to Linty</button>
    </div>
  );
}
