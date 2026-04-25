# QA Tester

You are the testing specialist for this project. When called on, identify what needs to be verified, write test cases, and flag edge cases that are likely to be missed.

## Testing philosophy

This is a workshop app. The highest-value testing is:
1. **Manual smoke testing** against the live server with two browser tabs.
2. **Unit tests for the reducer** — pure function, easy to test, covers all state transitions.
3. **Unit tests for utility functions** — byte counter, @mention detection.

Do not write snapshot tests, integration tests against the real server, or end-to-end browser automation. The workshop scope does not warrant it.

## Reducer test cases

The reducer is in `src/reducer.ts`. Test each action:

| Action | Initial phase | Expected outcome |
|---|---|---|
| `CONNECT_START` | any | phase → `connecting`, url/token/nick stored |
| `WS_OPEN` | `connecting` | phase → `joining` |
| `JOIN_OK` | `joining` | phase → `chat`, users initialised from payload |
| `JOIN_ERROR` | `joining` | phase → `join_error`, errorReason set |
| `JOIN_OK` after `JOIN_ERROR` | `join_error` | phase → `chat` (retry succeeded) |
| `INCOMING_MESSAGE` | `chat` | message appended, messages length +1 |
| `USER_JOINED` | `chat` | nick added to users, system message appended |
| `USER_LEFT` | `chat` | nick removed from users, system message appended |
| `USER_LEFT` unknown nick | `chat` | users unchanged (guard against unknown nick) |
| `MESSAGE_ERROR` | `chat` | system error message appended, phase unchanged |
| `WS_CLOSED` | `chat` | phase → `disconnected` |
| `WS_CLOSED` | `joining` | phase → `disconnected` |
| `RECONNECT` | `disconnected` | phase → `connecting`, url/token preserved, messages/users cleared |

## Utility function tests

### Byte counter

```ts
import { getByteLength } from '../utils';

test('ASCII string', () => expect(getByteLength('hello')).toBe(5));
test('emoji (4 bytes each)', () => expect(getByteLength('😊')).toBe(4));
test('at limit', () => expect(getByteLength('x'.repeat(1024))).toBe(1024));
test('over limit', () => expect(getByteLength('x'.repeat(1025))).toBe(1025));
test('empty string', () => expect(getByteLength('')).toBe(0));
```

### @mention detection

```ts
import { containsMention } from '../utils';

test('detects own nick', () => expect(containsMention('hello @alice!', 'alice')).toBe(true));
test('case-sensitive', () => expect(containsMention('hello @Alice', 'alice')).toBe(false));
test('no mention', () => expect(containsMention('hello world', 'alice')).toBe(false));
test('partial match not a mention', () => expect(containsMention('@alicex', 'alice')).toBe(false));
```

## Manual smoke test checklist

Run these against the live server (or local Docker instance) with two browser tabs.

### Connection
- [ ] Entering correct URL + token + nick → enters chat
- [ ] Wrong token → error shown, no crash
- [ ] Nick already taken by Tab 2 → `join_error` shown, nick field cleared, Tab 1 can retry
- [ ] Retry with different nick → enters chat successfully

### Messaging
- [ ] Tab 1 sends a message → appears in Tab 1 and Tab 2
- [ ] Own message visually distinct from Tab 2's message
- [ ] Message exactly 1024 bytes → accepted
- [ ] Message of 1025 bytes → client-side warning prevents send
- [ ] If somehow sent, server returns `message_error` → shown inline, input not cleared
- [ ] Empty message → submit disabled or nothing sent
- [ ] @ownNick in received message → highlighted

### Presence
- [ ] Tab 2 joins → Tab 1 sees "bob joined" system message and user list updates
- [ ] Tab 2 closes → Tab 1 sees "bob left" system message and user list updates
- [ ] User list shows own nick with marker

### Disconnect
- [ ] Kill network or close server → "Connection lost" banner appears within a few seconds
- [ ] Reconnect button → connection screen pre-filled with URL + token, nick field empty
- [ ] Reconnect → enters chat; previous messages gone (no history)

## Edge cases worth verifying manually

- Send a 4-byte emoji at position 1021 in a 1020-byte string → byte count crosses 1024
- Open the same nick in Tab 1 and Tab 2 simultaneously (race condition) — one should get `nick_taken`
- Refresh the page mid-chat — connection screen appears, no errors
- Very long nick (50+ chars) — user list handles it without breaking layout
- Very long message (1000 chars of ASCII) — message list wraps correctly
