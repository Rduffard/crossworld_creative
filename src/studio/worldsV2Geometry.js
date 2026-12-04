const radians = Math.PI / 180;

function interpolate(before, from, to, after, amount) {
  const startTangent = (to - before) / 2;
  const endTangent = (after - from) / 2;
  const delta = to - from;
  return from + amount * (startTangent + amount * (
    3 * delta - 2 * startTangent - endTangent + amount * (-2 * delta + startTangent + endTangent)
  ));
}

function spherePoint(longitude, latitude) {
  const lon = longitude * radians;
  const lat = latitude * radians;
  const width = Math.cos(lat);
  return [width * Math.sin(lon), -Math.sin(lat), width * Math.cos(lon)];
}

// Coordinates are [longitude, latitude] in degrees, with continuous longitudes across a patch.
// Sample once so playback only rotates and projects the resulting sphere coordinates.
export function createSurfacePath(points, { closed = false } = {}) {
  const count = points.length;
  const end = closed ? count : count - 1;
  const control = (index) => points[closed
    ? (index + count) % count
    : Math.max(0, Math.min(index, count - 1))];
  const vertices = [];

  for (let i = 0; i < end; i++) {
    const before = control(i - 1);
    const from = control(i);
    const to = control(i + 1);
    const after = control(i + 2);
    const span = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
    const steps = Math.max(2, Math.ceil(span / 5));

    for (let step = 0; step < steps; step++) {
      const amount = step / steps;
      const [lon, lat] = from.map((coordinate, axis) =>
        interpolate(before[axis], coordinate, to[axis], after[axis], amount));
      vertices.push(spherePoint(lon, lat));
    }
  }

  if (!closed && count) vertices.push(spherePoint(...points[count - 1]));
  return { vertices, closed };
}

function pointOnLimb(from, to, radius) {
  const amount = from.z / (from.z - to.z);
  const x = from.x + (to.x - from.x) * amount;
  const y = from.y + (to.y - from.y) * amount;
  const scale = radius / Math.hypot(x, y);
  return { x: x * scale, y: y * scale };
}

function svgPoint({ x, y }) {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

function closeAtLimb(start, end, radius) {
  const sweep = Number(end.x * start.y >= end.y * start.x);
  return `A${radius} ${radius} 0 0 ${sweep} ${svgPoint(start)}Z`;
}

// Orthographic projection. Everything beyond the horizon is hidden. A local filled patch
// that reaches it follows the short arc of the limb instead of closing along a chord.
export function projectSurfacePath(surface, { radius, turn = 0, tilt = 0 }) {
  const turnCos = Math.cos(turn * radians);
  const turnSin = Math.sin(turn * radians);
  const tiltCos = Math.cos(tilt * radians);
  const tiltSin = Math.sin(tilt * radians);
  let nearestDepth = 0;

  const points = surface.vertices.map(([x, y, z]) => {
    const horizontal = x * turnCos + z * turnSin;
    const turnedDepth = z * turnCos - x * turnSin;
    const vertical = y * tiltCos - turnedDepth * tiltSin;
    const depth = turnedDepth * tiltCos + y * tiltSin;
    nearestDepth = Math.max(nearestDepth, depth);
    return {
      x: horizontal * radius,
      y: vertical * radius,
      z: depth,
    };
  });

  if (points.length < 2 || nearestDepth <= 0) return { d: "", opacity: 0 };
  const depth = Math.min(1, nearestDepth / .26);
  const opacity = depth * depth * (3 - 2 * depth);
  const firstHidden = points.findIndex((point) => point.z <= 0);

  if (firstHidden < 0) {
    const d = `M${points.map(svgPoint).join(" ")}${surface.closed ? "Z" : ""}`;
    return { d, opacity };
  }

  // For a closed outline, start on its far side so every visible run has both limb endpoints.
  const offset = surface.closed ? firstHidden : 0;
  let previous = points[offset];
  let d = previous.z > 0 ? `M${svgPoint(previous)}` : "";
  let start;

  for (let i = 1; i < points.length + Number(surface.closed); i++) {
    const current = points[(offset + i) % points.length];
    if (current.z > 0) {
      if (previous.z <= 0) {
        start = pointOnLimb(previous, current, radius);
        d += `M${svgPoint(start)}`;
      }
      d += ` ${svgPoint(current)}`;
    } else if (previous.z > 0) {
      const end = pointOnLimb(previous, current, radius);
      d += ` ${svgPoint(end)}`;
      if (surface.closed) d += closeAtLimb(start, end, radius);
    }
    previous = current;
  }

  return { d, opacity };
}
