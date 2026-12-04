import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Act, Composer, MentionPicker, Prose } from "./Elements.jsx";
import { items, mentionIds, objectId, stamp } from "./client.js";

function mergeMessages(current, incoming) {
  const all = new Map([...current, ...incoming].map((message) => [objectId(message), message]));
  return Array.from(all.values()).sort((left, right) =>
    String(left.createdAt).localeCompare(String(right.createdAt)) || objectId(left).localeCompare(objectId(right)));
}

export default function Chat({ client, spaceId, channel, identity, moderator, links, onRead }) {
  const channelId = objectId(channel);
  const userId = objectId(identity);
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [notice, setNotice] = useState("Connecting…");
  const [delivery, setDelivery] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [presence, setPresence] = useState(null);
  const [typing, setTyping] = useState([]);
  const [unseen, setUnseen] = useState(false);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [edit, setEdit] = useState(null);
  const [report, setReport] = useState(null);
  const [search, setSearch] = useState(null);
  const timeline = useRef(null);
  const live = useRef(null);
  const newestSeen = useRef(null);
  const jumpTarget = useRef(null);
  const stick = useRef(true);
  const keepScroll = useRef(null);
  const lastRead = useRef(null);
  const lastTyped = useRef(0);
  const stopTyping = useRef(null);
  const scope = { spaceId, channelId };
  const blocked = Boolean(error) && !ready;
  const { hash } = useLocation();
  const linkedMessage = hash.match(/^#message-([a-f0-9]{24})$/i)?.[1];

  useEffect(() => {
    const jobs = new AbortController();
    const socket = client.connect();
    const typingTimers = new Map();
    live.current = socket;
    const isCurrent = () => !jobs.signal.aborted;
    const scope = { spaceId, channelId };

    async function sync(catchUp = false) {
      try {
        const lastSeen = newestSeen.current;
        const result = await client.messages(spaceId, channelId, { limit: 40 }, jobs.signal);
        if (!isCurrent()) return;
        let between = [];
        let after = lastSeen;
        if (catchUp && after) {
          for (let batch = 0; batch < 5 && after; batch += 1) {
            const next = await client.messages(spaceId, channelId, { after, limit: 40 }, jobs.signal);
            between = between.concat(items(next));
            after = next.nextCursor;
          }
        }
        if (!isCurrent()) return;
        const recent = items(result);
        const incoming = mergeMessages(between, recent);
        if (incoming.length) newestSeen.current = objectId(incoming.at(-1));
        if (!stick.current && lastSeen && newestSeen.current !== lastSeen) setUnseen(true);
        setMessages((current) => mergeMessages(current, incoming));
        setCursor((current) => current ?? result.nextCursor);
        setReady(true);
        setError("");
      } catch (failure) {
        if (!isCurrent()) return;
        if (failure.status === 401 || failure.status === 403 || failure.status === 404) {
          setMessages([]);
          setSearch(null);
          setReady(false);
        }
        setError(failure.message);
      }
    }

    const updatePresence = (event) => {
      if (String(event.channelId) !== channelId || !isCurrent()) return;
      client.presence(spaceId, channelId, jobs.signal).then((data) => {
        if (isCurrent()) setPresence(data?.onlineCount ?? data?.count ?? items(data, "userIds").length);
      }).catch(() => {});
    };
    const connected = () => {
      socket.timeout(5000).emit("community:joinChannel", scope, (failure, response) => {
        if (!isCurrent()) return;
        if (failure || !response?.ok) {
          setNotice("Live connection unavailable");
          sync();
          return;
        }
        setNotice("Live");
        sync(true);
        updatePresence(scope);
      });
    };
    const offline = () => {
      if (isCurrent()) {
        setNotice("Reconnecting…");
        setPresence(null);
        setTyping([]);
      }
    };
    const received = async (event) => {
      if (String(event.channelId) !== channelId || !isCurrent()) return;
      try {
        const row = await client.message(spaceId, channelId, event.messageId, jobs.signal);
        if (!isCurrent()) return;
        if (event.action === "created") {
          if (!stick.current) setUnseen(true);
          const id = objectId(row.message ?? row);
          if (id && (!newestSeen.current || id > newestSeen.current)) newestSeen.current = id;
        }
        setMessages((current) => mergeMessages(current, [row.message ?? row]));
      } catch (failure) {
        if (isCurrent() && failure.status === 404 && event.action === "deleted") {
          setMessages((current) => current.filter((message) => objectId(message) !== event.messageId));
        } else if (isCurrent()) sync();
      }
    };
    const typingChanged = (event) => {
      if (String(event.channelId) !== channelId || String(event.userId) === userId) return;
      clearTimeout(typingTimers.get(event.userId));
      typingTimers.delete(event.userId);
      setTyping((current) => event.typing
        ? [...current.filter((value) => value !== event.userId), event.userId]
        : current.filter((value) => value !== event.userId));
      if (event.typing) typingTimers.set(event.userId, setTimeout(() => {
        setTyping((current) => current.filter((value) => value !== event.userId));
        typingTimers.delete(event.userId);
      }, 6000));
    };
    socket.on("connect", connected);
    socket.on("disconnect", offline);
    socket.on("connect_error", offline);
    socket.on("community:messageChanged", received);
    socket.on("community:typingChanged", typingChanged);
    socket.on("community:presenceChanged", updatePresence);
    socket.on("community:accessChanged", (event) => {
      if (!event?.channelId || String(event.channelId) === channelId) sync();
    });
    socket.on("community:sessionExpired", async () => {
      // The HTTP identity adapter can renew the shared session before the socket reconnects.
      await sync();
      if (isCurrent()) socket.connect();
    });
    if (socket.connected) connected();
    else socket.connect();
    sync();
    return () => {
      jobs.abort();
      clearTimeout(stopTyping.current);
      for (const timer of typingTimers.values()) clearTimeout(timer);
      socket.disconnect();
      live.current = null;
    };
  }, [client, spaceId, channelId, userId]);

  const newest = objectId(messages.at(-1));
  useEffect(() => {
    if (!linkedMessage) return undefined;
    const controller = new AbortController();
    client.message(spaceId, channelId, linkedMessage, controller.signal).then((row) => {
      if (controller.signal.aborted) return;
      jumpTarget.current = linkedMessage;
      stick.current = false;
      setSearch(null);
      setMessages((current) => mergeMessages(current, [row.message ?? row]));
    }).catch((failure) => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [client, spaceId, channelId, linkedMessage]);

  useLayoutEffect(() => {
    const pane = timeline.current;
    if (!pane) return;
    if (jumpTarget.current) {
      const entry = document.getElementById("message-" + jumpTarget.current);
      if (entry && pane.contains(entry)) {
        pane.scrollTop += entry.getBoundingClientRect().top - pane.getBoundingClientRect().top - 12;
        entry.focus({ preventScroll: true });
        jumpTarget.current = null;
      }
    } else if (keepScroll.current) {
      pane.scrollTop = keepScroll.current.top + pane.scrollHeight - keepScroll.current.height;
      keepScroll.current = null;
    } else if (stick.current) {
      pane.scrollTop = pane.scrollHeight;
    }
  }, [messages, pending]);

  useEffect(() => {
    if (!newest || unseen || !stick.current || !ready || lastRead.current === newest) return;
    const timer = setTimeout(() => {
      if (!stick.current) return;
      lastRead.current = newest;
      client.readChannel(spaceId, channelId, newest).then(onRead).catch(() => { lastRead.current = null; });
    }, 600);
    return () => clearTimeout(timer);
  }, [client, spaceId, channelId, newest, ready, unseen, onRead]);

  function jumpToLatest() {
    timeline.current.scrollTop = timeline.current.scrollHeight;
    stick.current = true;
    setUnseen(false);
  }

  async function more() {
    const pane = timeline.current;
    const result = await client.messages(spaceId, channelId, { before: cursor, limit: 40 });
    stick.current = false;
    keepScroll.current = { top: pane.scrollTop, height: pane.scrollHeight };
    setMessages((current) => mergeMessages(current, items(result)));
    setCursor(result.nextCursor);
  }

  async function transmit(outbox) {
    setPending((current) => [...current.filter((item) => item.clientId !== outbox.clientId), { ...outbox, status: "Sending…" }]);
    setDelivery("");
    try {
      const message = await client.sendMessage(spaceId, channelId, { ...outbox, mentions: mentionIds(outbox.body) });
      setMessages((current) => mergeMessages(current, [message.message ?? message]));
      setPending((current) => current.filter((item) => item.clientId !== outbox.clientId));
      setDelivery("Message delivered.");
    } catch (failure) {
      setPending((current) => current.map((item) => item.clientId === outbox.clientId
        ? { ...item, status: "Message not sent", error: failure.message } : item));
    }
  }

  function onDraft(value) {
    setDraft(value);
    const socket = live.current;
    clearTimeout(stopTyping.current);
    if (!socket?.connected || !value.trim()) return;
    if (Date.now() - lastTyped.current > 2000) {
      socket.emit("community:typing", { ...scope, typing: true });
      lastTyped.current = Date.now();
    }
    stopTyping.current = setTimeout(() => socket.emit("community:typing", { ...scope, typing: false }), 2200);
  }

  return (
    <section className="community-chat" aria-label={channel.name + " chat"}>
      <header className="community-section-bar">
        <h2>{channel.name}</h2><p role="status">{notice}{presence != null ? " · " + presence + " online" : ""}</p>
      </header>
      {error && <p role="alert" className="community-status-note">{error}</p>}
      {delivery && <p className="cw-lab-sr" role="status">{delivery}</p>}
      {!blocked && <>
        <form className="community-filters" role="search" onSubmit={async (event) => {
          event.preventDefault();
          try {
            const query = new FormData(event.currentTarget).get("query").trim();
            setSearch(query ? items(await client.messages(spaceId, channelId, { q: query, limit: 30 })) : null);
          } catch (failure) { setError(failure.message); }
        }}>
          <label>Search this channel<input type="search" name="query" maxLength={80} /></label>
          <button>Search</button>{search && <button type="button" onClick={() => setSearch(null)}>Back to live chat</button>}
        </form>
        <div className="community-chat-timeline" ref={timeline} tabIndex={0} onScroll={(event) => {
          const pane = event.currentTarget;
          stick.current = pane.scrollHeight - (pane.scrollTop + pane.clientHeight) < 32;
          if (stick.current) setUnseen(false);
        }} aria-label={search ? "Channel search results" : "Message history"}>
          {!search && cursor && <Act action={more}>Load earlier messages</Act>}
          {(search ?? messages).map((message) => {
            const id = objectId(message);
            const authorId = objectId(message.author);
            const mine = userId === authorId;
            const reaction = items(message.reactions).find((item) => item.reaction === "like");
            return (
              <article className="community-entry community-chat-message" key={id} id={"message-" + id} tabIndex={-1}>
                <div className="community-entry-byline">
                  {authorId ? <Link to={links.profile(authorId)}>{message.author?.name ?? "Member"}</Link> : <span>Member</span>}
                  <time dateTime={message.createdAt}>{stamp(message.createdAt)}</time>
                  {message.replyTo && <a href={"#message-" + objectId(message.replyTo)}>In reply to a message</a>}
                </div>
                {edit === id ? <Composer label="Edit message" action="Save" body={message.body} max={2000} cancel={() => setEdit(null)} submit={async ({ body }) => {
                  const updated = await client.editMessage(spaceId, channelId, id, { body, revision: message.revision, updatedAt: message.updatedAt });
                  setMessages((current) => mergeMessages(current, [updated.message ?? updated]));
                  setEdit(null);
                }} /> : <Prose>{message.deletedAt ? "Message removed." : message.body}</Prose>}
                {!message.deletedAt && <div className="community-tools">
                  <button type="button" onClick={() => setReplyTo(message)}>Reply</button>
                  <Act aria-pressed={Boolean(reaction?.mine)} action={async () => {
                    const row = await client.reactMessage(spaceId, channelId, id, "like", Boolean(reaction?.mine));
                    setMessages((current) => mergeMessages(current, [row.message ?? row]));
                  }}>
                    Appreciate{reaction?.count ? " · " + reaction.count : ""}
                  </Act>
                  {mine && <button type="button" onClick={() => setEdit(id)}>Edit</button>}
                  {(mine || moderator) && <details><summary>Remove</summary><Act action={async () => {
                    await client.deleteMessage(spaceId, channelId, id);
                    setMessages((current) => current.map((row) => objectId(row) === id ? { ...row, deletedAt: new Date().toISOString() } : row));
                  }}>Confirm removal</Act></details>}
                  {!mine && <button type="button" onClick={() => setReport(report === id ? null : id)}>Report</button>}
                </div>}
                {report === id && <Composer label="Reason for your report" action="Report message" max={500} cancel={() => setReport(null)} submit={async ({ body }) => {
                  await client.reportMessage(spaceId, channelId, id, body);
                  setReport(null);
                }} />}
              </article>
            );
          })}
          {(!search && ready && !messages.length && !pending.length) && <div className="community-empty"><h3>Pull up a chair.</h3><p>This channel is ready for its first message.</p></div>}
          {search && !search.length && <p className="community-status-note">No matching messages.</p>}
          {!search && pending.map(({ clientId, body, replyTo, status, error: failure }) => (
            <article className="community-entry" key={clientId}>
              <Prose>{body}</Prose><p role="status">{status}</p>
              {failure && <div className="community-tools">
                <span>{failure}</span>
                <button type="button" onClick={() => transmit({ clientId, body, replyTo })}>Retry</button>
                <button type="button" onClick={() => setPending((current) => current.filter((item) => item.clientId !== clientId))}>Dismiss</button>
              </div>}
            </article>
          ))}
        </div>
        {!search && <>
          {unseen && <button type="button" onClick={jumpToLatest}>New messages · Jump to latest</button>}
          {typing.length > 0 && <p role="status">{typing.length === 1 ? "Someone is typing" : "Several people are typing"}…</p>}
          <form className="community-composer" onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            transmit({ body: draft, clientId: crypto.randomUUID(), replyTo: objectId(replyTo) });
            setDraft("");
            setReplyTo(null);
            jumpToLatest();
          }}>
            {replyTo && <p>Replying to {replyTo.author?.name ?? "a message"} <button type="button" onClick={() => setReplyTo(null)}>Cancel reply</button></p>}
            <label>Message<textarea value={draft} maxLength={2000} rows={2} onChange={(event) => onDraft(event.target.value)} /></label>
            <MentionPicker client={client} spaceId={spaceId} choose={(person) => onDraft(draft + " @{" + objectId(person) + "} ")} />
            <button className="community-primary" disabled={!draft.trim() || !ready}>Send message</button>
          </form>
        </>}
      </>}
    </section>
  );
}
