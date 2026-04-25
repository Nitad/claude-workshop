# Spec

## WebSocket protocol

### Connection

```
wss://<host>/ws?token=<token>    (production)
ws://localhost:8080/ws?token=<token>    (local dev)
```

- Token passed as query parameter `token`. No custom headers required.
- Missing or wrong token → server responds HTTP 401 before upgrade; WebSocket is never opened.
- CORS origin checking is disabled server-side — any origin can connect.

### Message format

All frames are **text** (not binary). All payloads are JSON objects with a `type` string field.

### Client → server messages

| type | fields | notes |
|---|---|---|
| `join` | `nick: string` | Must be sent first. Server ignores `message` until after `join_ok`. |
| `message` | `text: string` | UTF-8 byte length ≤ 1024. Empty string is silently dropped by server. |

### Server → client messages

| type | fields | when sent |
|---|---|---|
| `join_ok` | `users: string[]` | Nick accepted. `users` is others already connected (excludes self). |
| `join_error` | `reason: "nick_taken"` | Nick rejected. Connection stays open; client may retry with different nick. |
| `message` | `nick: string`, `text: string` | Broadcast to all clients including sender. |
| `user_joined` | `nick: string` | Broadcast to existing clients when a new nick joins (excluding the joiner). |
| `user_left` | `nick: string` | Broadcast to remaining clients on any disconnect. |
| `message_error` | `reason: "too_long"` | Sent only to sender when message exceeds 1024 bytes. Connection stays open. |

### Constraints

- Message byte limit is **1024 UTF-8 bytes** — multibyte characters (emoji, CJK) count as 2–4 bytes each.
- Nicknames are unique server-wide; server enforces this.
- No session resumption — reconnect requires a fresh `join`.
- No application-layer ping/keepalive; WebSocket-level ping/pong is handled by the transport.
- Unknown message types must be **ignored** (server may add types in future).

---

## UI states

```
CONNECTING
  → connection screen visible
  → form: URL, token, nick
  → submit triggers WebSocket open + join send

JOINING
  → spinner / disabled form
  → waiting for join_ok or join_error

JOIN_ERROR
  → inline error message ("Nickname is already taken")
  → nick field cleared and focused
  → WebSocket kept open; user submits again

CHAT
  → full chat UI visible
  → message list, input, user list panel

DISCONNECTED
  → overlay or banner: "Connection lost"
  → "Reconnect" button → returns to CONNECTING with URL/token pre-filled
```

---

## Data model

```ts
// Application state (managed by useReducer)
interface AppState {
  phase: 'connecting' | 'joining' | 'join_error' | 'chat' | 'disconnected';

  // connection config
  url: string;
  token: string;
  nick: string;

  // chat state (populated after join_ok)
  messages: ChatMessage[];
  users: string[];

  // error context
  errorReason?: string;
}

interface ChatMessage {
  id: string;           // locally generated (crypto.randomUUID or counter)
  kind: 'chat' | 'system';
  nick?: string;        // present for kind === 'chat'
  text: string;
  timestamp: number;    // Date.now()
}
```

### Actions (useReducer)

The reducer handles state transitions only — it is a pure function with no side effects. WebSocket sends happen in `useNotIRC` (the hook), not inside the reducer.

```
CONNECT_START        → phase: connecting (hook: opens WebSocket)
WS_OPEN              → phase: joining    (hook: sends { type: "join", nick })
JOIN_OK              → phase: chat, populate users from payload
JOIN_ERROR           → phase: join_error, set errorReason
INCOMING_MESSAGE     → append ChatMessage (kind: chat)
USER_JOINED          → add to users; append system message
USER_LEFT            → remove from users; append system message
MESSAGE_ERROR        → append system message (error)
WS_CLOSED            → phase: disconnected
RECONNECT            → phase: connecting, keep url/token, clear messages/users
```

---

## Component tree

