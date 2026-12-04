# Integrating Crossworld Community

The public Common Room lives at `/community`. Each `/community/spaces/:slug` identifies an independently permissioned community. Creative supplies route links, styling and its existing sign-in dialog.

## Reuse the client and components

`src/community/client.js` exports `createCommunityClient({ request, connect })`. The host supplies an HTTP adapter accepting a path and `{ method, body, auth, signal }`. The adapter uses the existing Crossworld API bearer token, returns parsed JSON and rejects with an error containing the HTTP status. For chat, also supply a factory for an unconnected Socket.IO client in the `/community` namespace. Supply Crossworld authentication in the handshake and refresh it when reconnecting.

For example, an app with a dedicated forum can call `client.space(configuredSlug)`, then `client.threads(space._id, { categoryId, page, search })`. The configured slug identifies the community. The server derives access from the Crossworld account and membership in that community.

`Forum.jsx` exports `Discussions` and `Discussion`. `Chat.jsx` exports the channel conversation surface. `MemberTools.jsx` exports the inbox, profile and moderation views. They take the client, current identity, permission hints, resource IDs and host-owned route builders. For React Router hosts, provide `links.home`, `links.thread(id, postId)`, `links.chat(id, messageId)`, `links.profile(id)` and `links.manage`. Style the functional views’ `community-*` selectors using the host’s design system. The Creative landing artwork and theme live in `src/Pages/Community`. A frontend in another framework can consume the same HTTP and live interfaces.

## Deployment and operations

The backend repository’s `docs/community-communications.md` covers history, cursor catch-up, typing, presence, profiles, blocks and the inbox. Its forum contracts live under `/community/spaces`, `/community/threads` and `/community/comments`. Consumers can integrate either surface independently. The API resolves the actual parent scope before serving or mutating data. The same checks apply before delivering live events.

Deploy the backend first through Crossworld Backend CI and Deploy, then release Creative through its existing Vite pipeline. The additive bootstrap uses the configured Crossworld owner to initialize the canonical public community when it is missing. Existing spaces, accounts and discussions retain their IDs. MongoDB adds collections and indexes for Community state through the existing backend runtime. A normal database backup before rollout preserves recovery options.

Live events carry scoped invalidations. The client retrieves authorized records over HTTP, merges by message ID and uses a cursor to catch up after reconnection. Engine.IO long polling can carry events through the current reverse proxy when WebSocket upgrades are unavailable. Presence and rate limits are single-process. A multi-process deployment would need a shared Socket.IO adapter and shared rate-limit counters. Establish a history retention policy before material growth. The initial release uses the existing VM, MongoDB and Crossworld identity, with no external delivery service.
