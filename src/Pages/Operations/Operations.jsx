import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { requestJson } from "../../utils/api";
import "./Operations.css";

const api = (path, options) => requestJson("/operations" + path, {
  auth: true, cache: "no-store", ...options,
});
const active = job => ["queued", "waiting", "running", "cancelling"].includes(job?.status);
const sessionId = job => job.sessionId || job._id;
const title = job => job.title || job.prompt?.slice(0, 65) || "Conversation";
const direct = job => job.workerRole === "direct" && !job.studioTools && !job.executiveReview &&
  !job.objectiveId && !job.missionId && !job.blueprintTyped && !job.scheduledAt && !job.outputMedia;
const tabs = ["Overview", "Codex", "First Mate", "Activity", "Settings"];
const empty = [];
const defaultModel = "gpt-6.2-sol";

function useFeed(path, interval = 2500) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!path) return;
    let timer;
    const controller = new AbortController();
    async function read() {
      try {
        const value = await api(path, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setData({ path, value });
          setError("");
        }
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message);
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(read, interval);
      }
    }
    read();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [path, interval]);
  return [data?.path === path ? data.value : null, error];
}

function Reply({ text }) {
  return text.split(/^\x60\x60\x60[^\n]*\n|^\x60\x60\x60[ \t]*(?:\n|$)/gm).map((part, index) =>
    index % 2 ? <pre key={index}><code>{part.trimEnd()}</code></pre> : <div key={index}>{part}</div>);
}

function Transcript({ id, live, speaker, children }) {
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let events = [];
    async function read() {
      try {
        const page = await api("/jobs/" + id + "?conversation=true&offset=" + events.length, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        events = events.concat(page.events);
        setJob({ ...page, events });
        setError("");
        if (events.length < page.eventCount) timer = setTimeout(read, 50);
        else if (live || active(page)) timer = setTimeout(read, 1100);
      } catch (failure) {
        if (controller.signal.aborted) return;
        setError(failure.message);
        if (![401, 403, 404].includes(failure.status)) timer = setTimeout(read, 2500);
      }
    }
    read();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [id, live]);
  const response = job?.events.filter(event => event.view === "response");
  const preview = job?.events.findLast(event => event.label === "Response preview");
  const activity = job?.events.filter(event => event.view !== "response" &&
    event.label !== "Response preview" && (event.label !== "Agent message" || !response.length));
  return <article className="ops-turn">
    {error && <p role="alert">{error}</p>}
    {job && <>
      <header><strong>{job.assigneeName ? "Assignment" : "Owner"}</strong><span>{job.status}</span></header>
      <div className="ops-content">{job.prompt}</div>
      {(response.length > 0 || preview) && <div className="ops-content ops-reply">
        <strong>{speaker || job.assigneeName || (job.studioTools ? "First Mate" : "Codex")}</strong>
        <Reply text={response.length ? response.map(event => event.text).join("") : preview.text} />
      </div>}
      {job.steeringHistory?.map(entry => <p key={entry.id} className="ops-content"><strong>Steering</strong> {entry.text}</p>)}
      {activity.length > 0 && <details>
        <summary>Execution activity ({activity.length})</summary>
        {activity.map((event, index) => <div className="ops-event" key={index}>
          <strong>{event.label}</strong><div className="ops-content">{event.text}</div>
        </div>)}
      </details>}
      {job.error && <p role="alert">{job.error}</p>}
      {job.queueReason && <p>{job.queueReason}</p>}
      {children?.(job)}
    </>}
  </article>;
}