```
<App>
  <ConnectionScreen>    (phase: connecting | joining | join_error)
    <ConnectionForm>
  <ChatScreen>          (phase: chat)
    <UserList>
    <MessageList>
      <MessageItem>
    <MessageInput>
  <DisconnectedBanner>  (phase: disconnected)
```

### Component ownership

| Component | Owns | Receives via props |
|---|---|---|
| `App` | `state`, `dispatch`, WebSocket hook | — |
| `ConnectionScreen` | form local state (url/token/nick fields) | `phase`, `errorReason`, `onConnect(url, token, nick)` |
| `ChatScreen` | nothing | `state.messages`, `state.users`, `state.nick`, `onSend`, `onDisconnect` |
| `MessageList` | scroll ref | `messages`, `ownNick` |
| `MessageInput` | input text (local) | `onSend`, `disabled` |
| `UserList` | nothing | `users`, `ownNick` |

### Architecture decisions

- **State**: single `useReducer` in `<App>` — no Redux, no Zustand, no Context for chat state.
- **WebSocket**: encapsulated in `src/useNotIRC.ts`; components never touch `WebSocket` directly.
- **Routing**: none — the active "page" is determined by `state.phase`.
- **CSS**: plain CSS modules (`*.module.css`) or a single global `app.css`; no Tailwind, no styled-components.
- **Reducer**: pure function — no side effects inside it. Side effects (opening/closing the socket) live in `useNotIRC`.

---

## Edge cases

| Scenario | Expected behaviour |
|---|---|
| Nick taken on first try | `join_error` shown inline; nick field cleared; WebSocket stays open |
| Nick taken on retry | Same — can retry unlimited times |
| Message > 1024 UTF-8 bytes sent | Client-side byte counter warns before send; if sent anyway, `message_error` shown as system message |
| Empty message submitted | Blocked client-side; nothing sent |
| WebSocket closes during join | Transition to `disconnected`; reconnect available |
| WebSocket closes during chat | Transition to `disconnected`; all chat state preserved on screen |
| User joins who already appears in list | Ignore (guard: only add if not present) |
| Own `user_joined` event received | Should not happen by protocol, but safe to handle: check if nick === own nick and skip |
| Rapid join/leave of same nick | Events processed in order; list remains consistent |
| Server sends unknown message type | Silently ignored |
| Long nick display | Truncate with ellipsis in user list; show full text on hover |
| @mention in message | Highlight the `@nick` span if the mentioned nick is ours |

---

## @mention convention

The server passes `@nickname` text through unchanged. The client should:
- Scan incoming `message.text` for `@<nick>` tokens.
- If a token matches the local user's own nick, render it highlighted (bold or accent colour).
- This is purely cosmetic; no notification or sound is required.

---

## Local backend

### Running locally

See `scripts/dev-backend/README.md` for full setup instructions. Quick start with Docker:

```sh
docker run --rm -e NOTIRC_TOKEN=dev -p 8080:8080 ghcr.io/thatrendle/notirc:latest
```

Health check: `GET http://localhost:8080/healthz` → `200 OK`

### Frontend config

The frontend connection form accepts any URL and token at runtime. For local development, values can be pre-filled via environment variables (copy `.env.example` to `.env.local`):

| Env var | Purpose | Local value |
|---|---|---|
| `VITE_WS_URL` | WebSocket endpoint pre-fill | `ws://localhost:8080/ws` |
| `VITE_TOKEN` | Token pre-fill | `dev` (or whatever was set on the server) |

Both variables are optional. If absent, the connection form starts with the URL field empty and the token field empty — the user fills them in manually.

### Local vs hosted differences

| | Local Docker | Workshop hosted |
|---|---|---|
| URL scheme | `ws://` | `wss://` |
| Port | `8080` | 443 (standard HTTPS/WSS) |
| Token | any string you choose | provided by facilitator |
| TLS | no | yes |

The frontend must not hard-code either URL or token. Both come from the connection form (optionally pre-filled from env vars).
