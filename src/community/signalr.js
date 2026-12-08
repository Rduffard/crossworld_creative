import { HubConnectionBuilder, HubConnectionState, LogLevel } from "@microsoft/signalr";

// Keep the Community widgets' event interface stable during the transport cutover.
export function connectCommunitySignalR(base, accessTokenFactory) {
  const hub = new HubConnectionBuilder()
    .withUrl(base.replace(/\/$/, "") + "/community/realtime", { accessTokenFactory, withCredentials: false })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.None)
    .build();
  const lifecycle = new Map();
  let wanted = false;
  let retry;
  let starting;

  const fire = (name, value) => lifecycle.get(name)?.forEach(handler => handler(value));
  function schedule() {
    if (wanted && retry === undefined) {
      retry = setTimeout(() => { retry = undefined; start(); }, 3000);
    }
  }
  function start() {
    if (!wanted || starting || hub.state !== HubConnectionState.Disconnected) return;
    starting = hub.start().then(() => {
      if (wanted) fire("connect");
      else return hub.stop();
    }).catch(error => {
      if (wanted) fire("connect_error", error);
      schedule();
    }).finally(() => { starting = undefined; });
  }
  hub.onreconnecting(error => { if (wanted) fire("disconnect", error); });
  hub.onreconnected(() => { if (wanted) fire("connect"); });
  hub.onclose(error => {
    if (wanted) fire("disconnect", error);
    schedule();
  });

  return {
    get connected() { return hub.state === HubConnectionState.Connected; },
    on(name, handler) {
      if (["connect", "disconnect", "connect_error"].includes(name)) {
        const handlers = lifecycle.get(name) ?? new Set();
        handlers.add(handler);
        lifecycle.set(name, handlers);
      } else {
        hub.on(name, handler);
      }
    },
    connect() { wanted = true; start(); },
    disconnect() {
      wanted = false;
      clearTimeout(retry);
      retry = undefined;
      void hub.stop().catch(() => {});
    },
    emit(name, data) { if (hub.state === HubConnectionState.Connected) void hub.send(name, data).catch(() => {}); },
    timeout(milliseconds) {
      return {
        emit(name, data, callback) {
          let timeout;
          const deadline = new Promise((_, reject) => {
            timeout = setTimeout(() => reject(new Error("Community subscription timed out")), milliseconds);
          });
          void Promise.race([hub.invoke(name, data), deadline])
            .then(result => callback(null, result), error => callback(error))
            .finally(() => clearTimeout(timeout));
        },
      };
    },
  };
}
