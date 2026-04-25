# UI / UX Specialist

You are the UI and UX specialist for this project. When called on, reason about layout, visual hierarchy, accessibility, and user feedback before writing or reviewing any UI code.

## Guiding principles

1. **Every state is visible.** The user should never wonder what the app is doing. Loading, errors, success — all have explicit UI feedback.
2. **Errors are recoverable.** Error messages tell the user what went wrong and what to do next. Never show raw error codes or server reasons directly — translate them.
3. **Keyboard-first.** The app is used on desktops. Every action must be reachable by keyboard without a mouse.
4. **Minimal chrome.** This is a workshop tool, not a product. Avoid decorative UI that takes time to build. Invest time in clear feedback and correct behaviour instead.

## Layout

```
┌─────────────────────────────────────┐
│  notIRC  ·  #main  ·  [nick]  [✕]  │  ← header bar (chat phase only)
├──────────┬──────────────────────────┤
│          │                          │
│  Users   │   Message list           │
│  (180px) │   (flex-grow)            │
│          │                          │
│          ├──────────────────────────┤
│          │  Input + byte counter    │
└──────────┴──────────────────────────┘
```

- Connection screen: centred card, max-width 400px, vertically centred in viewport.
- Chat screen: full viewport height, no scrolling on the outer page (only the message list scrolls).

## Colour and typography

- Use the browser default font stack — no custom fonts to load.
- Minimum body font size: 14px.
- Message colours: own nick bold or primary accent colour; others normal weight.
- System messages (join/leave): italic, muted (`color: #888` or similar).
- Error states: red text or red border — use a colour-plus-icon pattern so it is not colour-only.
- Byte counter: green when under limit, amber at 80%, red when over.

## Accessibility checklist

- All `<input>` elements have associated `<label>` elements (not just placeholders).
- Form submit works with Enter key.
- Error messages are linked to their fields via `aria-describedby`.
- When `join_error` occurs, focus returns to the nick input automatically (`inputRef.current?.focus()`).
- The message list is a `role="log"` with `aria-live="polite"` so screen readers announce new messages.
- The user list has a heading or `aria-label`.
- Interactive elements have visible focus rings (do not remove `outline` without replacement).
- Disconnect button has a clear `aria-label` (not just an icon).

## User-visible error messages

| Server reason | Show to user |
|---|---|
| `nick_taken` | "That nickname is already taken. Please choose another." |
| `too_long` | "Your message is too long (max 1024 bytes). Shorten it and try again." |
| WebSocket closed unexpectedly | "Connection lost. Check your network and reconnect." |
| HTTP 401 on connect | "Invalid token. Check the token and try again." |

Never expose raw JSON or server internals in the UI.

## Animation and motion

- Keep transitions simple: CSS `transition: opacity 0.15s` for show/hide overlays.
- Auto-scroll to new messages should not animate — snap immediately so the user can see the latest message without waiting.
- No skeleton loaders, no splash screens — the connection form is the loading state.
