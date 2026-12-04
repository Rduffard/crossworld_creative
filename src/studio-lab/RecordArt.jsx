import "./RecordArt.css";

export default function RecordArt({ paused }) {
  return (
    <div className="lab-record" data-paused={paused || undefined} aria-hidden="true">
      <div className="lab-record__sleeve">
        <span>Crossworld</span>
        <span>Creative</span>
      </div>
      <div className="lab-record__disc">
        <div className="lab-record__reflection" />
        <div className="lab-record__print">
          <span>Crossworld</span>
          <span>Studio press</span>
        </div>
        <div className="lab-record__spindle" />
      </div>
      <div className="lab-record__arm">
        <div className="lab-record__arm-base" />
        <div className="lab-record__arm-shaft" />
        <div className="lab-record__arm-head" />
      </div>
    </div>
  );
}