function Configuration({ hosts, profile, setProfile, hostId, setHostId, effort, setEffort, workspace, setWorkspace,
  directory, setDirectoryId, firstMate, models, model, setModel, efforts }) {
  const host = hosts.find(entry => entry._id === hostId) || hosts.find(entry => entry.online);
  const profiles = (directory?.profiles || host?.profiles || [])
    .filter(value => ["read-only", "development", "workshop", "full-access", "scoped"].includes(value));
  return <fieldset className="ops-config">
    <legend>Execution settings</legend>
    <label>Relay<select value={host?._id || ""} onChange={event => {
      setHostId(event.target.value); setDirectoryId(""); setProfile("read-only"); setModel(defaultModel);
    }}>
      {!host && <option value="">Select relay</option>}
      {hosts.map(entry => <option key={entry._id} value={entry._id}>{entry.label} ({entry.online ? "online" : "offline"})</option>)}
    </select></label>
    {!firstMate && <>
      {host?.directDirectories?.length ? <label>Working directory<select value={directory?.id || ""} onChange={event => {
        setDirectoryId(event.target.value); setProfile("read-only");
      }}>
        {host.directDirectories.map(entry => <option key={entry.id} value={entry.id}>{entry.directory}</option>)}
      </select></label> : <label>Workspace<select value={workspace} onChange={event => {
        setWorkspace(event.target.value); setProfile("read-only");
      }}><option value="development">Development</option><option value="workshop">Workshop</option></select></label>}
      <label>Permission<select value={profile} onChange={event => setProfile(event.target.value)}>
        {profiles.filter(value => !["development", "workshop"].includes(value) || value === (directory?.workspace || workspace))
          .map(value => <option key={value}>{value}</option>)}
      </select></label>
    </>}
    {!firstMate && models.length > 1 && <label>Model<select value={model?.id || defaultModel} onChange={event => {
      const selected = models.find(option => option.id === event.target.value);
      setModel(selected.id); setEffort(selected.defaultEffort);
    }}>
      {models.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
    </select></label>}
    <label>Reasoning<select value={efforts.includes(effort) ? effort : model?.defaultEffort || efforts[0] || ""}
      onChange={event => setEffort(event.target.value)}>
      {efforts.map(value => <option key={value}>{value}</option>)}
    </select></label>
    {(firstMate || models.length <= 1) && <span>{model?.name || "GPT-6.2 Sol"}</span>}
  </fieldset>;
}

function ObjectiveProposal({ job, action, busy }) {
  const [proposal, error] = useFeed("/jobs/" + job._id + "/objective-proposal", 5000);
  if (error) return <p role="alert">{error}</p>;
  if (!proposal) return null;
  return <section>
    <h3>{proposal.input.title}</h3>
    <p>{proposal.input.instruction}</p>
    <ul>{proposal.input.criteria.map(criterion => <li key={criterion}>{criterion}</li>)}</ul>
    <p>{proposal.state}</p>
    {["pending", "authorized"].includes(proposal.state) &&
      (proposal.state === "pending" ? ["approve", "reject"] : ["approve"]).map(decision =>
        <button key={decision} disabled={busy} onClick={() => action(() => api("/jobs/" + job._id + "/objective-proposal", {
          method: "POST", body: { decision, digest: proposal.digest },
        }))}>{decision === "approve" ? "Create objective" : "Reject proposal"}</button>)}
  </section>;
}

function Conversation({ firstMate, hosts, selected, select }) {
  const promptField = useRef(null);
  const historyFilter = firstMate ? "firstMate=true" : "directCodex=true";
  const [history, historyError] = useFeed("/jobs?" + historyFilter + "&archived=false&compact=true");
  const [turns, turnError] = useFeed(selected ? "/jobs?session=" + selected + "&compact=true" : null);
  const [older, setOlder] = useState([]);
  const [more, setMore] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [workspace, setWorkspace] = useState("development");
  const [profile, setProfile] = useState("read-only");
  const [effort, setEffort] = useState("medium");
  const [hostId, setHostId] = useState("");
  const [directoryId, setDirectoryId] = useState("");
  const [modelId, setModel] = useState(defaultModel);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const allowed = job => firstMate ? job.studioTools && job.studioActor?.role === "first-mate" && !job.executiveReview && !job.blueprintTyped && !job.missionId : direct(job);
  const last = turns?.find(allowed);
  const submitting = sent?.session === selected && !turns?.some(turn => turn._id === sent.id);
  const host = hosts.find(entry => entry._id === (last?.hostId || hostId)) ||
    (!last && hosts.find(entry => entry.online));
  const directory = host?.directDirectories?.find(entry => entry.id === directoryId) || host?.directDirectories?.[0];
  const models = !firstMate && host?.directModels?.length ? host.directModels : empty;
  const model = models.find(option => option.id === modelId) || models[0];
  const efforts = model?.efforts || host?.efforts || empty;
  const sessions = new Map();
  for (const job of [...history || empty, ...older].filter(allowed)) {
    if (!sessions.has(sessionId(job))) sessions.set(sessionId(job), job);
  }
  async function action(callback) {
    setBusy(true);
    setError("");
    try { await callback(); }
    catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  function send(event) {
    event.preventDefault();
    if (busy || submitting || !prompt.trim() || !host?.online || active(last) || (selected && !last)) return;
    action(async () => {
      const id = crypto.randomUUID();
      await api("/jobs", { method: "POST", body: {
        id, hostId: host._id, model: last?.model || model?.id || defaultModel,
        effort: last?.effort || (efforts.includes(effort) ? effort : model?.defaultEffort || efforts[0]),
        workspace: last?.workspace || (firstMate ? "development" : directory?.workspace || workspace),
        profile: last?.profile || (firstMate ? "read-only" : profile), prompt,
        studioTools: firstMate, directCodex: !firstMate, ...(last ? { parentId: last._id } : {}),
        ...(!firstMate && (last ? last.directoryId : directory?.id)
          ? { directoryId: last ? last.directoryId : directory.id } : {}),
      }});
      setSent({ id, session: selected || id });
      setPrompt("");
      select(selected || id);
    });
  }
  return <div className="ops-conversation">
    <aside aria-label="Conversations">
      <button onClick={() => { setPrompt(""); setError(""); select(null); }}>New conversation</button>
      <ul>{[...sessions].map(([id, job]) => <li key={id}>
        <button aria-current={selected === id ? "page" : undefined}
          onClick={() => { setPrompt(""); setError(""); select(id); }}>{title(job)}</button>
      </li>)}</ul>
      {history?.length === 50 && more && <button disabled={busy} onClick={() => action(async () => {
        const cursor = older.at(-1)?._id || history.at(-1)._id;
        const page = await api("/jobs?archived=false&compact=true&before=" + cursor + "&" + historyFilter);
        setOlder([...older, ...page]);
        setMore(page.length === 50);
      })}>Older conversations</button>}
    </aside>
    <section aria-label={firstMate ? "First Mate conversation" : "Codex conversation"}>
      {(error || turnError || historyError) && <p role="alert">{error || turnError || historyError}</p>}
      {selected && !turns && <p role="status">Loading conversation…</p>}
      {turns && !last && <p role="status">This conversation is unavailable. Select a conversation or start a new one.</p>}
      {last && <button type="button" onClick={() => promptField.current?.focus()}>Go to prompt</button>}
      <div className="ops-transcript">
      {[...turns || empty].reverse().filter(allowed).map(turn => <Transcript key={turn._id} id={turn._id}
        speaker={firstMate ? "First Mate" : "Codex"} live={active(turn)}>
        {job => <>
          {active(job) && job.status !== "cancelling" && <button disabled={busy}
            onClick={() => action(() => api("/jobs/" + job._id + "/cancel", { method: "POST" }))}>
            {job.status === "running" ? "Interrupt" : "Cancel"}
          </button>}
          {job.status === "running" && job.activeTurn?.turnId && <form className="ops-steer" onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            const input = new FormData(form).get("steer");
            action(async () => {
              await api("/jobs/" + job._id + "/steer", { method: "POST", body: {
                id: crypto.randomUUID(), turnId: job.activeTurn.turnId, input,
              }});
              form.reset();
            });
          }}>
            <label>Steer active turn<input name="steer" required /></label>
            <button disabled={busy}>Send instruction</button>
          </form>}
          {job.approval?.state === "pending" && <div>
            <p>{job.approval.summary || job.approval.title || "Execution approval requested"}</p>
            {["approve", "deny"].filter(choice => choice === "deny" || job.approval.canApprove).map(choice =>
              <button key={choice} disabled={busy} onClick={() => action(() => api("/jobs/" + job._id + "/approval", {
                method: "POST", body: { id: job.approval.id, choice },
              }))}>{choice === "approve" ? "Approve" : "Deny"}</button>)}
          </div>}
          {firstMate && job.studioTools && <ObjectiveProposal job={job} action={action} busy={busy} />}
          {job.delegatedReview && <p>Independent QA {job.delegatedReview.status}
            {job.delegatedReview.assigneeName && " · " + job.delegatedReview.assigneeName}</p>}
        </>}
      </Transcript>)}
      </div>
      <form className="ops-compose" onSubmit={send}>
        {!selected && <Configuration {...{
          hosts, profile, setProfile, hostId, setHostId, effort, setEffort, workspace, setWorkspace, directory, setDirectoryId,
          firstMate, models, model, setModel, efforts,
        }} />}
        <label>{last ? "Continue conversation" : firstMate ? "Message First Mate" : "Prompt"}<textarea id="ops-prompt"
          ref={promptField} required rows={4} maxLength={host?.promptLimit || 12000} value={prompt}
          onChange={event => setPrompt(event.target.value)} /></label>
        <button disabled={busy || submitting || !prompt.trim() || !host?.online || !efforts.length || active(last) || Boolean(selected && !last)}>Send</button>
        {!host?.online && <span> Connect an authorized relay to send a prompt.</span>}
      </form>
    </section>
  </div>;
}

