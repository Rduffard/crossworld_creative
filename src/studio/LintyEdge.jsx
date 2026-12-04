import { useEffect, useLayoutEffect, useRef, useState } from "react";
import idleAtlas from "./art/linty-idle.webp";
import idlePoster from "./art/linty-idle-poster.png";
import sleepAtlas from "./art/linty-sleeping.png";
import sleepPoster from "./art/linty-sleeping-poster.png";
import hopAtlas from "./art/linty-surprise.png";
import timings from "./art/linty-timing.json";
import edgeTimings from "./art/linty-edge-timing.json";

const width = 384;
const height = 288;
const restDelay = 15000;
const clips = {
  sleeping: { ...edgeTimings.sleeping, url: sleepAtlas },
  surprise: { ...edgeTimings.surprise, url: hopAtlas },
  idle: { ...timings.idle, url: idleAtlas, loopStart: 0 },
};

export default function LintyEdge({ paused }) {
  const canvas = useRef(null);
  const restTimer = useRef(null);
  const [pose, setPose] = useState("sleeping");
  const [atlases, setAtlases] = useState(null);

  useEffect(() => {
    if (paused || atlases) return;
    let active = true;
    Promise.all(Object.entries(clips).map(async ([name, clip]) => {
      const image = new Image();
      image.src = clip.url;
      await image.decode();
      return [name, image];
    })).then((images) => {
      if (active) setAtlases(Object.fromEntries(images));
    }).catch(() => {
      // The approved stills remain available if an atlas cannot load.
    });
    return () => { active = false; };
  }, [atlases, paused]);

  useLayoutEffect(() => {
    if (paused || !atlases) return;
    const context = canvas.current.getContext("2d");
    if (!context) return;
    const name = pose === "settling" ? "sleeping" : pose;
    const clip = clips[name];
    const start = performance.now() + (pose === "sleeping" ? -clip.loopStart : 0);
    let timer;

    function draw() {
      let elapsed = performance.now() - start;
      if (elapsed >= clip.duration) {
        if (pose === "surprise") {
          setPose("idle");
          return;
        }
        elapsed = clip.loopStart + (elapsed - clip.duration) % (clip.duration - clip.loopStart);
      }
      const next = clip.frames.findIndex(([time]) => time > elapsed);
      const [, x, y] = next < 0 ? clip.frames.at(-1) : clip.frames[next - 1];
      context.clearRect(0, 0, width, height);
      context.drawImage(atlases[name], x, y, width, height, 0, 0, width, height);
      const nextTime = next < 0 ? clip.duration : clip.frames[next][0];
      timer = window.setTimeout(draw, nextTime - elapsed);
    }

    draw();
    return () => window.clearTimeout(timer);
  }, [atlases, paused, pose]);

  useEffect(() => () => window.clearTimeout(restTimer.current), []);

  function delayRest() {
    window.clearTimeout(restTimer.current);
    restTimer.current = window.setTimeout(() => setPose("settling"), restDelay);
  }

  function wake() {
    setPose((current) => {
      if (current === "idle" || current === "surprise") return current;
      return paused ? "idle" : "surprise";
    });
    delayRest();
  }

  const awake = pose === "idle" || pose === "surprise";
  const showCanvas = Boolean(atlases) && !paused;

  return (
    <button className="cw-eng-linty-perch" type="button" aria-label="Say hi to Linty"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") wake(); }}
      onPointerMove={() => { if (awake) delayRest(); }}
      onClick={wake}>
      <img src={awake ? idlePoster : sleepPoster} width={width} height={height} alt="" hidden={showCanvas} />
      <canvas ref={canvas} width={width} height={height} aria-hidden="true" hidden={!showCanvas} />
    </button>
  );
}
