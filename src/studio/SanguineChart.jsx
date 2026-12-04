import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./SanguineChart.css";

const harbor = "translate(230 140)";
const passage = "M0 0C0-41 43-61 96-50S198-61 240-57 292-38 286-8 247 22 215 26 171 43 134 31 51 45 17 25 2 9 0 0Z";

const islands = [
  {
    coast: "M250 129 263 124 266 115 280 113 286 104 297 107 305 100 316 104 325 104 331 115 345 116 353 124 378 123 384 131 375 140 361 143 354 151 340 149 329 160 319 156 309 163 290 158 283 164 274 157 265 159 257 150 245 146 244 137Z",
    relief: "m272 143 15-16 8 7 15-17 13 12 9-4 18 11m-65 12 12-6 15 7 10-8 11 3m-21-10 6 1 7-5",
  },
  {
    coast: "M372 46 384 43 389 33 400 38 413 34 426 41 424 52 436 55 438 64 426 70 417 65 406 73 393 72 388 65 375 64 368 56Z",
    relief: "m381 55 15-11 13 13 9-8 9 9m-30 4 9-5 10 5",
  },
  {
    coast: "M440 194 451 193 455 181 467 180 475 174 493 179 498 187 514 188 515 201 502 209 489 208 482 219 469 218 464 231 451 228 449 216 433 212 428 202Z",
    relief: "m443 202 13-3 12-12 13 10 17-3m-45 18 13-10 9 5 10-5",
  },
  {
    coast: "M185 63 196 58 202 62 211 54 223 57 231 66 228 79 218 85 210 81 199 88 191 80 180 78 179 69Z",
    relief: "m191 73 11-6 10 8 9-7",
  },
  {
    coast: "M193 187 198 177 209 178 212 189 225 190 227 201 215 208 207 205 198 210 187 203 187 194Z",
    relief: "m197 197 7-9 9 12",
  },
];

function CompassRose() {
  return (
    <g transform="translate(94 83)" className="cw-lab-chart-compass">
      <circle r="29" fill="none" strokeDasharray="2 3" />
      <circle r="23" fill="none" opacity=".6" />
      <path d="M-25-25 25 25m0-50-50 50" fill="none" opacity=".65" />
      <path d="m0-35 6 28 26 7-26 7-6 28-6-28-26-7 26-7Z" fill="#e8ecad" />
      <path d="M0-35v35l-6-7M32 0H0l6-7M0 35V0l6 7m-38-7H0l-6 7" fill="#66763b" />
      <circle r="3" fill="#dbe588" />
      <text y="-42" textAnchor="middle" stroke="none" fill="currentColor">N</text>
    </g>
  );
}

function Island({ coast, relief }) {
  return (
    <>
      <path d={coast} fill="none" stroke="#677b43" strokeWidth="23" strokeLinejoin="round" opacity=".13" />
      <path d={coast} fill="none" stroke="#617743" strokeWidth="13" strokeLinejoin="round" opacity=".24" />
      <path d={coast} fill="#9dab5c" stroke="#435731" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={relief} fill="none" stroke="#4b6335" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d={relief} fill="none" stroke="#e0e6a0" strokeWidth="1" opacity=".75" transform="translate(-1 -.85)" />
    </>
  );
}

function SailingShip() {
  return (
    <g transform={harbor}>
      <g data-chart-ship="">
        <animateMotion
          dur="19s"
          path={passage}
          repeatCount="indefinite"
          calcMode="linear"
          keyTimes="0; .12; .49; .59; .99; 1"
          keyPoints="0; 0; .48; .48; 1; 1"
        />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4;3;-4" dur="3.2s" repeatCount="indefinite" />
          <path d="M-23 4q6-3 12 0m15 0q8-3 15 0M-16 8q8-2 13 0m5 0q7-2 12 0" fill="none" stroke="#66804d" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M-1-4v-30m0 2 12 1-4 3-8 1" fill="#a85132" stroke="#40472a" strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M-3-27q-6 11-14 18l14 1Zm5 3q5 12 16 15L2-8Z" fill="#f5eed2" stroke="#40472a" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M-17-5 17-7 13-2 8 2H-11Z" fill="#a85132" stroke="#3f4929" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="m-11-3 22-1" fill="none" stroke="#efb67a" strokeWidth="1" />
        </g>
      </g>
    </g>
  );
}

export default function SanguineChart({ paused }) {
  const chart = useRef(null);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const grid = useId();
  const dots = useId();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(chart.current);
    const trackVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", trackVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", trackVisibility);
    };
  }, []);

  useLayoutEffect(() => {
    if (paused || !onScreen || !pageVisible) chart.current.pauseAnimations();
    else chart.current.unpauseAnimations();
  }, [onScreen, pageVisible, paused]);

  return (
    <div className="cw-lab-chart" aria-hidden="true">
      <svg className="cw-lab-chart-art" ref={chart} viewBox="0 0 600 275" focusable="false">
        <defs>
          <pattern id={grid} width="29" height="29" patternUnits="userSpaceOnUse">
            <path d="M0 29V0h29" fill="none" stroke="#668049" strokeWidth=".9" opacity=".42" />
          </pattern>
          <pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r=".7" fill="#677d3e" opacity=".55" />
          </pattern>
        </defs>
        <rect x="22" y="20" width="556" height="232" fill={`url(#${grid})`} opacity=".63" />
        <path d="M35 37q106 9 198-17l266 232H366Zm501-17 42 0v194l-39-65 14-37-30-51Z" fill={`url(#${dots})`} opacity=".52" />
        <path d="M137 34 548 237M55 163 542 66" fill="none" stroke="#687a45" strokeDasharray="2 6" opacity=".53" />
        <path d="M22 43V20h23m510 0h23v23m0 186v23h-23m-510 0H22v-23M122 20v7m89-7v7m89-7v7m89-7v7m89-7v7m-443 50H22m13 57H22m13 57H22m543-114h13m-13 57h13m-13 57h13"
          fill="none" stroke="#667647" strokeWidth="1" opacity=".65" />
        <CompassRose />
        {islands.map(({ coast, relief }) => <Island key={coast} coast={coast} relief={relief} />)}
        <path d="m352 44 7-5 6 4-3 6-7 2Zm96 18 6-3 7 4-5 5-6-2Zm-285 77 8-4 5 4-4 7-7-1Zm-3 14 5-2 4 3-6 4Zm220 60 10-6 8 6-6 7-11-1Zm-20-2 6-4 5 5-4 5-6-2Zm169 23 10-3 4 6-8 5-6-3Z"
          fill="#8b9c57" stroke="#5d713c" strokeWidth="1.2" />
        <path d="M156 104q5-3 10 0m-5 5q6-3 11 0m222 38q6-3 12 0m-6 5q5-3 10 0m125 13q6-3 12 0m-5 6q5-3 10 0M278 207q5-3 10 0m-4 5q5-3 10 0"
          fill="none" stroke="#798a50" strokeWidth="1.3" strokeLinecap="round" />
        <path d={passage} transform={harbor} fill="none" stroke="#875b36" strokeWidth="1.35" strokeDasharray="3 4" opacity=".85" />
        <circle cx="230" cy="140" r="3.25" fill="#dbe588" stroke="#875b36" strokeWidth="1.2" />
        <circle cx="515" cy="105" r="3.25" fill="#dbe588" stroke="#875b36" strokeWidth="1.2" />
        <SailingShip />
      </svg>
    </div>
  );
}
