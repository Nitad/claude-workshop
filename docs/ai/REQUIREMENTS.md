# Requirements

## Goal

Build a browser-based chat client that connects to a shared notIRC WebSocket server. Multiple workshop participants connect to the same server and channel. The client must be usable by anyone at the workshop without installing anything beyond opening a URL.

## User goals

1. Connect to the server with a chosen nickname.
2. Read messages from everyone in the channel in real time.
3. Send messages that others can read immediately.
4. Know who else is currently in the channel.
5. Recover gracefully from errors (taken nickname, overlong message, dropped connection).

## Core flows

### Connect flow
1. User opens the app and sees a connection screen.
2. User enters the server WebSocket URL, the shared API token, and a desired nickname.
3. App opens the WebSocket and sends a `join` message.
4. On `join_ok`: app transitions to the chat screen.
5. On `join_error` (nick taken): app shows an inline error and lets the user pick a different nickname. The WebSocket stays open so the user can retry without reconnecting.

### Chat flow
1. Incoming `message` events are appended to the message list in order.
2. User types text and presses Enter (or taps Send).
3. App validates the message is non-empty and ≤ 1024 UTF-8 bytes before sending.
4. On `message_error` from server: app shows an inline warning; the input is not cleared.
5. Own messages are visually distinguished from others'.

### Presence flow
1. On `join_ok`: user list is initialised from the `users` array.
2. On `user_joined`: nick is added to the user list; a system message appears in the chat.
3. On `user_left`: nick is removed from the user list; a system message appears in the chat.

### Disconnect flow
1. If the WebSocket closes unexpectedly, the app shows a reconnect prompt.
2. Clicking reconnect returns the user to the connection screen (pre-filled with the last URL and token; nickname field is empty so the user picks fresh).

## Acceptance criteria

- [ ] User can connect to a live notIRC server using URL + token + nickname.
- [ ] Nickname collision shows an error and lets the user retry without refreshing.
- [ ] Incoming messages appear in real time for all clients.
- [ ] Own messages are visually distinct.
- [ ] User list updates when people join or leave.
- [ ] System messages appear for join/leave events.
- [ ] Sending a message > 1024 UTF-8 bytes is blocked client-side with a character counter or warning.
- [ ] Server-side `message_error` is shown inline without disconnecting.
- [ ] Unexpected disconnect shows a user-visible error with a reconnect option.
- [ ] The app is usable on a modern desktop browser (Chrome/Firefox/Safari) without installation.

## Out of scope (workshop constraint)

- Multiple rooms or channels
- Message history / scroll-back
- File or image sharing
- Authentication beyond the shared token
- Push notifications
- Mobile-optimised layout (nice to have but not required)
- Persistence (localStorage, etc.)
