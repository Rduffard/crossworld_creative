import { useId } from "react";
import { projectFormation, surfaces } from "./worldsV2Surfaces.js";

const gold = "#c9a470";
const paleGold = "#dfbf8b";
const teal = "#88a99a";
const copper = "#b88369";

const left = { x: 279, y: 220, radius: 157 };
const right = { x: 436, y: 312, radius: 132 };

const points = [
  [118, 112], [141, 108], [131, 139], [92, 177], [106, 204], [89, 239], [153, 81],
  [291, 49], [374, 53], [424, 74], [474, 88], [486, 109], [511, 100], [548, 85],
  [582, 125], [574, 158], [605, 173], [629, 194], [622, 241], [608, 258], [642, 306],
  [608, 309], [626, 416], [587, 433], [595, 462], [560, 476], [502, 471], [458, 486],
  [408, 479], [328, 469], [309, 492], [266, 477], [191, 465], [157, 427], [179, 422],
  [132, 401], [149, 378], [97, 332], [81, 364], [87, 421],
];

function Plate() {
  return (
    <g fill="none" stroke={gold}>
      <path d="M49 98V47h55m512 0h55v51m0 352v51h-55m-512 0H49v-51" opacity=".33" />
      <path d="M49 113h9m604 0h9m0 322h-9m-604 0h-9M113 47v6m494-6v6m0 442v6m-494 0v-6" opacity=".28" />
      <path d="M90 123h16m-8-8v16M608 426h16m-8-8v16M577 95h46m-28 7h28M96 453h38m-38 7h22" opacity=".42" />
      <path d="M115 308C103 227 134 144 201 94m326 336c47-22 75-55 89-103" strokeDasharray="2 6" opacity=".33" />
      {points.map(([x, y], index) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={index % 6 === 0 ? 1.25 : .75} fill={gold} opacity={index % 4 === 0 ? .52 : .26} stroke="none" />
      ))}
    </g>
  );
}

function Surface({ name }) {
  const surface = surfaces[name];
  const [, turn, tilt] = surface.track[0];
  return (
    <g data-world-surface={name} strokeWidth="1" strokeLinejoin="round" strokeLinecap="round">
      {surface.formations.map((formation, index) => (
        <path key={index} fill={formation.fill} stroke={formation.stroke} {...projectFormation(formation, surface, turn, tilt)} />
      ))}
    </g>
  );
}

function OchreWorld({ ids }) {
  return (
    <g data-world-actor="left-field" id={ids.leftWorld}>
      <g transform={`translate(${left.x} ${left.y})`}>
        <circle r={left.radius} fill={`url(#${ids.ochreLight})`} />
        <Surface name="ochre" />
        <circle r={left.radius} fill={`url(#${ids.terrainShade})`} />
        <g data-world-actor="left-band" fill="none" strokeLinecap="round">
          <path d="M-147 44C-119 94 7 102 112 34" stroke={gold} strokeWidth="1.3" opacity=".64" />
          <path d="M-143 59C-106 110 5 111 91 64m15-8 9-6" stroke={paleGold} opacity=".43" />
          <path d="M-89-112C-42-137 28-128 65-106m13 8 8 6" stroke={teal} strokeWidth="1.4" opacity=".65" />
          <path d="M-146 44l4-4 4 4-4 4Z" fill={paleGold} opacity=".77" />
        </g>
        <g data-world-actor="etching" transform="rotate(0)" fill="none" stroke={paleGold}>
          <path d="M-93-36c16-16 34-19 56-20m-57 26c12-12 22-15 40-17m-42 23c9-9 18-13 27-15" opacity=".45" />
          <path d="M-99-28v7m-4-3.5h8" opacity=".67" />
        </g>
        <g fill="none" strokeLinecap="round">
          <circle r={left.radius} stroke={gold} strokeOpacity=".76" strokeWidth="1.2" />
          <path d="M-156 12A157 157 0 0 1 43-151" stroke={paleGold} strokeWidth="1.75" opacity=".88" />
          <path d="M-150 16A151 151 0 0 1-57-140m27-8a151 151 0 0 1 46-2" stroke={gold} opacity=".56" />
        </g>
      </g>
    </g>
  );
}

function TealWorld({ ids }) {
  return (
    <g data-world-actor="right-field">
      <g transform={`translate(${right.x} ${right.y})`}>
        <circle r={right.radius} fill={`url(#${ids.tealLight})`} />
        <Surface name="teal" />
        <circle r={right.radius} fill={`url(#${ids.terrainShade})`} />
        <g data-world-actor="right-band" fill="none" strokeLinecap="round">
          <path d="M-104 76C-89 28 11-38 112-51" stroke={teal} strokeWidth="1.3" opacity=".76" />
          <path d="M-96 84C-75 41-19 5 43-18m13-5 8-3m11-3 23-6" stroke={teal} opacity=".49" />
          <path d="M31 114c20-5 38-15 49-27m8-8 4-4" stroke={copper} strokeWidth="1.5" opacity=".72" />
          <circle cx="112" cy="-51" r="2.15" fill={teal} />
        </g>
        <g data-world-actor="center-rules" transform="rotate(0)" fill="none" stroke={paleGold}>
          <path d="M35 49c18-8 32-21 42-36m-35 41c16-7 27-17 36-31" opacity=".38" />
          <path d="M79 7v8m-4-4h8" opacity=".6" />
        </g>
        <g fill="none" strokeLinecap="round">
          <circle r={right.radius} stroke={gold} strokeOpacity=".66" strokeWidth="1.2" />
          <path d="M-80-105A132 132 0 0 1 129-27" stroke="#a9bc9f" strokeWidth="1.65" opacity=".8" />
          <path d="M15-125a126 126 0 0 1 102 78m7 21a126 126 0 0 1 2 15" stroke={teal} opacity=".62" />
        </g>
      </g>
    </g>
  );
}

