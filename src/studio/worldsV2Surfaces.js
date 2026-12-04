import { createSurfacePath, projectSurfacePath } from "./worldsV2Geometry.js";

function formation(points, fill, stroke, opacity) {
  return { path: createSurfacePath(points, { closed: fill !== "none" }), fill, stroke, opacity };
}

const ochre = "#cca16a";
const jade = "#8eb6a2";

export const surfaces = /* @__PURE__ */ (() => ({
  ochre: {
    radius: 157,
    track: [
      [0, -6, 5], [2_400, -6, 5], [5_400, 11, -4], [6_500, 11, -4],
      [9_250, -12, -7], [10_500, -12, -7], [13_000, -20, 3], [16_100, -6, 5], [19_600, -6, 5],
    ],
    formations: [
      formation([[-88,24],[-65,37],[-42,34],[-22,39],[2,50],[23,58],[50,48],[59,38],[45,33],[25,33],[13,26],[-1,20],[-10,10],[-24,5],[-35,8],[-38,18],[-57,21],[-74,14]], "#946b45", ochre, .76),
      formation([[-78,35],[-55,39],[-29,31],[-8,42],[22,55],[48,47],[41,41],[20,42],[6,35],[-14,24],[-35,29],[-62,29]], "#c09863", "#d3ab74", .5),
      formation([[-83,12],[-58,15],[-43,12],[-40,2],[-28,-1],[-10,3],[1,13],[19,22],[39,23],[59,28]], "none", ochre, .69),
      formation([[-89,4],[-60,8],[-49,3],[-46,-7],[-31,-11],[-15,-6],[0,0],[11,10],[35,17],[58,19]], "none", ochre, .37),
      formation([[-60,-46],[-38,-34],[-23,-35],[-7,-25],[4,-19],[19,-22],[32,-16],[50,-20],[59,-32],[40,-35],[19,-43],[5,-49],[-18,-51],[-30,-58],[-59,-61]], "#87523e", "#bd8161", .68),
      formation([[-57,-53],[-35,-42],[-20,-43],[-9,-36],[3,-27],[11,-25],[18,-31],[40,-24],[54,-31]], "none", "#df9f75", .66),
      formation([[-82,-66],[-51,-60],[-41,-51],[-24,-51],[-11,-47],[8,-43],[24,-39],[42,-39],[69,-34]], "none", ochre, .43),
      formation([[-18,-18],[-11,-13],[-4,-14],[-8,-20],[-14,-22]], "#b48355", ochre, .74),
      formation([[-3,-12],[2,-9],[6,-10],[4,-14],[-1,-16]], "#b48355", ochre, .65),
      formation([[9,-6],[13,-3],[16,-4],[14,-7]], "#bc9463", ochre, .68),
      formation([[-67,-20],[-49,-23],[-31,-22],[-20,-19]], "none", "#a0b39b", .43),
    ],
  },
  teal: {
    radius: 132,
    track: [
      [0, 5, -4], [2_650, 5, -4], [5_500, -12, 3], [6_550, -12, 3],
      [9_250, 13, -5], [10_600, 13, -5], [13_000, 24, 0], [16_400, 5, -4], [19_600, 5, -4],
    ],
    formations: [
      formation([[31,74],[49,69],[69,53],[74,37],[57,20],[43,13],[32,4],[33,-8],[21,-19],[11,-18],[14,-7],[6,2],[8,16],[22,29],[28,47],[21,59]], "#527b68", jade, .8),
      formation([[43,69],[62,61],[73,45],[62,31],[48,24],[36,15],[23,9],[23,19],[34,31],[39,46],[32,58]], "#789582", jade, .56),
      formation([[21,74],[9,63],[17,46],[14,31],[1,18],[-2,3],[5,-9],[1,-22]], "none", jade, .64),
      formation([[8,68],[-2,57],[6,46],[5,35],[-7,21],[-12,8],[-9,-3],[-3,-13],[-9,-21]], "none", jade, .38),
      formation([[-86,-8],[-61,-19],[-48,-16],[-36,-23],[-28,-28],[-9,-31],[9,-29],[24,-34],[17,-44],[-2,-48],[-31,-45],[-50,-49],[-69,-41],[-83,-32]], "#466755", jade, .69),
      formation([[-90,-28],[-71,-35],[-57,-31],[-41,-36],[-29,-34],[-15,-41],[2,-39],[17,-41]], "none", jade, .54),
      formation([[-75,-55],[-54,-57],[-31,-52],[-10,-54],[16,-51],[31,-42]], "none", jade, .39),
      formation([[52,-16],[64,-19],[68,-32],[64,-42],[52,-40],[51,-29],[45,-24]], "#945f4b", "#d19475", .7),
      formation([[39,-17],[43,-14],[47,-17],[46,-21],[42,-22]], "#a6765d", "#d19475", .62),
      formation([[29,-25],[34,-22],[39,-24],[37,-29],[30,-30]], "#927253", "#c6a876", .72),
      formation([[18,-62],[30,-57],[36,-51],[43,-44],[45,-35]], "none", "#c88a70", .53),
    ],
  },
}))();

export function projectFormation(formation, surface, turn, tilt) {
  const { d, opacity } = projectSurfacePath(formation.path, { radius: surface.radius, turn, tilt });
  return { d, opacity: formation.opacity * opacity };
}

export function bindWorldSurfaces(svg, poseAt) {
  const actors = Array.from(svg.querySelectorAll("[data-world-surface]"), (group) => {
    const surface = surfaces[group.dataset.worldSurface];
    const elements = group.querySelectorAll("path");
    let last = "";

    return (time) => {
      const [turn, tilt] = poseAt(surface.track, time);
      const key = `${turn.toFixed(2)} ${tilt.toFixed(2)}`;
      if (key === last) return;
      last = key;

      surface.formations.forEach((formation, index) => {
        const element = elements[index];
        const { d, opacity } = projectFormation(formation, surface, turn, tilt);
        if (element.getAttribute("d") !== d) element.setAttribute("d", d);
        const alpha = opacity.toFixed(3);
        if (element.getAttribute("opacity") !== alpha) element.setAttribute("opacity", alpha);
      });
    };
  });

  return (time) => actors.forEach((draw) => draw(time));
}
