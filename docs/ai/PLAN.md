# Plan

Practical implementation steps in order. Each step is a self-contained unit of work that can be committed independently.

---

## Step 1 — Scaffold the project ✓

- `npm create vite@latest . -- --template react-ts`
- Delete the Vite boilerplate (App.css, assets/, counter, etc.)
- Add a minimal CSS reset (e.g., `*, *::before, *::after { box-sizing: border-box }`, reset margins)
- Verify `npm run dev` renders a blank page without errors

Outcome: clean Vite + React + TypeScript project.

---

## Step 2 — Local backend setup ✓

- Add `vendor/` to `.gitignore` (local backend clone, not committed)
- Create `scripts/dev-backend/README.md` with clone and run instructions
- Add `.env.example` with `VITE_WS_URL` and `VITE_TOKEN` placeholders
- Add "Local Backend" section to `docs/ai/SPEC.md`

Outcome: any developer can run the backend locally and connect the frontend to it without touching the live server.

---

## Step 3 — Define types and the state machine

Create `src/types.ts`:
- `AppPhase` union type
- `ChatMessage` interface
- `AppState` interface

Create `src/reducer.ts`:
- `Action` discriminated union
- `appReducer(state, action)` function covering all transitions from `SPEC.md`

No UI yet — verify with a unit test or TypeScript compilation only.

Outcome: the full state machine exists and type-checks.

---

## Step 4 — WebSocket hook

Create `src/useNotIRC.ts`:
- Accepts `{ url, token, nick }` (passed in when user submits the form)
- Opens a WebSocket to `${url}?token=${token}`
- On `open`: sends `{ type: "join", nick }`
- Parses incoming JSON; dispatches actions to the reducer
- Returns `{ state, sendMessage }` (or exposes dispatch directly)
- Cleans up the socket on unmount

Keep the hook isolated from React rendering — it should be testable with a mock WebSocket.

Outcome: WebSocket lifecycle wired to the reducer.

---

## Step 5 — Connection screen

Create `src/components/ConnectionScreen.tsx`:
- Form fields: Server URL (default `ws://localhost:8080/ws`), Token, Nickname
- Disabled / spinner state while `phase === 'joining'`
- Inline error when `phase === 'join_error'` (clear nick field, re-focus)
- Submit calls a callback that triggers `CONNECT_START`

Outcome: user can fill in credentials and attempt to connect.

---

## Step 6 — Message list

Create `src/components/MessageList.tsx` and `MessageItem.tsx`:
- Renders `state.messages` in order
- `kind === 'chat'`: show `<nick>: <text>` — own messages right-aligned or bold nick
- `kind === 'system'`: show dimmed italic text (e.g. "alice joined", "bob left")
- Auto-scrolls to the bottom on new messages (use `useEffect` + a ref on the bottom element)
- Highlight `@ownNick` spans in chat messages

Outcome: messages render correctly for all three kinds.

---

## Step 7 — Message input

Create `src/components/MessageInput.tsx`:
- Textarea or `<input type="text">`
- Shows byte count vs 1024 limit (UTF-8 bytes via `new TextEncoder().encode(text).length`)
- Turns red / disables Send when over limit
- Enter key (without Shift) submits; Shift+Enter inserts newline if using textarea
- Clears on successful send; does **not** clear on `message_error`
- Disabled when `phase !== 'chat'`

Outcome: user can type and send messages with live byte counter.

---

## Step 8 — User list

Create `src/components/UserList.tsx`:
- Lists `state.users` alphabetically
- Own nick shown with a marker (e.g. "you" badge or bold)
- Long nicks truncated with CSS `text-overflow: ellipsis`

Outcome: presence panel showing who is currently connected.

---

## Step 9 — Chat screen layout

Create `src/components/ChatScreen.tsx`:
- Compose `UserList` + `MessageList` + `MessageInput` into a two-column layout
- Left column: user list (fixed width ~180px)
- Right column: message list (flex-grow) + input pinned to bottom
- Header bar: channel name, own nick, disconnect button (closes WS and goes to `disconnected`)

Outcome: full chat screen assembled and usable.

---

## Step 10 — Disconnect banner / reconnect

Add a `DisconnectedBanner` or overlay component:
- Shown when `phase === 'disconnected'`
- Message: "Connection lost"
- "Reconnect" button dispatches `RECONNECT` → pre-fills URL + token on connection screen

Outcome: users can recover from unexpected disconnects.

---

## Step 11 — Polish and workshop hardening

- Set page `<title>` to "notIRC"
- Add a `<meta name="viewport">` for basic mobile usability
- Keyboard accessibility: all interactive elements reachable via Tab; Enter/Space on buttons
- Focus management: after `join_error`, focus returns to nick field automatically
- Test against the live server with two browser tabs to verify presence events
- Test edge cases from `SPEC.md` (nick collision, overlong message, rapid disconnect)

Outcome: app is ready for the workshop demo.

---

## Stretch goals (if time allows)

- Reconnect with exponential back-off (auto-retry up to 3×)
- Sound or browser notification on `@mention`
- Dark / light mode toggle
- Emoji picker or basic emoji shortcode expansion (`:smile:` → 😊)
- Message timestamps shown on hover
