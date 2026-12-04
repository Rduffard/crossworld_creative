import { useEffect, useRef, useState } from "react";
import WorldsArt from "./WorldsArt.jsx";

const duration = 19_600;
const frameInterval = 1000 / 40;
const rests = [
  { time: 5_700, text: "The software chip reaches the turntable and cues the record." },
  { time: 8_780, text: "A folded manuscript carries the music back across the worlds." },
  { time: 12_850, text: "Two speech bubbles answer as the game die lands." },
  { time: 0, text: "Two overlapping worlds settle before the next exchange." },
];

// Held poses repeat between actions. The final pose matches the first.
// Columns are time, x, y, angle, horizontal scale, vertical scale, and opacity.
const tracks = {
  terminal: [
    [0, 202, 185, -10], [2100, 202, 185, -10], [2390, 202, 189, -14, 1.07, .93],
    [2750, 208, 169, -1], [3120, 202, 185, -10], [duration, 202, 185, -10],
  ],
  chip: [
    [0, 277, 254, -12], [2200, 277, 254, -12], [2550, 268, 252, -20],
    [3040, 300, 245, 3], [3690, 352, 281, 21], [4410, 412, 306, -8],
    [5140, 469, 300, 6], [5620, 474, 308, 10, 1.12, .83], [5870, 466, 301, 4],
    [13000, 466, 301, 4], [14000, 415, 328, -7], [15000, 329, 299, -16],
    [16000, 277, 254, -12], [duration, 277, 254, -12],
  ],
  needle: [
    [0, 43, -25, -15], [5200, 43, -25, -15], [5800, 43, -25, 25],
    [12500, 43, -25, 25], [13200, 43, -25, -15], [duration, 43, -25, -15],
  ],
  record: [[0, -10, 0, 0], [5480, -10, 0, 0], [13100, -10, 0, 1440], [duration, -10, 0, 1440]],
  note: [
    [0, 551, 263, 9], [5530, 551, 263, 9], [5940, 551, 227, -4],
    [6900, 505, 175, -24], [7900, 447, 180, 14], [8750, 350, 214, -11],
    [9810, 259, 278, -14], [10300, 275, 313, 11], [11600, 333, 345, 23],
    [12100, 367, 351, 2], [12570, 366, 346, 7, 1.16, 1.16],
    [13120, 393, 335, 9], [14300, 488, 249, 17], [15300, 551, 263, 9], [duration, 551, 263, 9],
  ],
  manuscript: [
    [0, 479, 215, 12], [7100, 479, 215, 12], [7530, 473, 219, 1, 1.04, .94],
    [8050, 479, 215, 12], [duration, 479, 215, 12],
  ],
  plane: [
    [0, 393, 242, -15], [7200, 393, 242, -15], [7650, 419, 225, -22],
    [8250, 414, 195, -8], [8800, 349, 201, 16, -1, 1], [9370, 285, 240, -2, -1, 1],
    [10150, 242, 270, -24, -1, 1], [11150, 267, 225, -25], [12650, 323, 179, -7],
    [14200, 388, 191, 19], [15300, 393, 242, -15], [duration, 393, 242, -15],
  ],
  die: [
    [0, 208, 341, -17], [9250, 208, 341, -17], [9630, 208, 348, -28, 1.15, .83],
    [10110, 226, 292, 111], [10500, 241, 310, 268], [10950, 247, 342, 359],
    [11190, 245, 349, 350, 1.19, .79], [11580, 242, 341, 360],
    [13300, 242, 341, 360], [13900, 228, 325, 354], [14550, 208, 341, 343], [duration, 208, 341, 343],
  ],
  speech: [
    [0, 368, 385, -9], [11700, 368, 385, -9], [12180, 362, 372, -13, 1.14, 1.12],
    [12480, 369, 377, -7, .96, 1.03], [12970, 368, 385, -9], [duration, 368, 385, -9],
  ],
  reply: [
    [0, 403, 407, 8], [12340, 403, 407, 8], [12850, 414, 397, 14, 1.15, 1.13],
    [13290, 407, 402, 7], [13800, 403, 407, 8], [duration, 403, 407, 8],
  ],
  spark: [
    [0, 473, 282, 0, .6, .6, 0], [5410, 473, 282, 0, .6, .6, 0],
    [5690, 473, 275, 13, 1, 1, 1], [6150, 473, 259, 24, 1.14, 1.14, 0],
    [10850, 245, 334, 29, .52, .52, 0], [11140, 255, 310, 12, .94, .94, 1],
    [11600, 264, 300, -19, 1.1, 1.1, 0], [duration, 473, 282, 0, .6, .6, 0],
  ],
};

function poseAt(track, time, name) {
  const point = track.findIndex(([offset]) => offset > time);
  const end = point < 0 ? track.length - 1 : point;
  const a = track[end - 1];
  const b = track[end];
  const progress = (time - a[0]) / (b[0] - a[0]);
  const amount = name === "record" ? progress : progress * progress * (3 - 2 * progress);
  return Array.from({ length: 6 }, (_, index) => {
    const fallback = index > 2 ? 1 : 0;
    const start = a[index + 1] ?? fallback;
    const finish = b[index + 1] ?? fallback;
    return start + (finish - start) * amount;
  });
}

function draw(actors, time) {
  for (const actor of actors) {
    const [x, y, angle, sx, sy, opacity] = poseAt(actor.track, time, actor.name);
    const next = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`;
    if (actor.last !== next) {
      actor.element.setAttribute("transform", next);
      actor.last = next;
    }
    if (actor.name === "spark") actor.element.setAttribute("opacity", opacity.toFixed(3));
  }
}

export default function WorldsInMotion({ paused }) {
  const artRef = useRef(null);
  const scene = useRef({ actors: [], time: 0, still: -1 });
  const [status, setStatus] = useState("");

  useEffect(() => {
    const svg = artRef.current;
    const state = scene.current;
    state.actors = Array.from(svg.querySelectorAll("[data-world-actor]"), (element) => {
      const name = element.dataset.worldActor;
      return { element, name, track: tracks[name], last: "" };
    });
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
        draw(state.actors, state.time);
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
    };
  }, [paused]);

  function advance() {
    const state = scene.current;
    if (paused) {
      state.still = (state.still + 1) % rests.length;
      const still = rests[state.still];
      state.time = still.time;
      setStatus(still.text);
    } else {
      state.time = 1900;
      state.still = -1;
      setStatus("Scene restarted.");
    }
    draw(state.actors, state.time);
  }

  return (
    <figure className="cw-lab-press" id="worlds-in-motion" tabIndex={-1} aria-labelledby="cw-worlds-title" aria-describedby="cw-worlds-description">
      <div className="cw-lab-press-art cw-lab-worlds-art">
        <WorldsArt artRef={artRef} />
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
      <p className="cw-lab-sr" id="cw-worlds-description">Two overlapping circles hold a terminal, a game die, a manuscript, a record player, and a pair of speech bubbles. They pass ideas between worlds.</p>
      <span className="cw-lab-sr" role="status">{status}</span>
    </figure>
  );
}
