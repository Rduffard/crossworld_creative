import { useId } from "react";

const ink = "#171b19";
const brass = "#bb9e6b";
const bone = "#e3d2ac";
const copper = "#ad7258";
const teal = "#71a39a";

function Spark({ x, y, size = 1, fill = brass }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-15v8M0 7v8m-15-15h8M7 0h8m-15-3 3 3-3 3-3-3Z"
      fill="none" stroke={fill} strokeWidth="1.6" strokeLinecap="round" />
  );
}

function StudioMap({ left, right, dots, etching }) {
  return (
    <>
      <rect x="29" y="29" width="662" height="490" fill={`url(#${dots})`} />
      <g fill="none" stroke={brass} strokeWidth="1">
        <path d="M31 109V37h79m500 0h79v72m0 330v72h-79m-500 0H31v-72" opacity=".27" />
        <path d="M42 109h27m-14-13v27m599 309h23m-12-12v24M45 468h48m-40 10h22M626 83h34m-28-9h20" opacity=".42" />
        <path d="M31 389h658M31 137h658" opacity=".14" />
      </g>
      <circle cx="267" cy="233" r="181" fill="#252c28" />
      <circle cx="459" cy="315" r="155" fill="#332b25" />
      <circle cx="459" cy="315" r="155" clipPath={`url(#${left})`} fill="#34362b" />
      <circle cx="459" cy="315" r="155" clipPath={`url(#${left})`} fill={`url(#${etching})`} />
      <g clipPath={`url(#${left})`}>
        <path d="M100 257h192m-196 7h139m-125 7h88m-60 110h127m-116 7h95m-76 7h54"
          fill="none" stroke={teal} strokeWidth="1" opacity=".25" />
        <path d="M126 208h102v-79H126Zm51 145h93v47h-93Z" fill={`url(#${dots})`} />
      </g>
      <g clipPath={`url(#${right})`}>
        <path d="M468 386c53-31 116-38 152-34l-10 94-62 32-67-12Z" fill={`url(#${etching})`} />
        <path d="M520 214h53m-41 7h54m-44 7h51m-38 7h47" fill="none" stroke={copper} strokeWidth="1" opacity=".34" />
      </g>
      <g stroke={brass} fill="none">
        <circle cx="267" cy="233" r="181" strokeWidth="2" />
        <circle cx="459" cy="315" r="155" strokeWidth="2" />
        <circle cx="267" cy="233" r="173" strokeWidth=".85" opacity=".45" />
        <circle cx="459" cy="315" r="147" strokeWidth=".85" opacity=".45" />
        <path d="M267 44v17m0 345v17M77 233h19m341 0h19M459 151v18m0 292v18M295 315h19m292 0h17" opacity=".7" />
      </g>
      <path d="M112 359c38 0 49-45 105-51 57-6 84 29 121 26 36-3 67-53 106-52 39 2 79 26 114 13l37-24M280 198c50-43 83-36 124-12 27 17 59 12 86-4"
        stroke={brass} strokeWidth="1.45" strokeDasharray="2 6" strokeLinecap="round" fill="none" opacity=".52" />
      <circle cx="338" cy="334" r="3" fill={brass} opacity=".76" />
      <circle cx="441" cy="282" r="3" fill={brass} opacity=".76" />
      <Spark x={105} y={362} size={.6} fill={teal} />
      <Spark x={366} y={82} size={.68} />
      <Spark x={625} y={192} size={.68} />
      <Spark x={607} y={426} size={.54} fill={copper} />
    </>
  );
}

