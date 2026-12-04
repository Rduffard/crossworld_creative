import { useId } from "react";

const ink = "#292424";

function Spark({ x, y, size = 1, fill = "#fff0c5" }) {
  return <path transform={`translate(${x} ${y}) scale(${size})`} d="M0-16 4-4 16 0 4 4 0 16-4 4-16 0-4-4Z" fill={fill} />;
}

function StudioMap({ left, right, dots }) {
  return (
    <>
      <path d="M22 388H692M22 135H691" stroke="#50341d" strokeWidth="1" opacity=".32" />
      <path d="M42 105h24m-12-12v24m606 303h24m-12-12v24M45 465h48m-37 9h27M604 90h36m-28-9h19"
        fill="none" stroke={ink} strokeWidth="1.5" opacity=".65" />
      <circle cx="267" cy="233" r="181" fill="#b2a8e9" stroke={ink} strokeWidth="3" />
      <circle cx="459" cy="315" r="155" fill="#f38d69" stroke={ink} strokeWidth="3" />
      <circle cx="459" cy="315" r="155" clipPath={`url(#${left})`} fill="#dce78e" stroke={ink} strokeWidth="3" />
      <circle cx="267" cy="233" r="181" fill="none" stroke={ink} strokeWidth="3" />
      <g fill="none" stroke={ink} strokeWidth="1">
        <circle cx="267" cy="233" r="167" opacity=".45" />
        <circle cx="459" cy="315" r="141" opacity=".45" />
        <path d="M267 42v19m0 345v18M76 233h20m341 0h22M459 151v18m0 292v18M295 315h19m291 0h18" />
      </g>
      <g clipPath={`url(#${left})`}>
        <path d="M109 255c48-49 98-36 124-15 29 24 52 29 94 6l44 96H110Z" fill="#a096df" opacity=".65" />
        <path d="M118 251c50-36 83-32 112-10 24 19 37 23 59 18m-135 118c58-20 111-23 159-4" fill="none" stroke="#534786" strokeWidth="1.5" />
        <path d="M111 209h93v-75h-93Zm77 153h95v36h-95Z" fill={`url(#${dots})`} />
      </g>
      <g clipPath={`url(#${right})`}>
        <path d="M468 386c53-31 116-38 152-34l-10 94-62 32-67-12Z" fill={`url(#${dots})`} />
        <path d="M551 221c-18 5-22 17-13 26s24 6 33 20 22 15 39 10M547 232c-10 7 0 10 11 15 11 4 12 10 17 15 6 5 13 7 18 7" fill="none" stroke="#a54433" strokeWidth="1.5" />
      </g>
      <path d="M112 359c38 0 49-45 105-51 57-6 84 29 121 26 36-3 67-53 106-52 39 2 79 26 114 13l37-24"
        stroke="#332e29" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" fill="none" opacity=".68" />
      <path d="M280 198c50-43 83-36 124-12 27 17 59 12 86-4" stroke="#332e29" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" fill="none" opacity=".48" />
      <ellipse cx="345" cy="432" rx="66" ry="6" fill="#794425" opacity=".2" />
      <Spark x={83} y={295} size={.78} fill={ink} />
      <Spark x={375} y={86} size={.8} />
      <Spark x={639} y={198} size={1.25} />
      <Spark x={634} y={342} size={.52} fill={ink} />
      <Spark x={132} y={413} size={.55} />
      <circle cx="411" cy="116" r="3" fill={ink} />
      <circle cx="590" cy="155" r="3" fill={ink} />
      <circle cx="646" cy="383" r="3" fill="#fff0c5" />
    </>
  );
}

function Terminal() {
  return (
    <g data-world-actor="terminal" transform="translate(202 185) rotate(-10)" stroke={ink} strokeWidth="3" strokeLinejoin="round">
      <path d="M-27 28-34 43H33l-8-15" fill="#f17d58" />
      <path d="M-52-25 35-35l19 15v43l-87 10-19-10Z" fill="#6a61bc" />
      <rect x="-52" y="-26" width="88" height="56" rx="9" fill="#3c366b" />
      <rect x="-43" y="-17" width="69" height="35" rx="5" fill="#e1ee97" />
      <path d="m-30-9 9 9-9 9m16 0H2" fill="none" stroke="#26263b" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M10 39h10m-38 0h10" fill="none" strokeWidth="1.5" />
      <circle cx="15" cy="-8" r="2" fill="#f07b55" stroke="none" />
    </g>
  );
}

function GameDie() {
  return (
    <g data-world-actor="die" transform="translate(208 341) rotate(-17)" stroke={ink} strokeWidth="3" strokeLinejoin="round">
      <ellipse cx="4" cy="28" rx="32" ry="8" fill="#5b5195" opacity=".38" stroke="none" />
      <path d="m-28-15 9-13h46l10 13v32l-9 10h-43l-13-10Z" fill="#5249a7" />
      <rect x="-28" y="-15" width="55" height="42" rx="8" fill="#7265d5" />
      <path d="m-13-22 28 0" stroke="#e7ddfe" strokeWidth="2" />
      <g fill="#f8edff" stroke="none">
        <circle cx="-15" cy="-1" r="4" />
        <circle cx="0" cy="6" r="4" />
        <circle cx="15" cy="13" r="4" />
        <circle cx="-15" cy="13" r="4" />
        <circle cx="15" cy="-1" r="4" />
      </g>
    </g>
  );
}

