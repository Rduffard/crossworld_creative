const segment = encodeURIComponent;

export function createCommunityClient({ request, connect }) {
  const send = (path, method, body, options) =>
    request("/community" + path, { auth: true, method, body, ...options });
  const get = (path, query = {}, signal) => {
    const params = new URLSearchParams(
      Object.entries(query).filter(([, value]) => value !== "" && value != null),
    );
    return send(path + (params.size ? "?" + params : ""), "GET", undefined, { signal });
  };
  const space = (id) => "/spaces/" + segment(id);
  const thread = (id) => "/threads/" + segment(id);
  const comment = (id) => "/comments/" + segment(id);
  const channel = (id, channelId) => space(id) + "/channels/" + segment(channelId);
  const message = (id, channelId, messageId) => channel(id, channelId) + "/messages/" + segment(messageId);

  return {
    connect,
    spaces: (signal) => get("/spaces", {}, signal),
    space: (slug, signal) => get(space(slug), {}, signal),
    createSpace: (data) => send("/spaces", "POST", data),
    updateSpace: (id, data) => send(space(id), "PATCH", data),
    join: (id, mode) => send(space(id) + (mode === "request" ? "/request" : "/join"), "POST"),
    requestAccess: (slug) => send("/spaces/by-slug/" + segment(slug) + "/request", "POST"),
    addMember: (id, userId) => send(space(id) + "/members/" + segment(userId), "PUT"),
    threads: (id, query, signal) => get(space(id) + "/threads", query, signal),
    thread: (id, signal) => get(thread(id), {}, signal),
    createThread: (id, data) => send(space(id) + "/threads", "POST", data),
    editThread: (id, data) => send(thread(id), "PATCH", data),
    deleteThread: (id) => send(thread(id), "DELETE"),
    moderateThread: (id, data) => send(thread(id) + "/moderation", "PATCH", data),
    comments: (id, query, signal) => get(thread(id) + "/comments", query, signal),
    reply: (id, data) => send(thread(id) + "/comments", "POST", data),
    editComment: (id, data) => send(comment(id), "PATCH", data),
    deleteComment: (id) => send(comment(id), "DELETE"),
    subscribe: (id, subscribed) => send(thread(id) + "/subscription", subscribed ? "PUT" : "DELETE"),
    readThread: (id) => send(thread(id) + "/read", "POST"),
    react: (kind, id, reaction, remove) =>
      send(({ thread, comment })[kind](id) + "/reactions/" + segment(reaction), remove ? "DELETE" : "PUT"),
    categories: (id, signal) => get(space(id) + "/categories", {}, signal),
    saveCategory: (id, categoryId, data) => send(space(id) + "/categories" +
      (categoryId ? "/" + segment(categoryId) : ""), categoryId ? "PATCH" : "POST", data),
    channels: (id, signal, manage) => get(space(id) + "/channels", { manage }, signal),
    saveChannel: (id, channelId, data) => send(
      channelId ? channel(id, channelId) : space(id) + "/channels", channelId ? "PATCH" : "POST", data),
    messages: (id, channelId, query, signal) => get(channel(id, channelId) + "/messages", query, signal),
    sendMessage: (id, channelId, data) => send(channel(id, channelId) + "/messages", "POST", data),
    message: (id, channelId, messageId, signal) => get(message(id, channelId, messageId), {}, signal),
    editMessage: (id, channelId, messageId, data) => send(message(id, channelId, messageId), "PATCH", data),
    deleteMessage: (id, channelId, messageId) => send(message(id, channelId, messageId), "DELETE"),
    reportMessage: (id, channelId, messageId, reason) => send(message(id, channelId, messageId) + "/report", "POST", { reason }),
    reactMessage: (id, channelId, messageId, reaction, remove) => send(
      message(id, channelId, messageId) + "/reactions/" + segment(reaction), remove ? "DELETE" : "PUT"),
    readChannel: (id, channelId, messageId) => send(channel(id, channelId) + "/read", "PUT", { messageId }),
    presence: (id, channelId, signal) => get(channel(id, channelId) + "/presence", {}, signal),
    notifications: (query, signal) => get("/notifications", query, signal),
    notification: (id, action) => send("/notifications/" + segment(id) +
      (action === "dismiss" ? "" : "/read"), action === "dismiss" ? "DELETE" : "PATCH"),
    markAll: () => send("/notifications/read-all", "POST"),
    preferences: (signal) => get("/notification-preferences", {}, signal),
    savePreferences: (data) => send("/notification-preferences", "PATCH", data),
    profile: (id, userId, signal) => get(space(id) + "/profiles/" + segment(userId), {}, signal),
    people: (id, q, signal) => get(space(id) + "/profile-directory", { q }, signal),
    saveProfile: (id, data) => send(space(id) + "/profile", "PATCH", data),
    members: (id, query, signal) => get(space(id) + "/members", query, signal),
    membership: (id, userId, action, data) => {
      const restricted = ["mute", "suspend", "clear"].includes(action);
      return send(space(id) + "/members/" + segment(userId) +
        (action === "remove" ? "" : "/" + (restricted ? "restriction" : segment(action))),
      action === "remove" ? "DELETE" : "POST",
      restricted ? { action, ...(action !== "clear" && { durationMinutes: 1440 }) } : data);
    },
    reports: (id, query, signal) => get(space(id) + "/reports", query, signal),
    report: (kind, id, data) => send(({ thread, comment })[kind](id) + "/report", "POST", data),
    resolveReport: (id, reportId, data) => send(space(id) + "/reports/" + segment(reportId), "PATCH", data),
    audit: (id, query, signal) => get(space(id) + "/moderation-log", query, signal),
    block: (id, userId, blocked) =>
      send(space(id) + "/blocks/" + segment(userId), blocked ? "PUT" : "DELETE"),
    blocks: (id, signal) => get(space(id) + "/blocks", {}, signal),
  };
}

export const objectId = (item) => typeof item === "string" ? item : item?._id ?? item?.id;
export const items = (result, key = "items") => Array.isArray(result) ? result : result?.[key] ?? [];

export const mentionIds = (text) => Array.from(new Set(
  Array.from(text.matchAll(/@\{([a-f0-9]{24})\}/gi), (match) => match[1].toLowerCase()),
)).slice(0, 10);

export function stamp(date) {
  return date ? new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";
}
