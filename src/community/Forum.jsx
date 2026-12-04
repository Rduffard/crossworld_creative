import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { items, objectId, stamp } from "./client.js";
import { Act, Composer, Pager, Prose, Status } from "./Elements.jsx";
import { useResource } from "./useResource.js";

export function Discussions({ client, space, categories, identity, canPost, moderator, onSignIn, links, onCreated }) {
  const id = objectId(space);
  const [form, setForm] = useState(false);
  const [categoryId, setCategory] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [sort, setSort] = useState("recent");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const submission = useRef(null);
  const load = useCallback((signal) =>
    client.threads(id, { sort, search, page, categoryId, limit: 15 }, signal),
  [client, id, sort, search, page, categoryId]);
  const results = useResource(JSON.stringify([id, sort, search, page, categoryId]), load);
  const threads = items(results.data, "threads");
  const available = categories.filter((category) => !category.archived && (!category.announcements || moderator));

  return (
    <section className="community-forum" aria-labelledby="community-forum-title">
      <div className="community-section-bar">
        <h2 id="community-forum-title">Discussions</h2>
        {!identity && <button onClick={onSignIn}>Sign in to participate</button>}
        {canPost && <button className="community-primary" onClick={() => {
          if (!form) setDraftCategory(objectId(available.find((category) => objectId(category) === categoryId) ?? available[0]) ?? "");
          setForm(!form);
        }} aria-expanded={form}>New discussion</button>}
      </div>
      <nav className="community-categories" aria-label="Discussion categories">
        <button aria-pressed={!categoryId} onClick={() => { setCategory(""); setPage(1); }}>All discussions</button>
        {categories.filter((category) => !category.archived).map((category) => (
          <button key={objectId(category)} aria-pressed={categoryId === objectId(category)} onClick={() => { setCategory(objectId(category)); setPage(1); }}>
            {category.name}
          </button>
        ))}
      </nav>
      {form && <Composer showTitle label="Opening post" action="Publish discussion" mentions={{ client, spaceId: id }} cancel={() => setForm(false)} submit={async (data) => {
        const payload = JSON.stringify({ ...data, draftCategory });
        if (submission.current?.payload !== payload) submission.current = { payload, id: crypto.randomUUID() };
        const created = await client.createThread(id, { ...data, categoryId: draftCategory || undefined, clientId: submission.current.id });
        submission.current = null;
        setForm(false);
        onCreated(objectId(created));
      }}>
        <label>Category<select value={draftCategory} onChange={(event) => setDraftCategory(event.target.value)}>
          <option value="">Uncategorized</option>
          {available.map((category) => <option key={objectId(category)} value={objectId(category)}>{category.name}</option>)}
        </select></label>
      </Composer>}
      <form className="community-filters" role="search" onSubmit={(event) => {
        event.preventDefault();
        setSearch(new FormData(event.currentTarget).get("query").trim());
        setPage(1);
      }}>
        <label>Search discussions<input name="query" type="search" maxLength={120} defaultValue={search} /></label>
        <button>Search</button>
        <label>Sort by<select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
          <option value="recent">Recent</option><option value="most_active">Most active</option><option value="oldest">Oldest</option>
        </select></label>
      </form>
      <Status resource={results}>
        {threads.length ? (
          <ul className="community-thread-list">
            {threads.map((item) => (
              <li key={objectId(item)}>
                <div>
                  <h3><Link to={links.thread(objectId(item))}>{item.title}</Link></h3>
                  <p>{item.author?.name ?? "Community member"} · {stamp(item.lastActivityAt || item.createdAt)}</p>
                </div>
                <div className="community-thread-meta">
                  {item.pinned && <span>Pinned</span>}{item.locked && <span>Locked</span>}{item.unread && <strong>Unread</strong>}
                  <span>{item.replyCount ?? 0} {(item.replyCount ?? 0) === 1 ? "reply" : "replies"}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : <div className="community-empty"><h3>{search ? "No matching discussions" : "The page is still blank."}</h3>
          <p>{search ? "Try a different word or choose another category." : "Start with a question, a work in progress, or something you’ve been enjoying."}</p></div>}
        <Pager page={page} total={results.data?.pagination?.totalPages} go={setPage} />
      </Status>
    </section>
  );
}

function Entry({ client, entry, kind, identity, moderator, links, spaceId, refresh, quote, deleted }) {
  const [edit, setEdit] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [incident, setIncident] = useState("");
  const id = objectId(entry);
  const authorId = objectId(entry.author);
  const mine = objectId(identity) && objectId(identity) === authorId;
  const reaction = entry.reactions?.like;
  return (
    <article className="community-entry" id={kind === "comment" ? "post-" + id : undefined} tabIndex={kind === "comment" ? -1 : undefined}>
      <div className="community-entry-byline">
        {authorId ? <Link to={links.profile(authorId)}>{entry.author?.name ?? "Community member"}</Link> : <span>Community member</span>}
        <time dateTime={entry.createdAt}>{stamp(entry.createdAt)}</time>
        {kind === "comment" && <a href={"#post-" + id}>Link to reply</a>}
        {entry.editedAt && <span>Edited</span>}
      </div>
      {edit ? <Composer title={entry.title} body={entry.body} showTitle={kind === "thread"} label="Edit post" action="Save changes"
        max={kind === "thread" ? 5000 : 3000}
        cancel={() => setEdit(false)} submit={async (data) => {
          const updatedAt = entry.updatedAt;
          await (kind === "thread" ? client.editThread(id, { ...data, updatedAt }) :
            client.editComment(id, { body: data.body, updatedAt }));
          setEdit(false);
          refresh();
        }} /> : <Prose>{entry.body}</Prose>}
      {identity && <div className="community-tools">
        <Act aria-pressed={Boolean(reaction?.reacted)} action={() => client.react(kind, id, "like", Boolean(reaction?.reacted))} update={refresh}>
          Appreciate{reaction?.count ? " · " + reaction.count : ""}
        </Act>
        {quote && <button type="button" onClick={() => quote(entry)}>Quote</button>}
        {mine && <button type="button" onClick={() => setEdit(!edit)}>Edit</button>}
        {(mine || moderator) && <details><summary>Remove</summary>
          <Act action={() => kind === "thread" ? client.deleteThread(id) : client.deleteComment(id)} update={deleted ?? refresh}>Confirm removal</Act>
        </details>}
        {!mine && <button type="button" aria-expanded={reporting} onClick={() => setReporting(!reporting)}>Report</button>}
        {!mine && authorId && <details><summary>Block member</summary>
          <Act action={() => client.block(spaceId, authorId, true)} update={refresh}>Confirm block</Act>
        </details>}
      </div>}
      {incident && <p role="status">{incident}</p>}
      {reporting && <Composer label="Reason for your report" action="Send to moderators" max={500} cancel={() => setReporting(false)} submit={async ({ body }) => {
        await client.report(kind, id, { reason: body });
        setReporting(false);
        setIncident("Report sent to the moderators.");
      }} />}
    </article>
  );
}

export function Discussion({ client, space, threadId, identity, canPost, moderator, links, onSignIn, onDeleted }) {
  const spaceId = objectId(space);
  const [page, setPage] = useState(1);
  const location = useLocation();
  const navigate = useNavigate();
  const postId = location.hash.match(/^#post-([a-f0-9]{24})$/i)?.[1];
  const [resolvedPost, setResolvedPost] = useState("");
  const [quote, setQuote] = useState(null);
  const submission = useRef(null);
  const load = useCallback((signal) => client.thread(threadId, signal), [client, threadId]);
  const discussion = useResource(threadId, load);
  const thread = discussion.data?.thread ?? discussion.data;
  const scoped = objectId(thread?.spaceId) === spaceId;
  const targetPost = postId && resolvedPost !== postId ? postId : undefined;
  const loadComments = useCallback((signal) => client.comments(threadId, { page, limit: 20, postId: targetPost }, signal), [client, threadId, page, targetPost]);
  const replies = useResource(scoped ? [threadId, page, targetPost].join(":") : null, loadComments);
  const userId = objectId(identity);
  const commenting = canPost && !thread?.locked;
  const refresh = () => { discussion.refresh(); replies.refresh(); };

  useEffect(() => {
    if (userId && scoped) client.readThread(threadId).catch(() => {});
  }, [client, scoped, threadId, userId]);

  useEffect(() => {
    if (replies.data && postId) {
      const anchor = document.getElementById("post-" + postId);
      anchor?.scrollIntoView({ block: "center" });
    }
  }, [replies.data, postId]);

  return (
    <Status resource={discussion}>
      {thread && (scoped ? <>
        <header className="community-section-bar">
          <div><Link to={links.home}>Discussions</Link><h2>{thread.title}</h2></div>
          {identity && <Act aria-pressed={Boolean(thread.subscribed)} action={() => client.subscribe(threadId, !thread.subscribed)} update={discussion.refresh}>
            {thread.subscribed ? "Unsubscribe" : "Follow discussion"}
          </Act>}
        </header>
        {moderator && <div className="community-tools">
          <Act action={() => client.moderateThread(threadId, { pinned: !thread.pinned })} update={discussion.refresh}>{thread.pinned ? "Unpin" : "Pin discussion"}</Act>
          <Act action={() => client.moderateThread(threadId, { locked: !thread.locked })} update={discussion.refresh}>{thread.locked ? "Unlock" : "Lock discussion"}</Act>
        </div>}
        <Entry {...{ client, entry: thread, kind: "thread", identity, moderator, links, refresh, spaceId }}
          deleted={onDeleted} quote={commenting ? setQuote : undefined} />
        <section aria-label="Replies" className="community-replies">
          <Status resource={replies}>
            {items(replies.data, "comments").map((entry) => <Entry key={objectId(entry)}
              {...{ client, entry, kind: "comment", identity, moderator, links, refresh, spaceId }}
              quote={commenting ? setQuote : undefined} />)}
            <Pager page={replies.data?.pagination?.page ?? page} total={replies.data?.pagination?.totalPages} go={(next) => {
              setResolvedPost(postId);
              setPage(next);
            }} />
          </Status>
        </section>
        {commenting ? (
          <Composer key={objectId(quote) ?? "reply"} label="Your reply" action="Post reply" max={3000} mentions={{ client, spaceId }}
            body={quote ? quote.body.split("\n").map((line) => "> " + line).join("\n") + "\n\n" : ""}
            cancel={quote ? () => setQuote(null) : undefined} submit={async ({ body }) => {
              const replyToId = objectId(quote) === threadId ? undefined : objectId(quote);
              const payload = JSON.stringify({ body, replyToId });
              if (submission.current?.payload !== payload) submission.current = { payload, id: crypto.randomUUID() };
              const posted = await client.reply(threadId, { body, replyToId, clientId: submission.current.id });
              submission.current = null;
              setQuote(null);
              setResolvedPost("");
              refresh();
              navigate(links.thread(threadId, objectId(posted)));
            }} />
        ) : thread.locked ? <p className="community-status-note">This discussion is locked.</p> :
          !identity && <button onClick={onSignIn}>Sign in to reply</button>}
      </> : <p role="alert">That discussion is unavailable in this community.</p>)}
    </Status>
  );
}
