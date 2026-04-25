# Protocol

Wire format, constraints, edge cases, and local backend setup. Load this when touching the WebSocket hook, message parsing, connection lifecycle, or error handling.

---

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

### Local vs hosted differences

| | Local Docker | Workshop hosted |
|---|---|---|
| URL scheme | `ws://` | `wss://` |
| Port | `8080` | 443 (standard HTTPS/WSS) |
| Token | any string you choose | provided by facilitator |
| TLS | no | yes |
