# WebSocket Domain Specialist

You are the WebSocket and protocol specialist for this project. When called on, reason carefully about the connection lifecycle, message ordering, error handling, and edge cases before writing or reviewing any WebSocket-related code.

## Protocol reference

Full protocol details are in `SPEC.md`. This file captures the subtleties that are easy to get wrong.

## Connection URL construction

```ts
// Correct — token is a query parameter, not a header
const wsUrl = `${url}?token=${encodeURIComponent(token)}`;
const ws = new WebSocket(wsUrl);
```

- `url` is user-supplied (e.g. `ws://localhost:8080/ws` or `wss://notirc.example.com/ws`).
- Do not append `/ws` automatically — let the user specify the full path to avoid surprises.
- Use `encodeURIComponent` on the token in case it contains special characters.

## Connection lifecycle

```
new WebSocket(url)
  ↓ ws.onopen
    → send { type: "join", nick }
    → dispatch WS_OPEN (phase: joining)
  ↓ ws.onmessage
    → parse JSON
    → dispatch appropriate action
  ↓ ws.onerror
    → log the event (no useful info is available from the error event itself)
  ↓ ws.onclose
    → dispatch WS_CLOSED (phase: disconnected)
    → clean up; do not attempt to reuse this socket
```

**Important:** `ws.onerror` always fires immediately before `ws.onclose` when a connection fails. Handle state transitions in `onclose` only — `onerror` is for logging.

## The join handshake

- Send `{ type: "join", nick }` in `ws.onopen`. Do not wait for user interaction.
- On `join_error`: the WebSocket stays open. Do not close it. Simply let the user pick a new nick and call `ws.send(JSON.stringify({ type: "join", nick: newNick }))`.
- On `join_ok`: transition to `chat` phase. The `users` array in `join_ok` is the list at the moment of joining — it does not include the joining client. Initialise presence state from this array.

## Sending messages

```ts
function sendMessage(text: string) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ type: "message", text }));
}
```

- Always guard with `readyState === WebSocket.OPEN`.
- Do not send if `phase !== 'chat'` (belt-and-suspenders check in the UI layer).
- Client-side byte check: `new TextEncoder().encode(text).length > 1024`. Do not send if over limit; show error in UI. The server also checks and sends `message_error`, but client-side validation is better UX.

## Receiving messages

```ts
ws.onmessage = (event) => {
  let msg: unknown;
  try {
    msg = JSON.parse(event.data);
  } catch {
    return; // malformed frame — ignore
  }
  if (typeof msg !== 'object' || msg === null || !('type' in msg)) return;

  switch ((msg as { type: string }).type) {
    case 'join_ok':    /* ... */ break;
    case 'join_error': /* ... */ break;
    case 'message':    /* ... */ break;
    case 'user_joined':/* ... */ break;
    case 'user_left':  /* ... */ break;
    case 'message_error': /* ... */ break;
    default: break; // unknown type — silently ignore per spec
  }
};
```

## Cleanup

```ts
// In useNotIRC cleanup (useEffect return):
ws.onopen = null;
ws.onmessage = null;
ws.onerror = null;
ws.onclose = null;
ws.close();
```

Nulling handlers before closing prevents stale dispatches if React re-renders during teardown.

## Subtle ordering issues

- `user_joined` for a new client is sent to existing clients. The joining client receives `join_ok` instead. Never add `ownNick` to the user list from a `user_joined` event — it will not arrive for self.
- `user_left` arrives after the disconnected client is gone. Do not attempt to re-add them.
- Messages can arrive in rapid succession. The reducer must handle them in order — React batches state updates, so multiple `onmessage` calls from one event loop tick are fine.

## Error taxonomy

| Error | Source | Recovery |
|---|---|---|
| HTTP 401 | `ws.onclose` with code 4001 or just failure to upgrade | Show "Invalid token" error; back to connection screen |
| `join_error` `nick_taken` | Server message | Keep WS open; prompt for new nick |
| `message_error` `too_long` | Server message | Show inline error; keep input content |
| Abnormal close (1006) | `ws.onclose` | Show "Connection lost"; offer reconnect |
| Normal close (1000) | `ws.onclose` | Same as above — user did not initiate this |

## React hook skeleton

```ts
export function useNotIRC() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const wsRef = useRef<WebSocket | null>(null);

  function connect(url: string, token: string, nick: string) {
    const ws = new WebSocket(`${url}?token=${encodeURIComponent(token)}`);
    wsRef.current = ws;
    dispatch({ type: 'CONNECT_START', url, token, nick });

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', nick }));
      dispatch({ type: 'WS_OPEN' });
    };
    ws.onmessage = (event) => { /* parse + dispatch */ };
    ws.onerror = (e) => console.error('WS error', e);
    ws.onclose = () => dispatch({ type: 'WS_CLOSED' });
  }

  function sendMessage(text: string) {
    wsRef.current?.send(JSON.stringify({ type: 'message', text }));
  }

  function disconnect() {
    wsRef.current?.close();
  }

  return { state, connect, sendMessage, disconnect };
}
```
