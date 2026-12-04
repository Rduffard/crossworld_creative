import { useId } from "react";

const gold = "#bc9d66";
const copper = "#ac715a";
const teal = "#709b92";
const left = { x: 279, y: 220, radius: 157 };
const right = { x: 436, y: 312, radius: 132 };

function arc(radius, start, end) {
  const point = (angle) => {
    const rad = (angle - 90) * Math.PI / 180;
    return `${(Math.cos(rad) * radius).toFixed(3)} ${(Math.sin(rad) * radius).toFixed(3)}`;
  };
  return `M${point(start)}A${radius} ${radius} 0 ${end - start > 180 ? 1 : 0} 1 ${point(end)}`;
}

function PlateMarks() {
  return (
    <g fill="none" stroke={gold}>
      <path d="M47 103V46h59m508 0h59v57m0 342v57h-59m-508 0H47v-57"
        opacity=".28" />
      <path d="M47 274h626M360 46v456" strokeDasharray="2 7" opacity=".21" />
      <path d="M47 153h8m-8 40h8m-8 40h8m-8 41h13m-13 40h8m-8 40h8m-8 40h8m610-241h8m-8 40h8m-8 40h8m-13 41h13m-8 40h8m-8 40h8m-8 40h8M360 43v7m0 448v7" opacity=".37" />
      <path d="M88 123h19m-9.5-9.5v19M604 427h19m-9.5-9.5v19" opacity=".54" />
      <path d="M546 89h78m-46 7h46m-26 7h26M96 455h74m-74 7h49m-49 7h26" opacity=".27" />
    </g>
  );
}

function LeftField({ shade }) {
  return (
    <g data-world-actor="left-field">
      <g transform={`translate(${left.x} ${left.y})`}>
        <circle r={left.radius} fill="#2a2923" stroke={gold} strokeWidth="1.45" />
        <circle r="149" fill="none" stroke={gold} strokeOpacity=".48" />
        <circle r="109" fill="none" stroke={gold} strokeOpacity=".35" />
        <circle r="65" fill="#201e1a" fillOpacity=".6" stroke={gold} strokeOpacity=".38" />
        <path d="M-157 0H157M0-157V157" stroke={gold} strokeWidth=".8" strokeOpacity=".21" />
        <g data-world-actor="left-band" fill="none">
          <path d={arc(130, 193, 316)} stroke={`url(#${shade})`} strokeWidth="36" />
          <path d={arc(146, 192, 315)} stroke="#d9b780" strokeWidth="1.2" strokeOpacity=".76" />
          <path d={arc(116, 193, 316)} stroke="#dfb87b" strokeWidth="1" strokeOpacity=".51" />
          <path d={arc(142, 335, 459)} stroke={gold} strokeWidth="1" opacity=".58" />
          <path d={arc(100, 312, 397)} stroke={teal} strokeWidth="2" />
          <path d={arc(86, 110, 205)} stroke={gold} strokeWidth="2" strokeOpacity=".63" />
          <path d={arc(92, 135, 166)} stroke={gold} strokeWidth="6" strokeOpacity=".48" />
          <path d={arc(96, 337, 388)} stroke={gold} strokeWidth="1" opacity=".65" />
        </g>
        <g data-world-actor="etching" fill="none" stroke={gold} strokeWidth="1.05">
          {[17, 23, 29, 35, 41, 47, 53].map(radius => (
            <path key={radius} d={arc(radius, 221, 465)} strokeOpacity={.29 + radius / 360} />
          ))}
          <path d="M-7 0H7M0-7V7" strokeOpacity=".58" />
        </g>
      </g>
    </g>
  );
}

