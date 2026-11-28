import { useEffect, useRef, useState } from "react";
import RemoteLifecycle from "./RemoteLifecycle";

function DeliveryDecision({ delivery, criterion, api, refresh }) {
  const [evidence, setEvidence] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function review(event) {
    event.preventDefault();
    const decision = event.nativeEvent.submitter?.value;
    if (!decision || !evidence.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      await api("/objectives/" + delivery._id + "/criteria/" + criterion.id + "/review", {
        method: "POST",
        body: { decision, evidence: evidence.trim(), revision: delivery.revision,
          qaJobId: delivery.autonomousDelivery.qaJobId },
      });
      refresh(decision);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return <details>
    <summary>Review acceptance criterion</summary>
    {criterion.review?.decision === "accepted" && <p>Previously accepted for an earlier delivery.</p>}
    <form onSubmit={review}>
      <fieldset disabled={pending}>
        <legend>{criterion.text}</legend>
        <label>Decision evidence or reason
          <textarea required maxLength={1200} value={evidence} onChange={event => setEvidence(event.target.value)} />
        </label>
        <div className="operations__modes">
          <button type="submit" value="accepted">Accept criterion</button>
          <button type="submit" value="rejected">Reject criterion</button>
        </div>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </form>
  </details>;
}

export default function ExecutionApprovals({ api, openJob }) {
  const [approvals, setApprovals] = useState(null);
  const [error, setError] = useState("");
  const [candidates, setCandidates] = useState(null);
  const [candidateError, setCandidateError] = useState("");
  const [deliveries, setDeliveries] = useState([]);
  const [deliveryError, setDeliveryError] = useState("");
  const [decisionError, setDecisionError] = useState("");
  const [pending, setPending] = useState(false);
  const [reviewing, setReviewing] = useState(null);
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);
  const decisionPanel = useRef(null);
  const reviewButton = useRef(null);
  const result = useRef(null);
  const failureMessage = useRef(null);

  useEffect(() => {
    let active = true;
    let timer;
    async function refresh() {
      try {
        const [snapshot, blueprint, autonomous] = await Promise.allSettled([
          api("/headquarters"), api("/blueprints/pending-approvals"), api("/approvals/autonomous-deliveries"),
        ]);
        if (!active) return;
        if (snapshot.status === "fulfilled") setApprovals(snapshot.value.approvals);
        setError(snapshot.status === "rejected" ? snapshot.reason.message : "");
        if (blueprint.status === "fulfilled") setCandidates(blueprint.value);
        setCandidateError(blueprint.status === "rejected" ? blueprint.reason.message : "");
        if (autonomous.status === "fulfilled") setDeliveries(autonomous.value);
        setDeliveryError(autonomous.status === "rejected" ? autonomous.reason.message : "");
      } finally {
        if (active) timer = setTimeout(refresh, 10000);
      }
    }
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [api, version]);

  useEffect(() => {
    if (reviewing) decisionPanel.current?.focus();
  }, [reviewing]);

  useEffect(() => {
    if (notice) result.current?.focus();
  }, [notice]);

  useEffect(() => {
    if (decisionError) failureMessage.current?.focus();
  }, [decisionError]);

  async function decide(candidate, decision) {
    setPending(true);
    setDecisionError("");
    try {
      await api("/blueprints/runs/" + candidate.runId + "/steps/" + candidate.stepId + "/approval",
        { method: "POST", body: { jobId: candidate.jobId, decision } });
      setCandidates(items => items.filter(item => item.jobId !== candidate.jobId));
      setReviewing(null);
      setNotice(`${candidate.stepName} ${decision === "approve" ? "approved" : "rejected"}.`);
      setVersion(value => value + 1);
    } catch (failure) { setDecisionError(failure.message); }
    finally { setPending(false); }
  }

  return <section aria-label="Execution approvals">
    <div role="status" ref={result} tabIndex={-1}>{notice && <p>{notice}</p>}</div>
    {deliveryError && <p role="alert">Could not load deliverables awaiting acceptance. {deliveryError}</p>}
    {deliveries.length > 0 && <>
      <h3>Deliverables awaiting owner acceptance</h3>
      <ul className="operations__feed">{deliveries.map(delivery => <li key={delivery._id}>
        <strong>{delivery.title}</strong>
        <button type="button" onClick={() => openJob(delivery.autonomousDelivery.sourceJobId)}>Inspect deliverable evidence</button>
        <button type="button" onClick={() => openJob(delivery.autonomousDelivery.qaJobId)}>Inspect independent QA</button>
        {delivery.qaEvidence ? <details>
          <summary>QA evidence and limitations</summary>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{delivery.qaEvidence}</p>
        </details> : <p>Independent QA evidence is unavailable. Acceptance is on hold.</p>}
        <a href={"/operations?workspace=objectives&source=objective&record=" + encodeURIComponent(delivery._id)}>Open acceptance criteria</a>
        {delivery.qaEvidence && delivery.criteria?.filter(criterion => criterion.review?.decision !== "accepted" ||
          criterion.review.qaJobId !== delivery.autonomousDelivery.qaJobId).map(criterion =>
          <DeliveryDecision key={criterion.id + ":" + delivery.revision} delivery={delivery} criterion={criterion} api={api}
            refresh={decision => {
              setDeliveries(items => items.filter(item => item._id !== delivery._id));
              setNotice(delivery.title + " criterion " + decision + ".");
              setVersion(value => value + 1);
            }} />)}
      </li>)}</ul>
    </>}
    <h3>Execution approvals</h3>
    {error && <p role="alert">{error}</p>}
    {!approvals && !error && <p role="status">Checking execution approvals…</p>}
    {approvals?.length === 0 && <p>No pending execution approvals.</p>}
    {approvals?.length > 0 && <ul className="operations__feed">{approvals.map(entry =>
      <li key={entry.approval.id}>
        <strong>{entry.title || "Execution"}</strong>
        <small>Expires {new Date(entry.approval.expiresAt).toLocaleString()}</small>
        <button type="button" onClick={() => openJob(entry._id)}>Inspect request</button>
      </li>
    )}</ul>}
    <h3>Blueprint approvals</h3>
    {candidateError && <p role="alert">{candidateError}</p>}
    {!candidates && !candidateError && <p role="status">Checking Blueprint approvals…</p>}
    {candidates?.length === 0 && <p>No Blueprint candidates awaiting approval.</p>}
    {candidates?.length > 0 && <ul className="operations__feed">{candidates.map(candidate => <li key={candidate.jobId}>
      <strong>{candidate.stepName}</strong><small>{candidate.name} · revision {candidate.revision}</small>
      {candidate.correctionScope && <p>Correction scope · {candidate.correctionScope}</p>}
      <div className="operations__modes">
        <button type="button" onClick={() => openJob(candidate.jobId)}>Inspect candidate</button>
        <button type="button" disabled={pending} aria-expanded={reviewing === candidate.jobId} onClick={event => {
          reviewButton.current = event.currentTarget;
          setNotice("");
          if (reviewing !== candidate.jobId) setDecisionError("");
          setReviewing(candidate.jobId);
        }}>Review decision</button>
      </div>
      {reviewing === candidate.jobId && <fieldset disabled={pending}>
        <legend ref={decisionPanel} tabIndex={-1}>Decision for {candidate.stepName}</legend>
        <p>{candidate.correctionScope
          ? "Authorizing correction allows work within the scope above."
          : "Approval allows this Blueprint run to continue."}</p>
        {decisionError && <p ref={failureMessage} role="alert" tabIndex={-1}>{decisionError}</p>}
        <div className="operations__modes">
          <button type="button" onClick={() => decide(candidate, "approve")}>
            {candidate.correctionScope ? "Authorize correction" : "Approve candidate"}
          </button>
          <button type="button" onClick={() => decide(candidate, "reject")}>Reject candidate</button>
          <button type="button" onClick={() => {
            setReviewing(null);
            reviewButton.current?.focus();
          }}>Cancel</button>
        </div>
      </fieldset>}
    </li>)}</ul>}
    <RemoteLifecycle request={api} />
  </section>;
}
