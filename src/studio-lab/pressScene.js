import { Application, Container, Graphics } from "pixi.js";

const ink = 0x211a18;
const paper = 0xffecbe;
const amber = 0xf9b74d;
const orange = 0xf07040;
const lilac = 0xa4a0ee;
const mint = 0xd9ec88;
const W = 720;
const H = 548;
const interval = 9600;

function rect(g, x, y, w, h, fill, edge = ink, radius = 0) {
  g.roundRect(x, y, w, h, radius).fill(fill);
  if (edge !== null) g.stroke({ color: edge, width: 3, join: "round" });
}

function oval(g, x, y, w, h, fill, edge = ink) {
  g.ellipse(x, y, w, h).fill(fill);
  if (edge !== null) g.stroke({ color: edge, width: 3 });
}

function polygon(g, points, fill, edge = ink) {
  g.poly(points).fill(fill);
  if (edge !== null) g.stroke({ color: edge, width: 3, join: "round" });
}

function line(g, points, color = ink, width = 3) {
  g.moveTo(points[0], points[1]);
  for (let index = 2; index < points.length; index += 2) {
    g.lineTo(points[index], points[index + 1]);
  }
  g.stroke({ color, width, cap: "round", join: "round" });
}

function sparkle(g, x, y, size, color) {
  polygon(g, [
    x, y - size, x + size * .27, y - size * .22, x + size, y,
    x + size * .27, y + size * .22, x, y + size,
    x - size * .27, y + size * .22, x - size, y, x - size * .27, y - size * .22,
  ], color, null);
}

function createScenery() {
  const g = new Graphics();
  g.circle(367, 286, 216).stroke({ color: ink, width: 1, alpha: .32 });
  g.circle(367, 286, 192).stroke({ color: ink, width: 1, alpha: .28 });
  g.circle(367, 286, 247).stroke({ color: paper, width: 1, alpha: .65 });
  for (let x = 27; x <= W; x += 12) {
    for (let y = 31; y <= H; y += 12) {
      const nearEdge = x < 142 || x > 565 || y > 458;
      if (nearEdge && (x * 5 + y * 3) % 23 > 5) {
        oval(g, x, y, 1, 1, { color: ink, alpha: .23 }, null);
      }
    }
  }
  oval(g, 374, 462, 242, 38, { color: ink, alpha: .10 }, null);
  oval(g, 365, 448, 220, 26, { color: ink, alpha: .18 }, null);
  line(g, [77, 466, 644, 466], ink, 1);
  sparkle(g, 133, 192, 25, ink);
  sparkle(g, 571, 148, 18, paper);
  sparkle(g, 627, 236, 10, ink);
  sparkle(g, 100, 335, 10, paper);
  return g;
}

function createChassis() {
  const g = new Graphics();
  rect(g, 210, 392, 33, 56, ink, ink, 8);
  rect(g, 469, 392, 33, 56, ink, ink, 8);
  rect(g, 533, 381, 25, 43, ink, ink, 8);
  oval(g, 224, 446, 28, 8, ink, null);
  oval(g, 489, 446, 28, 8, ink, null);
  polygon(g, [490, 231, 557, 198, 579, 217, 579, 373, 521, 411, 488, 390], orange);
  polygon(g, [180, 229, 255, 189, 555, 189, 576, 210, 507, 252, 191, 252], lilac);
  polygon(g, [240, 217, 274, 201, 475, 201, 459, 216], ink);
  rect(g, 174, 227, 348, 188, lilac, ink, 24);
  rect(g, 191, 243, 314, 110, ink, ink, 16);
  rect(g, 203, 255, 290, 86, paper, null, 9);
  rect(g, 210, 259, 275, 5, 0xe0cda4, null, 3);
  rect(g, 239, 366, 226, 17, ink, ink, 6);
  line(g, [249, 369, 455, 369], 0x776464, 2);
  for (let index = 0; index < 3; index += 1) {
    line(g, [535, 299 + index * 15, 561, 286 + index * 15], ink, 4);
  }
  oval(g, 200, 382, 5, 5, amber);
  oval(g, 496, 382, 5, 5, amber);
  line(g, [187, 402, 505, 402], 0x7772bd, 2);
  line(g, [256, 395, 437, 395], ink, 1);
  return g;
}