function Lens({ ids }) {
  return (
    <g clipPath={`url(#${ids.leftClip})`}>
      <g clipPath={`url(#${ids.rightClip})`}>
        <use href={`#${ids.leftWorld}`} opacity=".36" />
        <g mask={`url(#${ids.limbMask})`}>
          <g transform="translate(360 268)">
            <g data-world-actor="lens-fold" transform="rotate(-36)" fill="none" strokeLinecap="round">
              <path d="M-222 36C-120 37-86-52 24-34c70 12 118 38 198 9v26C129 28 82 2 21-8c-99-17-131 66-243 59Z" fill={`url(#${ids.refraction})`} />
              <path d="M-222 35C-123 35-88-52 24-34c72 12 124 39 198 9" stroke={teal} strokeWidth="1.1" opacity=".75" />
              <path d="M-222 46C-112 47-80-40 22-22c64 11 116 35 200 7" stroke={paleGold} strokeWidth="1.5" opacity=".89" />
              <path d="M-222 51C-108 52-78-37 21-16c66 14 119 31 201 6" stroke={gold} opacity=".69" />
              <path d="M-222 60C-104 60-74-27 19-7c73 15 121 32 203 6" stroke={paleGold} opacity=".38" />
              <path d="M-222 29C-127 27-92-59 24-42c78 11 129 36 198 8" stroke={teal} opacity=".46" />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

function Register() {
  return (
    <g transform="translate(360 268)">
      <g data-world-actor="register" transform="rotate(-29)" fill="none" strokeLinecap="round">
        <path d="M-238 5A241 79 0 0 1-102-69m217-1A241 79 0 0 1 236-10M221 34a241 79 0 0 1-113 35m-211 0a241 79 0 0 1-130-47" stroke={gold} opacity=".48" />
        <path d="M-231 10a235 86 0 0 1 38-56m391 1a235 86 0 0 1 27 28" stroke={paleGold} opacity=".47" />
        <path d="m-238-2 3.5 5-3.5 5-3.5-5Zm474-13 3.5 5-3.5 5-3.5-5Z" fill={paleGold} opacity=".84" />
        <circle cx="108" cy="69" r="1.6" fill={teal} />
      </g>
    </g>
  );
}

export default function WorldsArtV2({ artRef }) {
  const id = useId();
  const ids = {
    leftWorld: `${id}-ochre-world`,
    leftClip: `${id}-left-clip`,
    rightClip: `${id}-right-clip`,
    ochreLight: `${id}-ochre-light`,
    tealLight: `${id}-teal-light`,
    terrainShade: `${id}-terrain-shade`,
    refraction: `${id}-refraction`,
    limbMask: `${id}-limb-mask`,
    limbFade: `${id}-limb-fade`,
  };

  return (
    <svg ref={artRef} viewBox="0 0 720 548" width="720" height="548" focusable="false" aria-hidden="true">
      <defs>
        <clipPath id={ids.leftClip}>
          <circle data-world-actor="left-field" cx={left.x} cy={left.y} r={left.radius - .6} />
        </clipPath>
        <clipPath id={ids.rightClip}>
          <circle data-world-actor="right-field" cx={right.x} cy={right.y} r={right.radius - .6} />
        </clipPath>
        <radialGradient id={ids.ochreLight} cx="33%" cy="28%" r="79%" gradientTransform="translate(0 .03) scale(1 .9)">
          <stop offset="0" stopColor="#594b35" />
          <stop offset=".55" stopColor="#44392b" />
          <stop offset="1" stopColor="#282321" />
        </radialGradient>
        <radialGradient id={ids.tealLight} cx="32%" cy="27%" r="77%">
          <stop offset="0" stopColor="#4a5b4a" />
          <stop offset=".61" stopColor="#34443a" />
          <stop offset="1" stopColor="#242922" />
        </radialGradient>
        <radialGradient id={ids.terrainShade} cx="31%" cy="26%" r="78%">
          <stop offset=".35" stopColor="#201b18" stopOpacity="0" />
          <stop offset=".7" stopColor="#201b18" stopOpacity=".07" />
          <stop offset="1" stopColor="#201b18" stopOpacity=".32" />
        </radialGradient>
        <linearGradient id={ids.refraction} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b9f82" stopOpacity=".14" />
          <stop offset=".52" stopColor="#d5ad70" stopOpacity=".34" />
          <stop offset="1" stopColor="#b6805e" stopOpacity=".1" />
        </linearGradient>
        <radialGradient id={ids.limbFade}>
          <stop offset=".8" stopColor="white" />
          <stop offset=".91" stopColor="white" stopOpacity=".72" />
          <stop offset="1" stopColor="white" stopOpacity=".11" />
        </radialGradient>
        <mask id={ids.limbMask} x="0" y="0" width="720" height="548" maskUnits="userSpaceOnUse">
          <circle data-world-actor="left-field" cx={left.x} cy={left.y} r={left.radius} fill={`url(#${ids.limbFade})`} />
        </mask>
      </defs>
      <Plate />
      <OchreWorld ids={ids} />
      <TealWorld ids={ids} />
      <Lens ids={ids} />
      <Register />
    </svg>
  );
}