function Manuscript() {
  return (
    <g data-world-actor="manuscript" transform="translate(479 215) rotate(12)" stroke={ink} strokeWidth="2.7" strokeLinejoin="round">
      <path d="M-31-34h49l16 17v56h-65Z" fill="#c85e50" transform="translate(5 4)" />
      <path d="M-31-38h49l16 17v56h-65Z" fill="#fff0c5" />
      <path d="M18-38v17h16" fill="#f4bd68" />
      <path d="M-19-12H20m-39 10H20m-39 10H13m-32 10H6" fill="none" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-24 28h45" stroke="#d27059" strokeWidth="1.5" />
    </g>
  );
}

function Turntable() {
  return (
    <g transform="translate(527 337) rotate(9)" stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
      <rect x="-57" y="-43" width="115" height="88" rx="13" fill="#b44842" transform="translate(2 4)" />
      <rect x="-57" y="-43" width="115" height="88" rx="13" fill="#ffe4a6" />
      <g data-world-actor="record" transform="translate(-10 0)">
        <circle r="34" fill="#292438" />
        <path d="M-22-18A28 28 0 0 1 6-27M24 12A27 27 0 0 1-6 27M-15-13A20 20 0 0 1 4-19" stroke="#9380b0" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle r="12" fill="#f38d69" stroke="#141127" />
        <path d="M-6 2 7-2" stroke="#ffe4a6" strokeWidth="2" />
        <circle r="2" fill={ink} stroke="none" />
      </g>
      <g data-world-actor="needle" transform="translate(43 -25) rotate(-15)">
        <circle r="6" fill="#f38d69" />
        <path d="M0 5v23l-12 7" fill="none" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="-18" y="31" width="10" height="8" rx="2" fill="#f38d69" />
      </g>
      <path d="M36 34h10" stroke="#ae492e" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Conversation() {
  return (
    <>
      <g data-world-actor="reply" transform="translate(403 407) rotate(8)" stroke={ink} strokeWidth="2.6">
        <path d="M-23-23h37a12 12 0 0 1 12 12V2a12 12 0 0 1-12 12H5l-12 10V14h-16A12 12 0 0 1-35 2v-13a12 12 0 0 1 12-12Z" fill="#bbb0ef" strokeLinejoin="round" />
        <path d="M-18-3h24m-24 7H0" fill="none" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g data-world-actor="speech" transform="translate(368 385) rotate(-9)" stroke={ink} strokeWidth="2.6">
        <path d="M-19-23h36a14 14 0 0 1 14 14V2a14 14 0 0 1-14 14H5L-7 26v-10h-12A14 14 0 0 1-33 2V-9a14 14 0 0 1 14-14Z" fill="#fff0c5" strokeLinejoin="round" />
        <circle cx="-13" cy="-3" r="2.8" fill={ink} stroke="none" />
        <circle cx="-1" cy="-3" r="2.8" fill={ink} stroke="none" />
        <circle cx="11" cy="-3" r="2.8" fill={ink} stroke="none" />
      </g>
    </>
  );
}

function Travelers() {
  return (
    <>
      <g data-world-actor="chip" transform="translate(277 254) rotate(-12)">
        <path d="M-20-9v18m40-18v18M-11-17h22m-22 34h22" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <rect x="-16" y="-13" width="32" height="26" rx="3" fill="#d9ea92" stroke={ink} strokeWidth="2.6" />
        <path d="M-5 3v-6m10 6v-6" stroke={ink} strokeWidth="2.7" strokeLinecap="round" />
      </g>
      <g data-world-actor="plane" transform="translate(393 242) rotate(-15)">
        <path d="m-44-6 84-13-34 47-10-17-17 9 5-18Z" fill="#fff0c5" stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M40-19-16 2l12 9Z" fill="#f0ae65" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      <g data-world-actor="note" transform="translate(551 263) rotate(9)" stroke={ink} strokeWidth="2.4" strokeLinejoin="round">
        <path d="M-8 13v-30l23-5v30" fill="none" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="-14" cy="14" rx="9" ry="6" fill="#9b8be6" />
        <ellipse cx="9" cy="9" rx="9" ry="6" fill="#9b8be6" />
      </g>
      <g data-world-actor="spark" transform="translate(336 290)" opacity="0">
        <Spark x={0} y={0} fill={ink} size={.9} />
        <Spark x={29} y={-9} size={.85} />
        <Spark x={-21} y={18} fill="#f58459" size={.7} />
      </g>
    </>
  );
}

export default function WorldsArt({ artRef }) {
  const id = useId();
  const left = `${id}-left`;
  const right = `${id}-right`;
  const dots = `${id}-dots`;
  return (
    <svg ref={artRef} viewBox="0 0 720 548" width="720" height="548" focusable="false" aria-hidden="true">
      <defs>
        <clipPath id={left}><circle cx="267" cy="233" r="178" /></clipPath>
        <clipPath id={right}><circle cx="459" cy="315" r="152" /></clipPath>
        <pattern id={dots} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.05" fill={ink} opacity=".31" />
        </pattern>
      </defs>
      <StudioMap left={left} right={right} dots={dots} />
      <Terminal />
      <GameDie />
      <Manuscript />
      <Turntable />
      <Conversation />
      <Travelers />
    </svg>
  );
}
