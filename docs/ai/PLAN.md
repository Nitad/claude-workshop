# Plan

Practical implementation steps in order. Each step is a self-contained unit of work that can be committed independently.

---

## Step 1 — Scaffold the project ✓

- `npm create vite@latest . -- --template react-ts`
- Delete the Vite boilerplate (App.css, assets/, counter, etc.)
- Add a minimal CSS reset (e.g., `*, *::before, *::after { box-sizing: border-box }`, reset margins)
- Verify `npm run dev` renders a blank page without errors

Outcome: clean Vite + React + TypeScript project.

**Verification:**
- `npm run build` passes
- `npm run dev` renders a blank page without console errors

---

## Step 2 — Local backend setup ✓

- Add `vendor/` to `.gitignore` (local backend clone, not committed)
- Create `scripts/dev-backend/README.md` with clone and run instructions
- Add `.env.example` with `VITE_WS_URL` and `VITE_TOKEN` placeholders
- Add "Local Backend" section to `docs/ai/SPEC.md`

Outcome: any developer can run the backend locally and connect the frontend to it without touching the live server.

**Verification:**
- `npm run build` passes
- `.gitignore` includes `vendor/`
- `scripts/dev-backend/README.md` exists with runnable instructions

---

## Step 3 — Define types, state machine, and utilities ✓

Specialist docs: `FRONTEND_ARCHITECT.md`, `WEBSOCKET_DOMAIN.md`

Create `src/types.ts`:
- `AppPhase` union type
- `ChatMessage` interface
- `AppState` interface

Create `src/reducer.ts`:
- `Action` discriminated union
- `appReducer(state, action)` function covering all transitions from `SPEC.md`

Create `src/utils.ts`:
- `getByteLength(text: string): number` — UTF-8 byte length via `new TextEncoder().encode(text).length`
- `containsMention(text: string, nick: string): boolean` — checks for `@nick` with word-boundary semantics

Tests live in `src/__tests__/`. Vitest is already installed (`npm run test:run`).

Write `src/__tests__/reducer.test.ts` covering all actions from `QA_TESTER.md`.
Write `src/__tests__/utils.test.ts` covering all cases from `QA_TESTER.md`.

No UI yet.

Outcome: the full state machine and shared utilities exist, type-check, and pass unit tests.

**Verification:**
- `tsc --noEmit` passes with no type errors
- `npm run test:run` passes (all reducer and utility test cases green)

---

## Step 4 — WebSocket hook ✓

Specialist docs: `WEBSOCKET_DOMAIN.md`, `FRONTEND_ARCHITECT.md`

Create `src/useNotIRC.ts`:
- Accepts `{ url, token, nick }` (passed in when user submits the form)
- Opens a WebSocket to `${url}?token=${token}`
- On `open`: sends `{ type: "join", nick }`
- Parses incoming JSON; dispatches actions to the reducer
- Returns `{ state, sendMessage }` (or exposes dispatch directly)
- Cleans up the socket on unmount

Keep the hook isolated from React rendering — it should be testable with a mock WebSocket.

Outcome: WebSocket lifecycle wired to the reducer.

**Verification:**
- `npm run build` passes with no type errors
- Unit tests for the hook (using a mock WebSocket) pass: open→join sent, message parsing, cleanup on unmount
- **Review gate:** apply `REVIEWER.md` to Steps 3–4 before proceeding

---

## Step 5 — Connection screen + App wire-up ✓

Specialist docs: `UI_UX.md`, `FRONTEND_ARCHITECT.md`

Create `src/components/ConnectionScreen.tsx`:
- Form fields: Server URL (default `ws://localhost:8080/ws`), Token, Nickname
- Disabled / spinner state while `phase === 'joining'`
- Inline error when `phase === 'join_error'` (clear nick field, re-focus)
- Submit calls a callback that triggers `CONNECT_START`

Update `src/App.tsx` to wire up the hook and render the right screen based on `state.phase`:
- `useNotIRC()` called at the root
- `phase === 'connecting' | 'joining' | 'join_error'` → `<ConnectionScreen>`
- `phase === 'chat'` → placeholder `<div>chat screen (coming soon)</div>`
- `phase === 'disconnected'` → placeholder `<div>disconnected</div>`

This makes every subsequent component step immediately visible in the browser.

Outcome: user can fill in credentials and attempt to connect; App.tsx is wired for all remaining steps.

**Verification:**
- `npm run build` passes
- `npm run dev`: connection form is visible; submit triggers loading state; `join_error` shows inline error with focus on nick field; successful join shows the chat placeholder

