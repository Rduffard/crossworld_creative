import { useId, useState } from "react";
import Markdown from "react-markdown";
import { items, objectId } from "./client.js";

export function Prose({ children }) {
  const text = (children || "").replace(/@\{[a-f0-9]{24}\}/gi, "@member");
  return <div className="community-prose"><Markdown skipHtml disallowedElements={["img"]}>{text}</Markdown></div>;
}

export function Status({ resource, children }) {
  if (resource.error) return (
    <div className="community-status-note" role="alert">
      <p>{resource.error.message}</p><button type="button" onClick={resource.refresh}>Try again</button>
    </div>
  );
  if (resource.loading && !resource.data) return <p className="community-status-note" role="status">Loading…</p>;
  return children;
}

export function MentionPicker({ client, spaceId, choose }) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState(null);
  const [status, setStatus] = useState("");
  return (
    <details className="community-mention">
      <summary>Mention a member</summary>
      <div className="community-tools">
        <label>Find a member<input value={query} autoComplete="off" maxLength={120} onChange={(event) => setQuery(event.target.value)} /></label>
        <button type="button" onClick={async () => {
          setStatus("Searching…");
          try {
            setMatches(items(await client.people(spaceId, query.trim())));
            setStatus("");
          } catch (error) { setStatus(error.message); }
        }}>Find</button>
      </div>
      {status && <span role="status">{status}</span>}
      {matches && (matches.length ? <ul className="community-people">
        {matches.map((person) => <li key={objectId(person)}><button type="button" onClick={() => {
          choose(person);
          setStatus("Mention added for " + person.name);
          setMatches(null);
        }}>{person.name}</button></li>)}
      </ul> : <p>No matching members.</p>)}
    </details>
  );
}

export function Composer({ title, body, showTitle = false, label = "Message", action, submit, cancel, max = 5000, mentions, children }) {
  const id = useId();
  const [subject, setSubject] = useState(title ?? "");
  const [text, setText] = useState(body ?? "");
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function send(event) {
    event.preventDefault();
    if (pending || !text.trim()) return;
    setPending(true);
    setError("");
    try {
      await submit({ title: subject.trim(), body: text });
      setText("");
      setSubject("");
      setPreview(false);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="community-composer" onSubmit={send}>
      {showTitle && <label>Discussion title<input value={subject} onChange={(event) => setSubject(event.target.value)} required minLength={2} maxLength={140} /></label>}
      {children}
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={text} onChange={(event) => setText(event.target.value)} required maxLength={max} rows={5} />
      {mentions && <MentionPicker {...mentions} choose={(person) => setText((current) => current + " @{" + objectId(person) + "} ")} />}
      {preview && <Prose>{text}</Prose>}
      {error && <p role="alert">{error}</p>}
      <div className="community-tools">
        <button className="community-primary" disabled={pending || !text.trim()}>{pending ? "Saving…" : action}</button>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>Markdown preview</button>
        {cancel && <button type="button" onClick={cancel}>Cancel</button>}
      </div>
    </form>
  );
}

export function Act({ action, children, update, ...props }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <span className="community-action">
      <button {...props} type="button" disabled={busy || props.disabled} onClick={async () => {
        setBusy(true);
        setStatus("");
        try {
          await action();
          update?.();
        } catch (error) {
          setStatus(error.message);
        } finally {
          setBusy(false);
        }
      }}>{busy ? "Saving…" : children}</button>
      {status && <small role="alert">{status}</small>}
    </span>
  );
}

export function Pager({ page, total, go }) {
  if (!total || total <= 1) return null;
  return (
    <nav className="community-tools" aria-label="Result pages">
      <button type="button" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
      <span>Page {page} of {total}</span>
      <button type="button" disabled={page >= total} onClick={() => go(page + 1)}>Next</button>
    </nav>
  );
}