function RightField() {
  return (
    <g data-world-actor="right-field">
      <g transform={`translate(${right.x} ${right.y})`}>
        <circle r={right.radius} fill="#272b26" stroke={gold} strokeWidth="1.45" />
        <circle r="123" fill="none" stroke={gold} strokeOpacity=".54" />
        <circle r="71" fill="none" stroke={teal} strokeOpacity=".45" />
        <path d="M-132 0H132M0-132V132" stroke={gold} strokeOpacity=".26" strokeWidth=".8" />
        <g data-world-actor="right-band" fill="none">
          <path d={arc(105, 44, 159)} stroke="#476b61" strokeWidth="26" />
          <path d={arc(117, 44, 159)} stroke={teal} strokeWidth="1.4" />
          <path d={arc(95, 50, 159)} stroke={teal} strokeWidth="1" strokeOpacity=".82" />
          <path d={arc(111, 178, 230)} stroke={copper} strokeWidth="15" />
          <path d={arc(118, 178, 230)} stroke="#dc9b75" strokeWidth="1.25" />
          <path d={arc(83, 127, 199)} stroke={gold} strokeOpacity=".66" />
          <path d={arc(102, 233, 357)} stroke={gold} strokeOpacity=".76" />
          <path d={arc(94, 247, 352)} stroke={gold} strokeOpacity=".33" />
        </g>
        <g data-world-actor="center-rules" fill="none" stroke={teal} strokeWidth="1">
          <path d={arc(54, 18, 179)} opacity=".59" />
          <path d={arc(45, 18, 179)} opacity=".53" />
          <path d={arc(36, 18, 179)} opacity=".46" />
          <path d={arc(27, 18, 179)} opacity=".39" />
          <path d="M0-61V61" stroke={gold} opacity=".43" />
        </g>
      </g>
    </g>
  );
}

function Lens({ leftMask, rightMask, hatch }) {
  return (
    <g clipPath={`url(#${leftMask})`}>
      <g clipPath={`url(#${rightMask})`}>
        <rect x="210" y="110" width="310" height="320" fill="#454034" />
        <rect x="210" y="110" width="310" height="320" fill={`url(#${hatch})`} />
        <g transform="translate(360 268)">
          <g data-world-actor="lens-fold" transform="rotate(-36)">
            <path d="M-215-10H215v22h-430Z" fill="#c3a06a" />
            <path d="M-215 13H215v9h-430Z" fill="#93674f" />
            <path d="M-215-24H215M-215-17H215M-215 30H215M-215 38H215" fill="none" stroke="#dcc294" strokeOpacity=".71" />
          </g>
        </g>
      </g>
    </g>
  );
}

export default function WorldsArt({ artRef }) {
  const id = useId();
  const leftMask = `${id}-left`;
  const rightMask = `${id}-right`;
  const goldShade = `${id}-gold`;
  const hatch = `${id}-hatch`;
  const dot = `${id}-dot`;
  return (
    <svg ref={artRef} viewBox="0 0 720 548" width="720" height="548" focusable="false" aria-hidden="true">
      <defs>
        <clipPath id={leftMask}>
          <circle data-world-actor="left-field" cx={left.x} cy={left.y} r={left.radius - 1} />
        </clipPath>
        <clipPath id={rightMask}>
          <circle data-world-actor="right-field" cx={right.x} cy={right.y} r={right.radius - 1} />
        </clipPath>
        <linearGradient id={goldShade} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#876d48" />
          <stop offset=".58" stopColor="#b28d57" />
          <stop offset="1" stopColor="#c4a474" />
        </linearGradient>
        <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0v5" stroke={gold} strokeWidth="1.3" strokeOpacity=".49" />
        </pattern>
        <pattern id={dot} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".75" fill={gold} opacity=".23" />
        </pattern>
      </defs>
      <rect x="72" y="69" width="576" height="409" fill={`url(#${dot})`} />
      <PlateMarks />
      <LeftField shade={goldShade} />
      <RightField />
      <Lens leftMask={leftMask} rightMask={rightMask} hatch={hatch} />
      <g fill="none" stroke={gold} strokeWidth="1.35">
        <circle data-world-actor="left-field" cx={left.x} cy={left.y} r={left.radius} opacity=".92" />
        <circle data-world-actor="right-field" cx={right.x} cy={right.y} r={right.radius} opacity=".92" />
      </g>
      <g transform="translate(360 268)">
        <g data-world-actor="register" transform="rotate(-29)" fill="none">
          <path d="M-239 0H239" stroke={gold} strokeWidth=".85" opacity=".41" />
          <path d="M-215 0h49m330 0h49" stroke="#dcc294" opacity=".65" />
          <path d="m-235 0-4-4-4 4 4 4Zm478 0-4-4-4 4 4 4Z" fill={gold} fillOpacity=".84" />
        </g>
      </g>
    </svg>
  );
}
