import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Act, Pager, Prose, Status } from "./Elements.jsx";
import { items, objectId, stamp } from "./client.js";
import { useResource } from "./useResource.js";

export function Notifications({ client, linksFor, token }) {
  const [cursor, setCursor] = useState("");
  const [history, setHistory] = useState([]);
  const load = useCallback((signal) => client.notifications({ before: cursor, limit: 20 }, signal), [client, cursor]);
  const result = useResource(cursor, load);
  const refresh = result.refresh;
  const labels = {
    reply: "New reply", mention: "You were mentioned", subscription: "Followed discussion",
    moderation: "Moderation update", announcement: "Community announcement",
    thread_created: "New discussion", comment_created: "New reply",
  };

  useEffect(() => {
    if (!token) return undefined;
    const socket = client.connect();
    socket.on("community:notificationChanged", refresh);
    socket.connect();
    return () => socket.disconnect();
  }, [client, token, refresh]);

  return (
    <section aria-label="Notifications">
      <header className="community-section-bar"><h2>Notifications</h2>
        <Act action={() => client.markAll()} update={result.refresh} disabled={!result.data?.unreadCount}>Mark all as read</Act>
      </header>
      <Status resource={result}>
        <p role="status">{result.data?.unreadCount ?? 0} unread</p>
        {items(result.data).length ? <ul className="community-thread-list">
          {items(result.data).map((notification) => {
            const id = objectId(notification);
            const links = notification.spaceSlug && linksFor(notification.spaceSlug);
            const target = links && (notification.threadId
              ? links.thread(objectId(notification.threadId), notification.targetId && String(notification.targetId) !== String(notification.threadId) ? notification.targetId : null)
              : notification.channelId ? links.chat(objectId(notification.channelId), notification.targetId) : links.home);
            const label = labels[notification.type] ?? "Community activity";
            return <li key={id}>
              <div>{target ? <Link to={target}>{label}</Link> : <strong>{label}</strong>}
                <p>{stamp(notification.createdAt)}{notification.readAt ? "" : " · Unread"}</p></div>
              <div className="community-tools">
                {!notification.readAt && <Act action={() => client.notification(id, "read")} update={result.refresh}>Mark read</Act>}
                <Act action={() => client.notification(id, "dismiss")} update={result.refresh}>Dismiss</Act>
              </div>
            </li>;
          })}
        </ul> : <div className="community-empty"><h3>You’re caught up.</h3><p>Replies, mentions and announcements will appear here.</p></div>}
        <nav aria-label="Notification pages" className="community-tools">
          {history.length > 0 && <button onClick={() => {
            setCursor(history.at(-1));
            setHistory(history.slice(0, -1));
          }}>Newer notifications</button>}
          {result.data?.nextCursor && <button onClick={() => {
            setHistory([...history, cursor]);
            setCursor(result.data.nextCursor);
          }}>Older notifications</button>}
        </nav>
      </Status>
      <NotificationPreferences client={client} />
    </section>
  );
}

function NotificationPreferences({ client }) {
  const load = useCallback((signal) => client.preferences(signal), [client]);
  const result = useResource("preferences", load);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const keys = ["replies", "mentions", "subscriptions", "moderation", "announcements"];
  return (
    <details className="community-settings"><summary>Notification preferences</summary>
      <Status resource={result}>
        {result.data && <form key={JSON.stringify(result.data)} className="community-composer" onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setError("");
          setMessage("");
          try {
            await client.savePreferences(Object.fromEntries(keys.map((key) => [key, data.has(key)])));
            setMessage("Preferences saved.");
            result.refresh();
          } catch (failure) { setError(failure.message); }
        }}>
          {keys.map((key) => <label key={key}><input name={key} type="checkbox" defaultChecked={(result.data.preferences ?? result.data)[key] !== false} /> {key}</label>)}
          <button className="community-primary">Save preferences</button>
          {error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}
        </form>}
      </Status>
    </details>
  );
}

