import WorldsMotionScene from "./WorldsMotionScene.jsx";
import WorldsArtV2 from "./WorldsArtV2.jsx";
import { bindWorldSurfaces } from "./worldsV2Surfaces.js";

const atlas = {
  Art: WorldsArtV2,
  bindDetails: bindWorldSurfaces,
  description: "Two illustrated worlds trace counter-rotating orbits above warm charcoal. Ochre and teal formations drift across their curved surfaces and share a ribbon of light where the worlds meet.",
  stillDescriptions: [
    "The worlds open apart as gold and teal arcs turn in opposite directions.",
    "The worlds draw closer and curved gold and teal contours run through their widened overlap.",
    "A gold contour crosses the overlap on the opposite diagonal.",
    "The worlds settle into the offset Crossworld mark.",
  ],
};

// The standard build uses V2. Set the build-time override to v1 for rollback.
const design = import.meta.env.VITE_WORLDS_IN_MOTION_VERSION === "v1" ? undefined : atlas;

export default function WorldsInMotion({ paused }) {
  return <WorldsMotionScene paused={paused} design={design} />;
}
