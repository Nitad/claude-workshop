# notIRC

Browser-based chat client for the [notIRC](https://github.com/ThatRendle/notirc) WebSocket server. Built with Vite + React + TypeScript.

## Quick start

```sh
npm install
npm run dev
```

Open `http://localhost:5173`. In dev mode the app starts on the chat screen with seed data pre-loaded. To reach the connection screen, click **✕ Disconnect** → **Reconnect**.

## Running the backend locally

```sh
docker run -e NOTIRC_TOKEN=dev -p 8080:8080 ghcr.io/thatrendle/notirc:latest
```

Connect at `ws://localhost:8080/ws` with token `dev`.

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run test:run` | Run unit tests once |
| `npm run lint` | Lint with ESLint |

## Key constraints

- WebSocket message limit: **1024 UTF-8 bytes**
- Nicknames are globally unique — the server rejects duplicates with `nick_taken`
- No message history — users only see messages from when they connected
- No reconnect/session resumption — a disconnect requires a full re-join

## Project structure

```
src/
  types.ts          # AppPhase, ChatMessage, AppState
  reducer.ts        # Pure state machine (appReducer + Action union)
  useNotIRC.ts      # WebSocket hook — connect, send, disconnect
  utils.ts          # getByteLength, containsMention
  devSeed.ts        # Dev-only seed state (excluded from production builds)
  components/
    ConnectionScreen   # Login form — URL, token, nick
    ChatScreen         # Two-column layout shell
    MessageList        # Scrolling message feed
    MessageItem        # Single message (chat or system)
    MessageInput       # Textarea with UTF-8 byte counter
    UserList           # Presence panel
    DisconnectedBanner # "Connection lost" overlay with reconnect
```
