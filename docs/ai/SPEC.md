# Spec

UI states, data model, component tree, and architecture decisions. Load this when touching state logic, data model, component structure, or @mention behaviour. For wire protocol and edge cases see `PROTOCOL.md`.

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
interface AppState {
  phase: 'connecting' | 'joining' | 'join_error' | 'chat' | 'disconnected';
  url: string;
  token: string;
  nick: string;
  messages: ChatMessage[];
  users: string[];
  errorReason?: string;
}

interface ChatMessage {
  id: string;           // locally generated (crypto.randomUUID)
  kind: 'chat' | 'system';
  nick?: string;        // present for kind === 'chat'
  text: string;
  timestamp: number;    // Date.now()
}
```

### Actions (useReducer)

The reducer is a pure function — no side effects. WebSocket sends happen in `useNotIRC`, not inside the reducer.

```
CONNECT_START        → phase: connecting (hook: opens WebSocket)
WS_OPEN              → phase: joining    (hook: sends { type: "join", nick })
JOIN_OK              → phase: chat, populate users from payload
JOIN_ERROR           → phase: join_error, set errorReason
INCOMING_MESSAGE     → append ChatMessage (kind: chat)
USER_JOINED          → add to users; append system message
USER_LEFT            → remove from users; append system message
MESSAGE_ERROR        → append system message (error)
WS_CLOSED            → phase: disconnected (code 4001 → join_error/invalid_token)
RECONNECT            → phase: connecting, keep url/token, clear messages/users
```

---

## Component tree

```
<App>
  <ConnectionScreen>    (phase: connecting | joining | join_error)
  <ChatScreen>          (phase: chat)
    <UserList>
    <MessageList>
      <MessageItem>
    <MessageInput>
  <DisconnectedBanner>  (phase: disconnected)
```

| Component | Owns | Receives via props |
|---|---|---|
| `App` | `state`, `dispatch`, WebSocket hook | — |
| `ConnectionScreen` | form local state (url/token/nick) | `phase`, `errorReason`, `onConnect` |
| `ChatScreen` | nothing | `state`, `onSend`, `onDisconnect` |
| `MessageList` | scroll ref | `messages`, `ownNick` |
| `MessageInput` | input text (local) | `onSend`, `disabled` |
| `UserList` | nothing | `users`, `ownNick` |

### Architecture decisions

- **State**: single `useReducer` in `<App>` — no Redux, no Zustand, no Context.
- **WebSocket**: encapsulated in `src/useNotIRC.ts`; components never touch `WebSocket` directly.
- **Routing**: none — active "page" is determined by `state.phase`.
- **CSS**: plain CSS modules (`*.module.css`); no Tailwind, no styled-components.

---

## @mention convention

The server passes `@nickname` text through unchanged. The client:
- Scans incoming `message.text` for `@<nick>` tokens with word-boundary guards (`(?<!\w)@nick(?!\w)`).
- If a token matches the local user's own nick, renders it highlighted.
- Purely cosmetic — no notification or sound required.