function createWheel() {
  const g = new Graphics();
  oval(g, 0, 0, 41, 41, ink, null);
  oval(g, 0, 0, 35, 35, orange, paper);
  oval(g, 0, 0, 24, 24, ink, null);
  for (let angle = 0; angle < 8; angle += 1) {
    const phase = angle * Math.PI / 4;
    line(g, [Math.sin(phase) * 25, Math.cos(phase) * 25, Math.sin(phase) * 31, Math.cos(phase) * 31], ink, 2);
  }
  oval(g, 0, 0, 9, 9, lilac, paper);
  oval(g, 20, 15, 5, 5, paper, null);
  g.position.set(558, 348);
  return g;
}

function createLever() {
  const g = new Graphics();
  line(g, [0, 0, 1, -83], ink, 11);
  line(g, [2, -6, 3, -72], paper, 2);
  oval(g, 0, -83, 14, 14, orange);
  oval(g, -4, -87, 4, 3, paper, null);
  oval(g, 0, 0, 10, 10, amber);
  g.position.set(179, 345);
  return g;
}

function drawSheet(g, variant) {
  g.clear();
  polygon(g, [-83, 121, -84, -4, -66, -24, 86, -24, 86, 121], mint);
  polygon(g, [-84, -4, -66, -24, -65, -4], paper);
  line(g, [-62, 3, 62, 3], ink, 1);
  line(g, [-62, 100, 62, 100], ink, 1);
  if (variant % 3 === 0) {
    oval(g, -11, 53, 25, 25, orange);
    oval(g, 27, 53, 25, 25, lilac);
    sparkle(g, 8, 53, 29, ink);
  } else if (variant % 3 === 1) {
    polygon(g, [-45, 79, -17, 27, 12, 79], lilac);
    polygon(g, [-3, 79, 25, 27, 54, 79], orange);
    sparkle(g, 46, 25, 13, ink);
  } else {
    oval(g, 3, 52, 39, 23, orange);
    g.ellipse(3, 52, 47, 15).stroke({ color: ink, width: 2 });
    sparkle(g, 3, 52, 24, paper);
  }
}

function drawFace(g, blink, glance, printing) {
  g.clear();
  const eyeHeight = blink ? 2 : 18;
  oval(g, 311 + glance, 292, 10, eyeHeight, ink, null);
  oval(g, 383 + glance, 292, 10, eyeHeight, ink, null);
  if (!blink) {
    oval(g, 308 + glance, 287, 2, 4, paper, null);
    oval(g, 380 + glance, 287, 2, 4, paper, null);
  }
  oval(g, 282, 305, 11, 4, 0xf5aa90, null);
  oval(g, 412, 305, 11, 4, 0xf5aa90, null);
  if (printing) {
    oval(g, 348, 311, 8, 9, ink, null);
  } else {
    g.moveTo(335, 308).quadraticCurveTo(348, 322, 360, 308)
      .stroke({ color: ink, width: 3, cap: "round" });
  }
}

const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => {
  const amount = clamp(value);
  return amount * amount * (3 - 2 * amount);
};

