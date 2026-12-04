import { useEffect, useRef } from "react";

import "./studio-atmosphere.css";

const TAU = Math.PI * 2;

function createScene(app, Container, Graphics) {
  const field = new Container({ eventMode: "none" });
  const orbit = new Container({ eventMode: "none" });
  const trace = new Graphics()
    .ellipse(0, 0, 1, 0.39)
    .stroke({ color: 0xe4bb77, alpha: 0.17, width: 0.002 });
  const waypoint = new Graphics()
    .circle(0, 0, 5).fill({ color: 0xd18b3e, alpha: 0.11 })
    .circle(0, 0, 1.7).fill({ color: 0xffdda0, alpha: 0.85 });
  orbit.addChild(trace, waypoint);
  field.addChild(orbit);
  app.stage.addChild(field);

  const motes = Array.from({ length: 24 }, (_, index) => {
    const phase = index * 2.39996;
    const distance = 0.23 + ((index * 7) % 23) / 25;
    const radius = index % 5 === 0 ? 1.7 : 0.85;
    const color = index % 6 === 0 ? 0xd58854 : 0xf0bb6c;
    const mote = new Graphics().circle(0, 0, radius).fill(color);
    field.addChild(mote);
    return { mote, phase, distance, period: 120 + (index % 8) * 12 };
  });

  let elapsed = 0;
  const pointer = { x: 0, y: 0 };
  const parallax = { x: 0, y: 0 };

  function update(delta) {
    elapsed += delta;
    const { width, height } = app.screen;
    const radius = Math.min(width * 0.35, height * 0.7);
    const easing = 1 - Math.exp(-delta * 4);
    parallax.x += (pointer.x - parallax.x) * easing;
    parallax.y += (pointer.y - parallax.y) * easing;
    field.position.set(width * 0.73 + parallax.x * 14, height * 0.43 + parallax.y * 9);

    const orbitRadius = radius * 0.76;
    const angle = elapsed * TAU / 92 - 1.2;
    orbit.rotation = -0.48 + Math.sin(elapsed * 0.045) * 0.06;
    trace.scale.set(orbitRadius);
    waypoint.position.set(Math.cos(angle) * orbitRadius, Math.sin(angle) * orbitRadius * 0.39);
    waypoint.alpha = 0.55 + Math.sin(elapsed * 0.4) * 0.12;

    for (const { mote, phase, distance, period } of motes) {
      const direction = phase + elapsed * TAU / period;
      mote.position.set(
        Math.cos(direction) * radius * distance * 1.35,
        Math.sin(direction) * radius * distance * 0.72,
      );
      mote.alpha = 0.24 + Math.sin(phase + elapsed * 0.48) * 0.16;
    }
  }

  return { pointer, update };
}

export default function StudioAtmosphere() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;

    const mount = mountRef.current;
    const hero = mount.parentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let initializing = false;
    let disposed = false;
    let app;
    let scene;

    const shouldPlay = () => visible && !reduced.matches && !document.hidden;

    function resize() {
      if (!app) return;
      app.renderer.resize(Math.max(mount.clientWidth, 1), Math.max(mount.clientHeight, 1));
      scene.update(0);
      if (shouldPlay()) app.render();
    }

    async function initialize() {
      initializing = true;
      let layer;
      try {
        const { Application, Container, Graphics } = await import("pixi.js");
        if (disposed || !shouldPlay()) {
          initializing = false;
          return;
        }
        layer = new Application();
        await layer.init({
          autoStart: false,
          autoDensity: true,
          resolution: Math.min(window.devicePixelRatio || 1, 1.5),
          preference: ["webgl"],
          powerPreference: "low-power",
          backgroundAlpha: 0,
          antialias: true,
          width: Math.max(mount.clientWidth, 1),
          height: Math.max(mount.clientHeight, 1),
        });
        if (disposed) {
          layer.destroy({ removeView: true }, { children: true });
          return;
        }
        scene = createScene(layer, Container, Graphics);
        layer.ticker.maxFPS = 30;
        layer.ticker.add(({ deltaMS }) => scene.update(deltaMS / 1000));
        mount.append(layer.canvas);
        app = layer;
        resize();
        syncPlayback();
      } catch {
        // The artwork beneath this optional canvas remains visible.
        if (layer?.renderer) layer.destroy({ removeView: true }, { children: true });
        app = undefined;
        scene = undefined;
      }
    }

    function syncPlayback() {
      if (shouldPlay()) {
        if (app) app.start();
        else if (!initializing) void initialize();
      } else {
        app?.stop();
      }
    }

    function movePointer(event) {
      if (!scene || event.pointerType !== "mouse") return;
      scene.pointer.x = event.clientX / window.innerWidth - 0.5;
      scene.pointer.y = event.clientY / window.innerHeight - 0.5;
    }

    function resetPointer() {
      if (!scene) return;
      scene.pointer.x = 0;
      scene.pointer.y = 0;
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    const sizing = new ResizeObserver(resize);
    visibility.observe(mount);
    sizing.observe(mount);
    reduced.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    hero.addEventListener("pointermove", movePointer, { passive: true });
    hero.addEventListener("pointerleave", resetPointer);

    return () => {
      disposed = true;
      visibility.disconnect();
      sizing.disconnect();
      reduced.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      hero.removeEventListener("pointermove", movePointer);
      hero.removeEventListener("pointerleave", resetPointer);
      app?.destroy({ removeView: true }, { children: true });
    };
  }, []);

  return <div className="studio-atmosphere" ref={mountRef} aria-hidden="true" />;
}