export function MemberProfile({ client, spaceId, userId, identity, links, accountUrl, moderator }) {
  const load = useCallback((signal) => client.profile(spaceId, userId, signal), [client, spaceId, userId]);
  const result = useResource(spaceId + ":" + userId, load);
  const profile = result.data?.profile ?? result.data;
  const own = userId === objectId(identity);
  const loadBlocks = useCallback((signal) => client.blocks(spaceId, signal), [client, spaceId]);
  const blocks = useResource(own ? spaceId : null, loadBlocks);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <Status resource={result}>
      {profile && <section className="community-member">
        <header className="community-section-bar">
          <div><h2>{profile.name ?? profile.user?.name ?? "Community member"}</h2>
            <p>{profile.role ?? "Member"}{profile.joinedAt && " · Joined " + stamp(profile.joinedAt)}</p></div>
          {(profile.avatar || profile.user?.avatar) && <img src={profile.avatar || profile.user.avatar} alt="" width="56" height="56" referrerPolicy="no-referrer" />}
        </header>
        <Prose>{profile.bio}</Prose>
        {own && <form className="community-composer" key={userId} onSubmit={async (event) => {
          event.preventDefault();
          const { bio } = Object.fromEntries(new FormData(event.currentTarget));
          setSaved(false);
          setError("");
          try { await client.saveProfile(spaceId, { bio }); result.refresh(); setSaved(true); }
          catch (failure) { setError(failure.message); }
        }}>
          <label>Community biography<textarea name="bio" defaultValue={profile.bio ?? ""} maxLength={400} rows={4} /></label>
          <div className="community-tools"><button className="community-primary">Save biography</button>
            <Link to={accountUrl}>Edit Crossworld name and avatar</Link></div>
          {error && <p role="alert">{error}</p>}{saved && <p role="status">Biography saved.</p>}
        </form>}
        {own && items(blocks.data).length > 0 && <details className="community-settings"><summary>Blocked members</summary>
          <ul className="community-thread-list">{items(blocks.data).map((member) => <li key={objectId(member)}>
            <span>{member.name}</span><Act action={() => client.block(spaceId, objectId(member), false)} update={blocks.refresh}>Unblock</Act>
          </li>)}</ul>
        </details>}
        {!own && identity && <Act action={() => client.block(spaceId, userId, !profile.blocked)} update={result.refresh}>
          {profile.blocked ? "Unblock member" : "Block member"}
        </Act>}
        {!own && moderator && profile.role && profile.role !== "owner" && <details className="community-settings">
          <summary>Temporary restrictions</summary>
          <div className="community-tools">
            <Act action={() => client.membership(spaceId, userId, "mute")}>Mute for 24 hours</Act>
            <Act action={() => client.membership(spaceId, userId, "suspend")}>Suspend for 24 hours</Act>
            <Act action={() => client.membership(spaceId, userId, "clear")}>Clear restriction</Act>
          </div>
        </details>}
        {items(profile.activity).length > 0 && <div><h3>Recent activity</h3><ul className="community-thread-list">
          {items(profile.activity).map((activity) => <li key={objectId(activity)}><Link to={links.thread(objectId(activity))}>{activity.title}</Link></li>)}
        </ul></div>}
        {items(profile.replyActivity).length > 0 && <div><h3>Recent replies</h3><ul className="community-thread-list">
          {items(profile.replyActivity).map((reply) => <li key={objectId(reply)}><Link to={links.thread(objectId(reply.threadId), objectId(reply))}>{reply.title}</Link></li>)}
        </ul></div>}
      </section>}
    </Status>
  );
}

function ConfigurationForm({ record, kind, save }) {
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="community-composer" onSubmit={async (event) => {
      event.preventDefault();
      if (busy) return;
      const target = event.currentTarget;
      const fields = new FormData(target);
      setBusy(true);
      setFeedback("");
      try {
        await save(objectId(record), {
          name: fields.get("name"),
          description: fields.get("description"),
          position: Number(fields.get("position")),
          archived: fields.has("archived"),
          ...(kind === "category" && { announcements: fields.has("announcements") }),
        });
        if (!record) target.reset();
        setFeedback("Saved.");
      } catch (error) {
        setFeedback(error.message);
      } finally { setBusy(false); }
    }}>
      <label>Name<input required name="name" defaultValue={record?.name} minLength={2} maxLength={60} /></label>
      <label>Description<input name="description" defaultValue={record?.description} maxLength={300} /></label>
      <label>Display order<input name="position" type="number" defaultValue={record?.position ?? 0} min={0} max={1000} /></label>
      {record && <label><input name="archived" type="checkbox" defaultChecked={record.archived} /> Archived</label>}
      {kind === "category" && <label><input name="announcements" type="checkbox" defaultChecked={record?.announcements} /> Announcements category</label>}
      <button className="community-primary" disabled={busy}>{record ? "Save changes" : "Create " + kind}</button>
      {feedback && <p role="status">{feedback}</p>}
    </form>
  );
}