export async function mountPress(host) {
  const app = new Application();
  await app.init({
    width: W, height: H, resolution: Math.min(window.devicePixelRatio || 1, 2),
    backgroundAlpha: 0, antialias: true, autoDensity: true, autoStart: false,
    preference: ["webgl", "canvas"], powerPreference: "low-power",
  });

  const scene = new Container();
  const chassis = createChassis();
  const sheet = new Graphics();
  const wheel = createWheel();
  const lever = createLever();
  const face = new Graphics();
  const trail = new Graphics();
  const plane = new Graphics();
  polygon(plane, [-33, 14, 34, -11, 19, 23, 1, 10, -10, 19, -9, 11], paper);
  line(plane, [-9, 11, 34, -11, 1, 10], ink, 2);
  scene.addChild(sheet, chassis, wheel, lever, face, trail, plane);
  app.stage.addChild(createScenery(), scene);
  app.canvas.setAttribute("aria-hidden", "true");
  host.appendChild(app.canvas);

  let clock = 0;
  let start = -interval + 4300;
  let previousEdition = 0;
  let nextEdition = 0;
  let turn = 0;
  let drawn = -1;
  let glance = 0;
  let look = 0;
  let paused = true;
  let faceState = "";

  function paint(elapsed = clock - start) {
    const active = elapsed < 2850;
    const pull = ease(elapsed / 310) - ease((elapsed - 440) / 240);
    const lift = ease((elapsed - 360) / 630);
    const departure = ease((elapsed - 1320) / 280);
    const flight = clamp((elapsed - 1510) / 1140);
    const returnSheet = ease((elapsed - 2020) / 560);
    const showNext = elapsed >= 1770;
    const displayedVariant = showNext ? nextEdition : previousEdition;
    if (drawn !== displayedVariant) {
      drawSheet(sheet, displayedVariant);
      drawn = displayedVariant;
    }

    lever.rotation = -.17 + pull * .68;
    wheel.rotation = turn + ease((elapsed - 200) / 2050) * Math.PI;
    scene.y = 3 * Math.sin(Math.PI * ease((elapsed - 250) / 580));
    sheet.position.set(357, 136 - 33 * lift + 55 * departure - 55 * returnSheet);
    sheet.rotation = -.08 - .07 * lift + .07 * departure;
    sheet.alpha = showNext ? returnSheet : 1 - departure;

    const air = elapsed > 1510 && elapsed < 2650;
    plane.visible = air;
    trail.clear();
    if (air) {
      const x = 380 + 365 * flight;
      const y = 144 - Math.sin(Math.PI * flight) * 75 - flight * 56;
      plane.position.set(x, y);
      plane.rotation = -.48 + .39 * flight;
      for (let dot = 1; dot <= 6; dot += 1) {
        if (flight > dot * .018) oval(trail, x - dot * 12, y + dot * 3, 2, 2, ink, null);
      }
    }
    glance += (look - glance) * .12;
    const blinkPhase = clock % 5150;
    const blink = !paused && !active && blinkPhase > 4850 && blinkPhase < 4960;
    const printing = active && elapsed > 410 && elapsed < 1550;
    const gaze = Math.round(glance);
    const expression = `${blink}/${gaze}/${printing}`;
    if (faceState !== expression) {
      drawFace(face, blink, gaze, printing);
      faceState = expression;
    }
  }

  function begin(edition) {
    const elapsed = clock - start;
    if (elapsed >= 1770) previousEdition = nextEdition;
    turn = (turn + ease((elapsed - 200) / 2050) * Math.PI) % (Math.PI * 2);
    nextEdition = edition;
    start = clock;
  }

  function tick(ticker) {
    clock += ticker.deltaMS;
    if (clock - start > interval) {
      begin((nextEdition + 1) % 3);
    }
    paint();
  }

  app.ticker.maxFPS = 40;
  app.ticker.add(tick);
  paint(interval);
  app.render();
  return {
    run(edition) {
      begin(edition);
      if (paused) {
        start = clock - 3000;
        paint(interval);
        app.render();
      }
    },
    look(clientX) {
      look = clientX === null ? 0 : Math.max(-8, Math.min(8, clientX * 16 - 8));
    },
    pause(value) {
      paused = value;
      if (value) app.stop();
      else app.start();
    },
    destroy() {
      app.destroy(true, { children: true });
    },
  };
}