---

## Step 6 — Message list ✓

Specialist docs: `UI_UX.md`, `FRONTEND_ARCHITECT.md`

Create `src/components/MessageList.tsx` and `MessageItem.tsx`:
- Renders `state.messages` in order
- `kind === 'chat'`: show `<nick>: <text>` — own messages right-aligned or bold nick
- `kind === 'system'`: show dimmed italic text (e.g. "alice joined", "bob left")
- Auto-scrolls to the bottom on new messages (use `useEffect` + a ref on the bottom element)
- Highlight `@ownNick` spans in chat messages

Outcome: messages render correctly for all three kinds.

**Verification:**
- `npm run build` passes
- Manual browser check: all three message kinds render correctly; list auto-scrolls on new messages; `@ownNick` highlights

---

## Step 7 — Message input ✓

Specialist docs: `UI_UX.md`, `WEBSOCKET_DOMAIN.md`

Create `src/components/MessageInput.tsx`:
- Textarea or `<input type="text">`
- Shows byte count vs 1024 limit (UTF-8 bytes via `new TextEncoder().encode(text).length`)
- Turns red / disables Send when over limit
- Enter key (without Shift) submits; Shift+Enter inserts newline if using textarea
- Clears on successful send; does **not** clear on `message_error`
- Disabled when `phase !== 'chat'`

Outcome: user can type and send messages with live byte counter.

**Verification:**
- `npm run build` passes
- Unit test: byte counter uses UTF-8 byte length, not character count
- Manual browser check: counter updates live, send disables at >1024 bytes, Enter submits, Shift+Enter adds newline
- **Review gate:** apply `REVIEWER.md` to Steps 5–7 before proceeding

---

## Step 8 — User list ✓

Specialist docs: `UI_UX.md`, `FRONTEND_ARCHITECT.md`

Create `src/components/UserList.tsx`:
- Lists `state.users` alphabetically
- Own nick shown with a marker (e.g. "you" badge or bold)
- Long nicks truncated with CSS `text-overflow: ellipsis`

Outcome: presence panel showing who is currently connected.

**Verification:**
- `npm run build` passes
- Manual browser check: users appear in alphabetical order, own nick is marked, long nicks truncate

---

## Step 9 — Chat screen layout ✓

Specialist docs: `UI_UX.md`, `FRONTEND_ARCHITECT.md`

Create `src/components/ChatScreen.tsx`:
- Compose `UserList` + `MessageList` + `MessageInput` into a two-column layout
- Left column: user list (fixed width ~180px)
- Right column: message list (flex-grow) + input pinned to bottom
- Header bar: channel name, own nick, disconnect button (closes WS and goes to `disconnected`)

Outcome: full chat screen assembled and usable.

**Verification:**
- `npm run build` passes
- Manual browser check: two-column layout renders correctly, disconnect button works, layout holds on window resize

---

## Step 10 — Disconnect banner / reconnect ✓

Specialist docs: `WEBSOCKET_DOMAIN.md`, `UI_UX.md`

Add a `DisconnectedBanner` or overlay component:
- Shown when `phase === 'disconnected'`
- Message: "Connection lost"
- "Reconnect" button dispatches `RECONNECT` → pre-fills URL + token on connection screen

Outcome: users can recover from unexpected disconnects.

**Verification:**
- `npm run build` passes
- Manual browser check: kill the backend Docker container mid-session; banner appears; reconnect button pre-fills form
- **Review gate:** apply `REVIEWER.md` to Steps 8–10 before proceeding

---

## Step 11 — Polish and workshop hardening ✓

Specialist docs: `UI_UX.md`, `QA_TESTER.md`

- Set page `<title>` to "notIRC"
- Add a `<meta name="viewport">` for basic mobile usability
- Keyboard accessibility: all interactive elements reachable via Tab; Enter/Space on buttons
- Focus management: after `join_error`, focus returns to nick field automatically
- Test against the live server with two browser tabs to verify presence events
- Test edge cases from `SPEC.md` (nick collision, overlong message, rapid disconnect)

Outcome: app is ready for the workshop demo.

**Verification:**
- `npm run build` passes
- Full manual smoke test from `QA_TESTER.md`
- Two-tab test: presence events appear in both tabs
- All edge cases from `SPEC.md` handled without crashes

---

## Stretch goals (if time allows)

- Reconnect with exponential back-off (auto-retry up to 3×)
- Sound or browser notification on `@mention`
- Dark / light mode toggle
- Emoji picker or basic emoji shortcode expansion (`:smile:` → 😊)
- Message timestamps shown on hover