function RelaySummary({ hosts }) {
  return hosts.length ? <ul className="ops-list">{hosts.map(host => <li key={host._id}>
    <strong>{host.label}</strong><span>{host.online ? "Online" : "Offline"}</span>
    <span>{host.activeSlots} / {host.relaySlots} execution slots in use</span>
    <span>{host.usage?.primary ? host.usage.primary.usedPercent + "% subscription usage" : "Subscription observation unavailable"}</span>
  </li>)}</ul> : <p>No registered relay found.</p>;
}

function Settings({ hosts }) {
  const [workforce, error] = useFeed("/workforce", 15000);
  return <section>
    <RelaySummary hosts={hosts} />
    <h3>Relay capabilities</h3>
    <ul className="ops-list">{hosts.map(host => <li key={host._id}>
      <strong>{host.label}</strong>
      <span>Permissions {host.profiles?.join(", ") || "unavailable"}</span>
      <span>Reasoning {host.efforts?.join(", ") || "unavailable"}</span>
      {host.lastSeen && <span>Last seen {new Date(host.lastSeen).toLocaleString()}</span>}
      {host.resources && <>
        {Number.isFinite(host.resources.cpu) && <span>CPU {Math.round(host.resources.cpu)}%</span>}
        {host.resources.memory && <span>Memory free {(host.resources.memory.free / 1024 ** 3).toFixed(1)} GiB</span>}
      </>}
      {host.directDirectories?.length > 0 && <details>
        <summary>Authorized directories</summary>
        <ul>{host.directDirectories.map(entry => <li key={entry.id}>{entry.directory} · {entry.profiles.join(", ")}</li>)}</ul>
      </details>}
    </li>)}</ul>
    <h3>Workforce</h3>
    {error && <p role="alert">{error}</p>}
    {workforce && <ul className="ops-list">{workforce.employees.map(employee => <li key={employee._id}>
      <strong>{employee.name}</strong><span>{employee.role}</span><span>{employee.status}</span>
    </li>)}</ul>}
  </section>;
}

