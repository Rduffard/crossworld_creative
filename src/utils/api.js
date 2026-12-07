// src/utils/api.js
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";
export const replacementIdentity = import.meta.env.VITE_CROSSWORLD_IDENTITY_AUTHORITY === "replacement";
export const identityOrigin = replacementIdentity ? "https://account.crossworldcreative.com" : API_BASE;
export const STORAGE_KEY = replacementIdentity ? "cw_auth_replacement" : "cw_auth";

function getToken() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
}

async function request(
  path,
  { method = "GET", body, auth = false, headers: extraHeaders, signal, cache, retry = true } = {},
) {
  const headers = {
    ...(extraHeaders || {}),
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const base = /^\/(?:auth\/|users\/me(?:\/|$))/.test(path) ? identityOrigin : API_BASE;
  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    signal,
    cache,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text || null;
  }

  if (!res.ok) {
    if (res.status === 401 && auth && retry) {
      const saved = localStorage.getItem(STORAGE_KEY);
      const next = await request("/auth/session").catch(() => null);
      if (next && localStorage.getItem(STORAGE_KEY) === saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, shared: true }));
        return request(path, { method, body, auth, headers: extraHeaders, signal, cache, retry: false });
      }
    }
    const message =
      (data && data.message) ||
      (data && data.error) ||
      `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export { request as requestJson };

export const api = {
  session: () => request("/auth/session"),
  logout: () => request("/auth/session/logout", { method: "POST" }),
  signup: ({ name, avatar, email, password }) =>
    request("/auth/signup", {
      method: "POST",
      body: { name, avatar, email, password },
      auth: false,
    }),

  signin: ({ email, password, checkOnly }) =>
    request("/auth/signin", {
      method: "POST",
      body: { email, password },
      headers: checkOnly ? { "X-Crossworld-Verify": "1" } : undefined,
      auth: false,
    }),

  getMe: () =>
    request("/users/me", {
      method: "GET",
      auth: true,
    }),

  updateMe: ({ name, avatar }) =>
    request("/users/me", {
      method: "PATCH",
      body: { name, avatar },
      auth: true,
    }),

  updateAccount: (account) =>
    request("/auth/users/me", {
      method: "PATCH",
      body: account,
      auth: true,
    }),

  getUserSettings: () =>
    request("/auth/users/me/settings", {
      method: "GET",
      auth: true,
    }),

  updateUserSettings: (settings) =>
    request("/auth/users/me/settings", {
      method: "PATCH",
      body: settings,
      auth: true,
    }),

  updatePassword: (passwords) =>
    request("/auth/users/me/password", {
      method: "PATCH",
      body: passwords,
      auth: true,
    }),
};
