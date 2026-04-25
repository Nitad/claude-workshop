# notIRC Frontend Client

Browser-based chat client for the notIRC WebSocket server, built during the Claude Code workshop.

## Docs

Read these before writing or changing any code:

- [`docs/ai/SPEC.md`](docs/ai/SPEC.md) — WebSocket protocol, UI states, data model, component tree, edge cases
- [`docs/ai/PLAN.md`](docs/ai/PLAN.md) — implementation steps in order

Consult these specialists when their domain is relevant:

- [`docs/ai/WEBSOCKET_DOMAIN.md`](docs/ai/WEBSOCKET_DOMAIN.md) — connection lifecycle, protocol subtleties, error handling
- [`docs/ai/UI_UX.md`](docs/ai/UI_UX.md) — layout, accessibility, user-visible error messages
- [`docs/ai/QA_TESTER.md`](docs/ai/QA_TESTER.md) — what to test and how, manual smoke test checklist
- [`docs/ai/REVIEWER.md`](docs/ai/REVIEWER.md) — code review checklist and quality gate criteria

Use these when requirements or architecture need to change (not during normal implementation):

- [`docs/ai/ANALYST.md`](docs/ai/ANALYST.md) — requirements discovery; clarifying questions, user flows, scope
- [`docs/ai/ARCHITECT.md`](docs/ai/ARCHITECT.md) — technical planning; updates SPEC.md and PLAN.md when requirements change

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

## Core workflow

### One step at a time
- Only execute the next incomplete step from `docs/ai/PLAN.md`.
- Stop after completing and verifying that step.
- Do not continue automatically to the next step.

### Pre-step check
Before starting each implementation step:
- check `git status`
- read the relevant `PLAN.md` section
- mention which specialist docs are relevant
- state intended files to edit
- mention if the working tree is dirty

### Verification after every step
After each implementation step, run:
- `npm run build`
- `npm run lint` if available
- `npm run test` if available
- manual browser check if UI changed
- confirm `npm run dev` still starts when relevant

Do not continue until verification passes.

### Post-step report
After each step, report: what changed, files changed, commands run, verification result, risks/notes, next recommended step, and a suggested commit message. Also mark the completed step with ✓ in `docs/ai/PLAN.md`.

### Keep docs in sync
If implementation differs from docs, update `docs/ai/PLAN.md` and `docs/ai/SPEC.md` (if behavior/protocol/state changed). Do not silently drift from documented decisions.

### Git hygiene
- Keep changes scoped to the current PLAN step.
- Never commit secrets, `.env`, `node_modules`, `dist`, or `vendor/notIRC`.

### Dependencies
Before adding any dependency: explain why it is needed, prefer built-in/browser APIs first, keep workshop scope small.

### Review gate
After every 2–3 implementation steps, run a review using `docs/ai/REVIEWER.md` — check correctness, accessibility, security, maintainability, and scope creep.

### Test-first where useful
For pure logic (reducers, message parsing, mention detection, byte counting, WebSocket event helpers), add tests before or alongside implementation.

## Token and cost efficiency

### Before each step
- Estimate context needed: **low** (1–3 files) / **medium** (4–8 files) / **high** (9+ files).
- List which docs must be read — load specialist docs only when their domain is directly relevant.
- Prefer targeted `grep` / `find` over broad repo scans.
- Avoid spawning subagents unless the task is genuinely parallel or isolates a large context spike.
- Reuse context already in the conversation instead of re-reading files.

### During work
- Keep changes scoped to the current PLAN step — no opportunistic refactors.
- Do not rewrite large files when a targeted edit suffices.
- Skip verbose progress narration; one-sentence updates only.

### Post-step efficiency report
Append to every post-step report:

```
## Efficiency report
- Context scope: low / medium / high
- Specialist docs loaded:
- Subagents used: yes / no
- Large file reads/rewrites: yes / no
- Token risk: low / medium / high
- Suggested optimization:
```

### Context ceiling
If context usage reaches ~70%, **stop work**, emit a short handoff summary (current step, files changed, next step, open risks), and recommend starting a fresh session before continuing.