function DeliveryCriterion({ delivery, criterion }) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  async function review(event) {
    event.preventDefault();
    const decision = event.nativeEvent.submitter?.value;
    const evidence = new FormData(event.currentTarget).get("evidence").trim();
    if (!decision || !evidence || busy) return;
    setBusy(true);
    try {
      await api("/objectives/" + delivery._id + "/criteria/" + criterion.id + "/review", {
        method: "POST", body: { decision, evidence, revision: delivery.revision, qaJobId: delivery.autonomousDelivery.qaJobId },
      });
      setResult("Criterion " + decision + ".");
    } catch (failure) {
      setResult(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return <form onSubmit={review}>
    <fieldset disabled={busy}>
      <legend>{criterion.text}</legend>
      <label>Decision evidence <textarea name="evidence" required maxLength={1200} rows={2} /></label>
      <button value="accepted">Accept criterion</button>
      <button value="rejected">Reject criterion</button>
    </fieldset>
    {result && <p role="status">{result}</p>}
  </form>;
}

function Activity({ jobId }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [opened, setOpened] = useState("");
  const [jobs, error] = useFeed("/jobs?compact=true" + (query ? "&search=" + encodeURIComponent(query) : ""));
  return <section>
    {jobId && <Transcript key={jobId} id={jobId} />}
    <form className="ops-steer" onSubmit={event => { event.preventDefault(); setQuery(search.trim()); }}>
      <label>Search executions<input value={search} maxLength={120} onChange={event => setSearch(event.target.value)} /></label>
      <button>Search</button>
      <label>Status<select value={status} onChange={event => setStatus(event.target.value)}>
        <option value="">All</option>
        {["running", "queued", "completed", "failed", "interrupted", "cancelled"].map(value => <option key={value}>{value}</option>)}
      </select></label>
    </form>
    {error && <p role="alert">{error}</p>}
    <ul className="ops-list">{jobs?.filter(job => !status || job.status === status).map(job => <li key={job._id}>
      <button onClick={() => setOpened(opened === job._id ? "" : job._id)} aria-expanded={opened === job._id}>{title(job)}</button>
      <span>{job.status}</span><span>{job.assigneeName || job.conversationActor?.name || (direct(job) ? "Codex" : "Operations")}</span>
      <time dateTime={job.createdAt}>{new Date(job.createdAt).toLocaleString()}</time>
      {opened === job._id && <Transcript key={job._id} id={job._id} live={active(job)} />}
    </li>)}</ul>
  </section>;
}

function Overview({ hosts }) {
  const [jobs, jobsError] = useFeed("/jobs?compact=true");
  const [service, serviceError] = useFeed("/executive-service");
  const [deliveries, deliveryError] = useFeed("/approvals/autonomous-deliveries");
  const [error, setError] = useState("");
  const [savingMode, setSavingMode] = useState("");
  const [confirmedMode, setConfirmedMode] = useState("");
  async function changeMode(mode) {
    setSavingMode(mode);
    setError("");
    setConfirmedMode("");
    try {
      const result = await api("/executive-service", { method: "PATCH", body: { mode } });
      setConfirmedMode(result.mode);
    }
    catch (failure) { setError(failure.message); }
    finally { setSavingMode(""); }
  }
  const recent = jobs?.filter(job => active(job) || ["completed", "interrupted", "failed"].includes(job.status)).slice(0, 8);
  return <section>
    <RelaySummary hosts={hosts} />
    {(error || serviceError || jobsError || deliveryError) && <p role="alert">{error || serviceError || jobsError || deliveryError}</p>}
    {service && <div className="ops-controls" aria-label="Managed execution controls">
      <span>Managed work {service.mode || service.state}</span>
      {["run", "pause", "stop"].map(mode => <button key={mode} className={mode === "stop" ? "ops-stop" : undefined}
        disabled={Boolean(savingMode) || service.mode === mode}
        onClick={() => changeMode(mode)}>{mode[0].toUpperCase() + mode.slice(1)}</button>)}
    </div>}
    {(savingMode || confirmedMode) && <p role="status">{savingMode ? "Applying " + savingMode + "…" : "Confirmed " + confirmedMode + "."}</p>}
    <h2>Owner attention</h2>
    {service?.ownerDecisionRequired && <p>{service.reason || "A managed execution requires an owner decision."}
      {service.decision?.kind === "execution" && <> <Link to={"?view=activity&job=" + service.decision.id}>View execution</Link></>}
    </p>}
    {deliveries?.length > 0 && deliveries.map(delivery => <details key={delivery._id}>
      <summary>{delivery.title} awaits acceptance</summary>
      {delivery.qaEvidence ? <>
        <p className="ops-content">{delivery.qaEvidence}</p>
        {delivery.criteria?.filter(criterion => criterion.review?.decision !== "accepted" ||
          criterion.review.qaJobId !== delivery.autonomousDelivery.qaJobId).map(criterion =>
          <DeliveryCriterion key={criterion.id} delivery={delivery} criterion={criterion} />)}
      </> : <p>Independent QA evidence is unavailable.</p>}
    </details>)}
    {deliveries && !deliveries.length && service && !service.ownerDecisionRequired && <p>No decisions reported.</p>}
    <h2>Recent executions</h2>
    <ul className="ops-list">{recent?.map(job => <li key={job._id}><strong>{title(job)}</strong><span>{job.status}</span>
      {job.error && <span>{job.error}</span>}</li>)}</ul>
  </section>;
}

export default function Operations() {
  const [params, setParams] = useSearchParams();
  const [hosts, error] = useFeed("/hosts");
  const jobId = params.get("job");
  const requestedView = params.get("view") || (jobId ? "activity" : null);
  const view = tabs.find(tab => tab.toLowerCase().replace(" ", "-") === requestedView) || "Codex";
  const select = id => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (id) next.set("session", id); else next.delete("session");
    return next;
  });
  const relays = (hosts || empty).filter(host => !host.revokedAt && !host.missionOnly && !host.isolatedReviewSnapshot);
  return <main className="ops">
    <header className="ops-header"><h1>Crossworld Operations</h1>
      <nav aria-label="Operations">{tabs.map(tab => <button key={tab} aria-current={view === tab ? "page" : undefined}
        onClick={() => setParams({ view: tab.toLowerCase().replace(" ", "-") })}>{tab}</button>)}</nav>
    </header>
    {error && <p role="alert">Relay status unavailable. {error}</p>}
    <h2>{view}</h2>
    {view === "Overview" && <Overview hosts={relays} />}
    {["Codex", "First Mate"].includes(view) && <Conversation key={view} firstMate={view === "First Mate"}
      hosts={relays} selected={params.get("session")} select={select} />}
    {view === "Activity" && <Activity jobId={jobId} />}
    {view === "Settings" && <Settings hosts={relays} />}
  </main>;
}
