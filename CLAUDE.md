# notIRC Frontend Client

Browser-based chat client for the notIRC WebSocket server, built during the Claude Code workshop.

## Docs

Read these before writing or changing any code:

- [`docs/ai/REQUIREMENTS.md`](docs/ai/REQUIREMENTS.md) — what the app must do and acceptance criteria
- [`docs/ai/SPEC.md`](docs/ai/SPEC.md) — WebSocket protocol, UI states, data model, edge cases
- [`docs/ai/PLAN.md`](docs/ai/PLAN.md) — implementation steps in order

Consult these specialists when their domain is relevant:

- [`docs/ai/FRONTEND_ARCHITECT.md`](docs/ai/FRONTEND_ARCHITECT.md) — component structure, state machine, hook design
- [`docs/ai/WEBSOCKET_DOMAIN.md`](docs/ai/WEBSOCKET_DOMAIN.md) — connection lifecycle, protocol subtleties, error handling
- [`docs/ai/UI_UX.md`](docs/ai/UI_UX.md) — layout, accessibility, user-visible error messages
- [`docs/ai/QA_TESTER.md`](docs/ai/QA_TESTER.md) — what to test and how, manual smoke test checklist
- [`docs/ai/REVIEWER.md`](docs/ai/REVIEWER.md) — code review checklist and quality gate criteria

## Tech stack

- Vite + React + TypeScript
- No UI component library — plain CSS modules or a small CSS reset
- No Redux or other global state — React `useReducer` is enough

## Dev server

```sh
npm run dev
```

The app expects the server URL and token to be entered by the user at runtime (connection screen). For local development, run the notIRC server with Docker:

```sh
docker run -e NOTIRC_TOKEN=dev -p 8080:8080 ghcr.io/thatrendle/notirc:latest
```

Then connect to `ws://localhost:8080/ws` with token `dev`.

## Key constraints to keep in mind

- The WebSocket message size limit is **1024 UTF-8 bytes** (byte count, not character count).
- Nicknames are globally unique on the server — the UI must handle `nick_taken` gracefully.
- There is no message history — users only see messages from when they connected.
- There is no reconnect/session resumption — a disconnect requires a full re-join.