function Terminal() {
  return (
    <g data-world-actor="terminal" transform="translate(202 185) rotate(-10)" stroke={brass} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-22 27v9h-12l-7 9h78l-7-9H15v-9Z" fill="#63473a" />
      <path d="M-53-22 29-34l21 10v48L30 32l-83-5Z" fill="#3e3630" />
      <path d="M33-18v39m5-40v36m5-38v34" stroke={copper} strokeWidth="1" />
      <rect x="-53" y="-25" width="85" height="54" rx="4" fill="#9d7157" />
      <rect x="-47" y="-19" width="69" height="37" rx="4" fill="#203936" stroke={ink} strokeWidth="2.6" />
      <path d="M-43-12h60m-60 7h60m-60 7h60m-60 7h60" stroke={teal} strokeOpacity=".21" strokeWidth="1" />
      <path d="m-34-8 8 7-8 7m15 0h13" fill="none" stroke="#acd1bd" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-25 41H18M-15 23H5m3 0h5" stroke={bone} strokeWidth="1" strokeLinecap="round" />
      <circle cx="22" cy="23" r="2" fill={bone} stroke="none" />
    </g>
  );
}

function GameDie() {
  return (
    <g data-world-actor="die" transform="translate(208 341) rotate(-17)" stroke={brass} strokeWidth="1.5" strokeLinejoin="round">
      <ellipse cx="7" cy="29" rx="35" ry="7" fill={ink} opacity=".65" stroke="none" />
      <path d="m-29-14 12-13h45l11 10v31L25 27h-45l-9-8Z" fill="#335450" />
      <path d="M-27-13h45l7 6v34h-45l-9-8v-26Z" fill="#63978f" />
      <path d="m18-13 10-14m-43 6h29m13 7 8-6m-7 19 7-7m-7 18 7-7m-7 17 7-7" fill="none" stroke={bone} strokeWidth=".9" opacity=".62" />
      <g fill="#213431" stroke="none">
        <circle cx="-17" cy="-3" r="3.5" />
        <circle cx="-17" cy="17" r="3.5" />
        <circle cx="-2" cy="7" r="3.5" />
        <circle cx="13" cy="-3" r="3.5" />
        <circle cx="13" cy="17" r="3.5" />
      </g>
    </g>
  );
}

function Manuscript() {
  return (
    <g data-world-actor="manuscript" transform="translate(479 215) rotate(12)" stroke={ink} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M-32-34h49l15 17v55h-64Z" fill="#74523f" stroke={brass} transform="translate(5 4)" />
      <path d="M-33-38h51l15 17v56h-66Z" fill={bone} />
      <path d="M18-38v17h15" fill="#b49768" />
      <path d="M-22-22H7m-29 10H22M-22-5H20m-42 7h42m-42 7h34m-34 7H9" fill="none" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M-25 27h44" stroke="#a16850" strokeWidth="1.2" />
    </g>
  );
}

