import { Link } from "react-router-dom";

export default function StudioDiscipline({ label, links }) {
  return (
    <section className="cw-lab-wrap cw-studio-discipline" aria-labelledby="cw-studio-discipline-title">
      <h1 id="cw-studio-discipline-title" tabIndex={-1}>{label}</h1>
      <ul>
        {links.map(([name, to, availability]) => (
          <li key={name}>
            {!to ? <span>{name} · {availability}</span> : to.startsWith("/") ?
              <Link className="cw-lab-text-link" to={to}>{name}</Link> :
              <a className="cw-lab-text-link" href={to}>{name}</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}
