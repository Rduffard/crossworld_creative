import { useCallback, useMemo, useState } from "react";
import { Link, NavLink, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { connectCommunitySignalR } from "../../community/signalr.js";
import { useAuth } from "../../hooks/useAuth.js";
import { requestJson, STORAGE_KEY } from "../../utils/api.js";
import LintyDesk from "../../studio/LintyDesk.jsx";
import Chat from "../../community/Chat.jsx";
import { Discussions, Discussion } from "../../community/Forum.jsx";
import { Administration, MemberProfile, Notifications } from "../../community/MemberTools.jsx";
import { Act, Status } from "../../community/Elements.jsx";
import { createCommunityClient, items, objectId, stamp } from "../../community/client.js";
import { useResource } from "../../community/useResource.js";
import "./platform.css";

const communityHome = "/community";
const defaultSpace = "crossworld-creative";

function linksFor(slug) {
  const home = communityHome + "/spaces/" + encodeURIComponent(slug);
  return {
    home,
    thread: (id, post) => home + "/threads/" + encodeURIComponent(id) + (post ? "#post-" + encodeURIComponent(post) : ""),
    chat: (id, post) => home + "/chat" + (id ? "/" + encodeURIComponent(id) : "") + (post ? "#message-" + encodeURIComponent(post) : ""),
    profile: (id) => home + "/people/" + encodeURIComponent(id),
    manage: home + "/manage",
  };
}

function GatheringArtwork({ paused }) {
  return (
    <figure className="cw-common-art" aria-label="Linty at a lamplit community table">
      <div className="cw-common-light" aria-hidden="true" />
      <div className="cw-common-window" aria-hidden="true"><span /><span /><span /></div>
      <div className="cw-common-note" aria-hidden="true"><span /><span /><span /></div>
      <div className="cw-common-table" aria-hidden="true" />
      <div className="cw-common-linty"><LintyDesk paused={paused} /></div>
    </figure>
  );
}

function CommunityLanding({ client, identity, onSignIn, paused, platformOwner }) {
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState("");
  const navigate = useNavigate();
  const load = useCallback((signal) => client.spaces(signal), [client]);
  const spaces = useResource("directory", load);
  const directory = items(spaces.data, "spaces");
  const creative = directory.find((space) => space.slug === defaultSpace);
  const creativeLinks = linksFor(defaultSpace);
  const featuredId = String(creative?._id ?? creative?.id ?? "");
  const loadRecent = useCallback((signal) => client.threads(featuredId, { sort: "newest", limit: 5 }, signal), [client, featuredId]);
  const recent = useResource(featuredId || null, loadRecent);
  return (
    <>
      <section className="cw-common-hero" aria-labelledby="cw-common-title">
        <div className="cw-common-welcome">
          <p className="community-eyebrow">Crossworld Creative · Community</p>
          <h1 id="cw-common-title" tabIndex={-1}>The Common<br /><em>Room.</em></h1>
          <p>Talk shop, share what you’re making, or pull up a chair and see what’s happening across Crossworld.</p>
          <div className="community-tools">
            <Link className="community-primary" to={featuredId ? creativeLinks.home : "#community-directory"}>
              {featuredId ? "Browse discussions" : "Explore discussion rooms"}
            </Link>
            {featuredId && <Link className="community-link" to={creativeLinks.chat()}>Open live chat</Link>}
            {!identity && <button onClick={onSignIn}>Sign in</button>}
            {identity && <Link className="community-link" to={communityHome + "/notifications"}>Notifications</Link>}
          </div>
        </div>
        <GatheringArtwork paused={paused} />
      </section>

      <div className="cw-common-bulletin">
        <section id="community-directory" aria-labelledby="directory-title">
          <div className="community-section-bar">
            <div><p className="community-eyebrow">Discussion rooms</p><h2 id="directory-title">Find your table</h2></div>
            {platformOwner && <button aria-expanded={creating} onClick={() => setCreating(!creating)}>Create community</button>}
          </div>
          {creating && <form className="community-composer" onSubmit={async (event) => {
            event.preventDefault();
            setFeedback("");
            try {
              const created = await client.createSpace(Object.fromEntries(new FormData(event.currentTarget)));
              navigate(linksFor(created.slug).home);
            } catch (error) { setFeedback(error.message); }
          }}>
            <label>Name<input name="name" minLength={2} maxLength={60} required /></label>
            <label>Description<textarea name="description" maxLength={500} rows={3} /></label>
            <label>Visibility<select name="visibility"><option value="public">Public</option><option value="private">Restricted</option></select></label>
            <label>Membership<select name="joinMode"><option value="open">Open</option><option value="request">By request</option><option value="invite">Invite only</option></select></label>
            <button className="community-primary">Create community</button>
            {feedback && <p role="alert">{feedback}</p>}
          </form>}
          <Status resource={spaces}>
            {directory.length ? <ul className="cw-common-room-list">
              {directory.map((space) => <li key={objectId(space)}>
                <span className="cw-common-room-stamp" aria-hidden="true">{space.name.slice(0, 1)}</span>
                <div><h3><Link to={linksFor(space.slug).home}>{space.name}</Link></h3><p>{space.description}</p></div>
                <span className="community-eyebrow">{space.visibility === "private" ? "Restricted" : "Public"}</span>
              </li>)}
            </ul> : <div className="community-empty"><h3>The tables are being set.</h3><p>Public community rooms will appear here as they open.</p></div>}
          </Status>
        </section>
        <aside className="cw-common-dispatch">
          <header><p className="community-eyebrow">From the bulletin board</p><h2>Recent discussions</h2></header>
          {featuredId && <Status resource={recent}>
            {items(recent.data, "threads").length ? <ul>
              {items(recent.data, "threads").map((thread) => <li key={objectId(thread)}>
                <Link to={creativeLinks.thread(objectId(thread))}>{thread.title}</Link><time dateTime={thread.createdAt}>{stamp(thread.createdAt)}</time>
              </li>)}
            </ul> : <p>The first discussion is still waiting to be written.</p>}
          </Status>}
          {!featuredId && <p>Discussions will appear here when a public room opens.</p>}
        </aside>
      </div>
    </>
  );
}

function LiveChat({ client, space, identity, channelId, moderator, links, onSignIn }) {
  const id = objectId(space);
  const [channelFilter, setChannelFilter] = useState("");
  const load = useCallback((signal) => client.channels(id, signal), [client, id]);
  const result = useResource(identity ? id + ":" + (channelId ?? "") : null, load);
  const chosen = items(result.data).find((row) => objectId(row) === channelId);
  const shown = items(result.data).filter((row) => row.name.toLocaleLowerCase().includes(channelFilter.trim().toLocaleLowerCase()));
  if (!identity) return <div className="community-empty"><h2>Live chat</h2><p>Sign in with your Crossworld account to join the conversation.</p><button className="community-primary" onClick={onSignIn}>Sign in</button></div>;
  return (
    <Status resource={result}>
      <div className="community-chat-layout">
        <nav aria-label="Chat channels" className="community-channels">
          <h2>Channels</h2>
          <label>Find a channel<input type="search" value={channelFilter} onChange={(event) => setChannelFilter(event.target.value)} /></label>
          {shown.map((channel) => <NavLink key={objectId(channel)} to={links.chat(objectId(channel))}>
            <span>{channel.name}</span>{channel.unreadCount > 0 && <small>{channel.unreadCount} unread</small>}
          </NavLink>)}
          {channelFilter && !shown.length && <p>No matching channels.</p>}
        </nav>
        {chosen ? <Chat key={objectId(chosen)} channel={chosen} spaceId={id} onRead={result.refresh} {...{ client, identity, moderator, links }} />
          : <div className="community-empty"><h2>{channelId ? "Channel unavailable" : "Live chat"}</h2>
            <p>{items(result.data).length ? "Choose a channel to see the conversation." : "There are no available channels in this community yet."}</p></div>}
      </div>
    </Status>
  );
}

function SpaceContent({ client, space, identity, onSignIn, refresh, view, resource }) {
  const id = objectId(space);
  const links = useMemo(() => linksFor(space.slug), [space.slug]);
  const navigate = useNavigate();
  const member = space.viewerMembership;
  const owner = Boolean(identity && (objectId(space.owner) === objectId(identity) || member?.role === "owner"));
  const admin = member?.role === "admin" && member?.status === "active";
  const moderator = owner || admin || (member?.role === "moderator" && member?.status === "active");
  const canPost = Boolean(identity && (owner || member?.status === "active" ||
    (space.visibility === "public" && space.joinMode === "open" && !member)));
  const load = useCallback((signal) => client.categories(id, signal), [client, id]);
  const categories = useResource(id, load);
  const common = { client, space, identity, canPost, moderator, links, onSignIn };
  return (
    <section className="community-workspace" aria-labelledby="community-room-title">
      <header className="community-room-header">
        <Link to={communityHome}>The Common Room</Link>
        <h1 id="community-room-title" tabIndex={-1}>{space.name}</h1>
        <p>{space.description}</p>
        <div className="community-tools">
          <span className="community-eyebrow">{space.visibility === "private" ? "Restricted community" : "Public community"}</span>
          {identity && !member && !owner && space.joinMode !== "invite" && (
            <Act action={() => client.join(id, space.joinMode)} update={refresh}>
              {space.joinMode === "request" ? "Request membership" : "Join community"}
            </Act>
          )}
          {member?.status === "pending" && <span>Membership request pending</span>}
        </div>
      </header>
      <nav aria-label="Community sections" className="community-room-nav">
        <NavLink to={links.home} end>Discussions</NavLink>
        <NavLink to={links.chat()}>Live chat</NavLink>
        {identity && <Link to={links.profile(objectId(identity))}>My profile</Link>}
        {identity && <Link to={communityHome + "/notifications"}>Notifications</Link>}
        {moderator && <NavLink to={links.manage}>Moderation</NavLink>}
      </nav>
      <div className="community-workspace-body">
        {view === "threads" && resource ? <Discussion key={resource} {...common} threadId={resource} onDeleted={() => navigate(links.home)} /> :
          view === "chat" ? <LiveChat {...common} channelId={resource} /> :
          view === "people" && resource ? <MemberProfile {...{ client, spaceId: id, userId: resource, identity, links, moderator }} accountUrl="/settings" /> :
          view === "manage" ? <Administration {...{ client, space, owner, admin, moderator, links }} refreshSpace={refresh} /> :
          <Discussions {...common} categories={items(categories.data, "categories")} onCreated={(threadId) => navigate(links.thread(threadId))} />}
      </div>
    </section>
  );
}

function CommunitySpace({ client, slug, ...props }) {
  const load = useCallback((signal) => client.space(slug, signal), [client, slug]);
  const space = useResource(slug, load);
  const [requested, setRequested] = useState(false);
  if (space.error && [401, 403, 404].includes(space.error.status)) {
    return <div className="community-workspace community-workspace-body">
      <Link to={communityHome}>The Common Room</Link>
      <h1 tabIndex={-1}>Room unavailable</h1>
      {props.identity ? (requested ? <p role="status">Access request submitted if this room accepts requests.</p> :
        <Act action={() => client.requestAccess(slug)} update={() => setRequested(true)}>Request access</Act>) :
        <button onClick={props.onSignIn}>Sign in with Crossworld</button>}
    </div>;
  }
  return (
    <Status resource={space}>
      {space.data && <SpaceContent client={client} space={space.data.space ?? space.data} refresh={space.refresh} {...props} />}
    </Status>
  );
}

export default function CommunityPlatform() {
  const { user, token, owner } = useAuth();
  const { paused, openAuth } = useOutletContext();
  const { "*": route = "" } = useParams();
  const [section, slug, view, resource] = route.split("/");
  const client = useMemo(() => {
    const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";
    const accessToken = () => {
      let stored;
      try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY))?.token; } catch { /* Existing session may have ended. */ }
      return stored ?? token ?? "";
    };
    return createCommunityClient({
      request: requestJson,
      connect: () => import.meta.env.VITE_COMMUNITY_REALTIME === "signalr"
        ? connectCommunitySignalR(base, accessToken)
        : io(base + "/community", { auth: next => next({ token: accessToken() }), autoConnect: false, forceNew: true }),
    });
  }, [token]);
  return (
    <div className="cw-community cw-lab-wrap">
      {section === "spaces" && slug ? <CommunitySpace key={slug + ":" + (objectId(user) ?? "guest")}
        {...{ client, slug, view, resource }} identity={user} onSignIn={openAuth} /> :
        section === "notifications" ? <div className="community-workspace community-workspace-body">
          <h1 tabIndex={-1}>Community inbox</h1><Link to={communityHome}>The Common Room</Link>
          {user ? <Notifications {...{ client, linksFor, token }} /> : <p><button onClick={openAuth}>Sign in to open your inbox</button></p>}
        </div> : <CommunityLanding key={objectId(user) ?? "guest"} {...{ client, paused }} identity={user} platformOwner={owner} onSignIn={openAuth} />}
    </div>
  );
}