function Turntable() {
  return (
    <g transform="translate(527 337) rotate(9)" stroke={brass} strokeWidth="1.55" strokeLinejoin="round">
      <rect x="-57" y="-43" width="115" height="88" rx="5" fill="#4d352a" transform="translate(3 4)" />
      <rect x="-57" y="-43" width="115" height="88" rx="5" fill="#875b48" />
      <rect x="-52" y="-38" width="105" height="78" rx="3" fill="#352d28" stroke="#aa7c59" />
      <g data-world-actor="record" transform="translate(-10 0)">
        <circle r="34" fill="#1b2524" />
        <g fill="none" stroke={teal} strokeWidth=".8" opacity=".72">
          <circle r="29" /><circle r="23" /><circle r="17" />
        </g>
        <path d="M-22-18A28 28 0 0 1 6-27M24 12A27 27 0 0 1-6 27M-15-13A20 20 0 0 1 4-19" stroke={bone} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <circle r="12" fill={copper} stroke={ink} />
        <path d="M-6 3 7-3" stroke={bone} strokeWidth="1.2" />
        <circle r="2" fill={ink} stroke="none" />
      </g>
      <g data-world-actor="needle" transform="translate(43 -25) rotate(-15)">
        <circle r="6" fill="#95764f" stroke={bone} />
        <path d="M0 5v23l-12 7" fill="none" stroke={bone} strokeWidth="2.5" strokeLinecap="round" />
        <path d="m-18 35 9-5 3 5-9 5Z" fill={copper} />
      </g>
      <path d="M33 35h11" stroke={teal} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function Conversation() {
  return (
    <>
      <g data-world-actor="reply" transform="translate(403 407) rotate(8)" stroke={brass} strokeWidth="1.65">
        <path d="M-29-20h48l8 8V8l-7 7H4l-11 10V15h-22l-5-5v-25Z" fill="#467068" strokeLinejoin="round" />
        <path d="M-18-3h27m-27 7h17" stroke={bone} fill="none" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <g data-world-actor="speech" transform="translate(368 385) rotate(-9)" stroke={brass} strokeWidth="1.65">
        <path d="M-26-22h50l8 8V8l-8 8H4L-8 26V16h-18l-7-7v-24Z" fill="#ab775c" strokeLinejoin="round" />
        <path d="M-20-4h38m-38 8h29" stroke="#211e1b" fill="none" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    </>
  );
}

function Travelers() {
  return (
    <>
      <g data-world-actor="chip" transform="translate(277 254) rotate(-12)">
        <path d="M-22-7h6m-6 7h6m-6 7h6m32-14h6m-6 7h6m-6 7h6M-7-18v6m7-6v6m7-6v6M-7 12v6m7-6v6m7-6v6"
          fill="none" stroke={brass} strokeWidth="1.65" strokeLinecap="round" />
        <rect x="-16" y="-13" width="32" height="26" rx="3" fill="#284641" stroke={teal} strokeWidth="1.75" />
        <path d="M-6-5H6V5H-6Z" stroke={bone} fill="#6e9281" strokeWidth="1.15" />
      </g>
      <g data-world-actor="plane" transform="translate(393 242) rotate(-15)">
        <path d="m-44-6 84-13-34 47-10-17-17 9 5-18Z" fill={bone} stroke={ink} strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M40-19-16 2l12 9Z" fill={copper} stroke={ink} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M13-11-25-5M2-7l-16 4" fill="none" stroke="#655441" strokeWidth="1" />
      </g>
      <g data-world-actor="note" transform="translate(551 263) rotate(9)" stroke={bone} strokeWidth="1.65" strokeLinejoin="round">
        <path d="M-8 13v-30l23-5v30" fill="none" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="-14" cy="14" rx="8" ry="4.7" fill={teal} transform="rotate(-12 -14 14)" />
        <ellipse cx="9" cy="9" rx="8" ry="4.7" fill={teal} transform="rotate(-12 9 9)" />
      </g>
      <g data-world-actor="spark" transform="translate(336 290)" opacity="0">
        <Spark x={0} y={0} fill={bone} size={.9} />
        <Spark x={27} y={-8} size={.68} />
        <Spark x={-21} y={18} fill={teal} size={.6} />
      </g>
    </>
  );
}

export default function WorldsArt({ artRef }) {
  const id = useId();
  const left = `${id}-left`;
  const right = `${id}-right`;
  const dots = `${id}-dots`;
  const etching = `${id}-etching`;
  return (
    <svg ref={artRef} viewBox="0 0 720 548" width="720" height="548" focusable="false" aria-hidden="true">
      <defs>
        <clipPath id={left}><circle cx="267" cy="233" r="178" /></clipPath>
        <clipPath id={right}><circle cx="459" cy="315" r="152" /></clipPath>
        <pattern id={dots} width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".7" fill={brass} opacity=".20" />
        </pattern>
        <pattern id={etching} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
          <path d="M0 0v6" stroke={brass} strokeWidth="1" opacity=".16" />
        </pattern>
      </defs>
      <StudioMap left={left} right={right} dots={dots} etching={etching} />
      <Terminal />
      <GameDie />
      <Manuscript />
      <Turntable />
      <Conversation />
      <Travelers />
    </svg>
  );
}
