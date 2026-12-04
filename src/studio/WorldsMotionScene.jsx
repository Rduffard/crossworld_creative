import { useEffect, useRef, useState } from "react";
import WorldsArtV1 from "./WorldsArtV1.jsx";

const duration = 19_600;
const frameInterval = 1000 / 40;
const rests = [
  { time: 5_500, text: "The two rings open apart as gold and teal arcs turn in opposite directions." },
  { time: 9_250, text: "The rings draw closer and their overlap widens into a striped lens." },
  { time: 13_000, text: "The gold band crosses the overlap on the opposite diagonal." },
  { time: 0, text: "The rings settle back into the offset Crossworld mark." },
];

// A quiet opening, an outward turn, a central crossing, and a return.
// Columns are time, x, y, angle, horizontal scale, and vertical scale.
const tracks = {
  "left-field": [
    [0], [2_600], [5_400, -16, 21], [6_500, -16, 21],
    [9_250, 37, 26], [10_500, 37, 26], [13_000, 18, -10],
    [15_800], [duration],
  ],
  "right-field": [
    [0], [2_850], [5_400, 20, -18], [6_500, 20, -18],
    [9_250, -29, -26], [10_500, -29, -26], [13_000, 16, -28],
    [15_800], [duration],
  ],
  "left-band": [
    [0], [2_100], [5_200, 0, 0, 68], [6_400, 0, 0, 68],
    [9_250, 0, 0, 150], [10_550, 0, 0, 150], [13_000, 0, 0, 217],
    [16_400, 0, 0, 360], [duration, 0, 0, 360],
  ],
  "right-band": [
    [0], [2_450], [5_550, 0, 0, -61], [6_500, 0, 0, -61],
    [9_250, 0, 0, -131], [10_550, 0, 0, -131], [13_000, 0, 0, -219],
    [16_400, 0, 0, -360], [duration, 0, 0, -360],
  ],
  etching: [
    [0], [2_400], [5_500, 0, 0, -32], [6_550, 0, 0, -32],
    [9_250, 0, 0, 145], [10_600, 0, 0, 145], [13_000, 0, 0, 190],
    [16_450, 0, 0, 360], [duration, 0, 0, 360],
  ],
  "center-rules": [
    [0], [2_850], [5_500, 0, 0, 47], [6_550, 0, 0, 47],
    [9_250, 0, 0, -141], [10_700, 0, 0, -141],
    [13_000, 0, 0, -207], [16_500, 0, 0, -360], [duration, 0, 0, -360],
  ],
  "lens-fold": [
    [0, 0, 0, -36], [2_850, 0, 0, -36],
    [5_500, -7, -31, -62, 1, .58], [6_700, -7, -31, -62, 1, .58],
    [9_250, 2, -4, 0, 1, 1.55], [10_600, 2, -4, 0, 1, 1.55],
    [13_000, 16, 13, 54, 1, .73],
    [16_100, 0, 0, -36], [duration, 0, 0, -36],
  ],
  register: [
    [0, 0, 0, -29], [2_050, 0, 0, -29],
    [5_500, 0, 0, -2], [6_600, 0, 0, -2],
    [9_250, 0, 0, 37], [10_650, 0, 0, 37], [13_000, 0, 0, -53],
    [16_200, 0, 0, -29], [duration, 0, 0, -29],
  ],
};

function poseAt(track, time) {
  const point = track.findIndex(([offset]) => offset > time);
  const end = point < 0 ? track.length - 1 : point;
  const a = track[end - 1];
  const b = track[end];
  const progress = (time - a[0]) / (b[0] - a[0]);
  const amount = progress * progress * (3 - 2 * progress);
  return Array.from({ length: 5 }, (_, index) => {
    const fallback = index > 2 ? 1 : 0;
    const start = a[index + 1] ?? fallback;
    const finish = b[index + 1] ?? fallback;
    return start + (finish - start) * amount;
  });
}

function draw(scene) {
  for (const actor of scene.actors) {
    const [x, y, angle, sx, sy] = poseAt(actor.track, scene.time);
    const next = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`;
    if (actor.last !== next) {
      actor.element.setAttribute("transform", next);
      actor.last = next;
    }
  }
  scene.drawDetails?.(scene.time);
}

export default function WorldsMotionScene({ paused, design }) {
  const Art = design?.Art ?? WorldsArtV1;
  const artRef = useRef(null);
  const scene = useRef({ actors: [], time: 0, still: -1 });
  const [status, setStatus] = useState("");

  useEffect(() => {
    const svg = artRef.current;
    const state = scene.current;
    state.actors = Array.from(svg.querySelectorAll("[data-world-actor]"), (element) => {
      const name = element.dataset.worldActor;
      return { element, track: tracks[name], last: "" };
    });
    state.drawDetails = design?.bindDetails?.(svg, poseAt);
    state.drawDetails?.(state.time);
    let request = 0;
    let onScreen = false;
    let last = null;

    function tick(now) {
      request = 0;
      if (last === null) last = now;
      const elapsed = now - last;
      if (elapsed >= frameInterval) {
        state.time = (state.time + Math.min(elapsed, 100)) % duration;
        last = now;
        draw(state);
      }
      request = requestAnimationFrame(tick);
    }

    function sync() {
      const playing = onScreen && !paused && !document.hidden;
      if (playing && !request) request = requestAnimationFrame(tick);
      if (!playing && request) {
        cancelAnimationFrame(request);
        request = 0;
        last = null;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(svg);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (request) cancelAnimationFrame(request);
      state.drawDetails = undefined;
    };
  }, [design, paused]);

  function advance() {
    const state = scene.current;
    if (paused) {
      state.still = (state.still + 1) % rests.length;
      const still = rests[state.still];
      state.time = still.time;
      setStatus(design?.stillDescriptions[state.still] ?? still.text);
    } else {
      state.time = 1900;
      state.still = -1;
      setStatus("Scene restarted.");
    }
    draw(state);
  }

  return (
    <figure className="cw-lab-press" id="worlds-in-motion" tabIndex={-1} aria-labelledby="cw-worlds-title" aria-describedby="cw-worlds-description">
      <div className="cw-lab-press-art cw-lab-worlds-art">
        <Art artRef={artRef} />
      </div>
      <figcaption>
        <div>
          <span>Studio illustration</span>
          <strong id="cw-worlds-title">Worlds in Motion</strong>
        </div>
        <button className="cw-lab-press-button" type="button" onClick={advance}>
          <span aria-hidden="true">✦</span> {paused ? "Next still" : "Replay the scene"}
        </button>
      </figcaption>
      <p className="cw-lab-sr" id="cw-worlds-description">{design?.description ?? "Two gold rings turn and slide across charcoal. Teal and copper arcs move around them while a band of gold cuts across their shared space."}</p>
      <span className="cw-lab-sr" role="status">{status}</span>
    </figure>
  );
}