export function Administration({ client, space, owner, admin, moderator, links, refreshSpace }) {
  const id = objectId(space);
  const [tab, setTab] = useState("reports");
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState("");
  const load = useCallback((signal) => {
    if (tab === "reports") return client.reports(id, { page }, signal);
    if (tab === "audit") return client.audit(id, { page }, signal);
    if (tab === "members") return client.members(id, { page }, signal);
    return tab === "category" ? client.categories(id, signal) : client.channels(id, signal, true);
  }, [client, id, page, tab]);
  const result = useResource(tab === "settings" ? null : tab + ":" + page, load);
  const records = items(result.data, ({ category: "categories", reports: "reports", audit: "entries", members: "members" })[tab]);
  const canManage = owner || admin;
  if (!moderator) return <p role="alert">Moderation access is required.</p>;

  return (
    <section aria-label="Community administration">
      <h2>Moderation desk</h2>
      <nav className="community-categories" aria-label="Moderation tools">
        {Object.entries({ reports: "Reports", audit: "History", ...(canManage && {
          members: "Members", category: "Categories", channel: "Channels", settings: "Community settings",
        }) }).map(([key, label]) => <button key={key} aria-pressed={key === tab} onClick={() => { setTab(key); setPage(1); }}>{label}</button>)}
      </nav>
      {tab === "settings" ? <form className="community-composer" onSubmit={async (event) => {
        event.preventDefault();
        setFeedback("");
        try {
          await client.updateSpace(id, Object.fromEntries(new FormData(event.currentTarget)));
          refreshSpace();
          setFeedback("Community settings saved.");
        } catch (error) { setFeedback(error.message); }
      }}>
        <label>Name<input name="name" required minLength={2} maxLength={60} defaultValue={space.name} /></label>
        <label>Description<textarea name="description" rows={3} maxLength={500} defaultValue={space.description} /></label>
        <label>Visibility<select name="visibility" defaultValue={space.visibility}><option value="public">Public</option><option value="private">Restricted</option></select></label>
        <label>Membership<select name="joinMode" defaultValue={space.joinMode}><option value="open">Open</option><option value="request">By request</option><option value="invite">Invite only</option></select></label>
        <button className="community-primary">Save settings</button>
        {feedback && <p role="status">{feedback}</p>}
      </form> : <Status resource={result}>
        {(tab === "channel" || tab === "category") ? <>
          {records.map((record) => <details className="community-settings" key={objectId(record)}><summary>{record.name}{record.archived ? " · Archived" : ""}</summary>
            <ConfigurationForm record={record} kind={tab} save={async (recordId, data) => {
              await (tab === "category" ? client.saveCategory(id, recordId, data) : client.saveChannel(id, recordId, data));
              result.refresh();
            }} /></details>)}
          <ConfigurationForm key={tab} kind={tab} save={async (recordId, data) => {
            await (tab === "category" ? client.saveCategory(id, recordId, data) : client.saveChannel(id, recordId, data));
            result.refresh();
          }} />
        </> : <>
          {tab === "members" && canManage && <form className="community-filters" onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const memberId = new FormData(form).get("memberId").trim();
            setFeedback("");
            try { await client.addMember(id, memberId); form.reset(); result.refresh(); }
            catch (error) { setFeedback(error.message); }
          }}>
            <label>Crossworld member ID<input name="memberId" pattern="[0-9a-fA-F]{24}" maxLength={24} required /></label>
            <button>Add member</button>{feedback && <p role="alert">{feedback}</p>}
          </form>}
          <ul className="community-thread-list">
          {records.map((record) => {
            const recordId = objectId(record);
            const user = record.user ?? record.userId;
            const userId = objectId(user);
            return <li key={recordId}>
              {tab === "reports" && <div>
                <strong>{record.reason}</strong><p>{record.status} · {stamp(record.createdAt)}</p>
                {record.threadId && <Link to={links.thread(objectId(record.threadId), record.kind === "comment" ? objectId(record.targetId) : null)}>Open discussion</Link>}
                {record.channelId && <Link to={links.chat(objectId(record.channelId), objectId(record.targetId))}>Open message</Link>}
              </div>}
              {tab === "reports" && (record.status === "pending" || record.status === "open") && <div className="community-tools">
                <Act action={() => client.resolveReport(id, recordId, { status: "resolved" })} update={result.refresh}>Resolve</Act>
                <Act action={() => client.resolveReport(id, recordId, { status: "dismissed" })} update={result.refresh}>Dismiss</Act>
              </div>}
              {tab === "audit" && <div><strong>{record.action}</strong><p>{stamp(record.createdAt)}</p></div>}
              {tab === "members" && <>
                <div>{userId ? <Link to={links.profile(userId)}>{user?.name ?? "Member"}</Link> : <strong>Member</strong>}<p>{record.role} · {record.status}</p></div>
                {userId && record.role !== "owner" && <details><summary>Membership actions</summary>
                  <div className="community-tools">
                    {(record.status === "pending" ? ["approve", "remove"] : ["promote", "demote", "mute", "suspend", "clear", "ban", "remove"]).map((action) => (
                      <Act key={action} action={() => client.membership(id, userId, action)} update={result.refresh}>
                        {({ mute: "Mute for 24 hours", suspend: "Suspend for 24 hours", clear: "Clear temporary restriction", ban: "Confirm ban", remove: "Remove membership" })[action] ?? action}
                      </Act>
                    ))}
                  </div>
                </details>}
              </>}
            </li>;
          })}
          {!records.length && <li>Nothing to review here yet.</li>}
        </ul></>}
        <Pager page={page} total={result.data?.pagination?.totalPages} go={setPage} />
      </Status>}
    </section>
  );
}
