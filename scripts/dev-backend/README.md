# Local Backend Setup

The notIRC server is a separate Go repository. It is **not** committed to this repo. Clone it locally into `vendor/notIRC/` (which is gitignored) for development and testing.

---

## 1. Clone the backend

```sh
git clone https://github.com/ThatRendle/notIRC vendor/notIRC
```

---

## 2. Run the backend

### Option A — Docker (recommended, no Go toolchain required)

```sh
docker run --rm -e NOTIRC_TOKEN=dev -p 8080:8080 ghcr.io/thatrendle/notirc:latest
```

Or pin to a specific release:

```sh
docker run --rm -e NOTIRC_TOKEN=dev -p 8080:8080 ghcr.io/thatrendle/notirc:v1.0.0
```

### Option B — Docker Compose (from the cloned repo)

```sh
cd vendor/notIRC
NOTIRC_TOKEN=dev docker compose up
```

### Option C — Go directly (requires Go; see `vendor/notIRC/go.mod` for version)

```sh
cd vendor/notIRC
NOTIRC_TOKEN=dev PORT=8080 go run .
```

---

## 3. Verify it is running

```sh
curl http://localhost:8080/healthz
# → 200 OK
```

---

## 4. Connect the frontend

Once the server is running, start the Vite dev server in the project root:

```sh
npm run dev
```

On the connection screen use:

| Field | Value |
|---|---|
| Server URL | `ws://localhost:8080/ws` |
| Token | `dev` (or whatever value you passed to `NOTIRC_TOKEN`) |
| Nickname | any unique name |

Copy `.env.example` to `.env.local` and fill in the values to have the form pre-filled automatically (see `.env.example`).

---

## Notes

- The token is a shared secret — any string works for local dev. Use the same value in both the Docker command and the frontend connection form.
- The server binds to port `8080` by default. Change with `PORT=<n>`.
- The workshop's hosted server uses `wss://` (TLS). Local Docker uses `ws://` (no TLS). The frontend connection form accepts either.
- The server holds no message history. Every client connection starts fresh.
