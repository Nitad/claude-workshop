import { describe, test, expect, vi } from 'vitest';
import { handleWsMessage, createConnection } from '../useNotIRC';

class MockWebSocket {
  readyState = 1; // OPEN
  sent: string[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onclose: ((e: { code: number }) => void) | null = null;

  send(data: string) { this.sent.push(data); }
  close() {}
}

describe('handleWsMessage', () => {
  test('join_ok dispatches JOIN_OK with users', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'join_ok', users: ['bob', 'carol'] }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'JOIN_OK', users: ['bob', 'carol'] });
  });

  test('join_ok with missing users defaults to empty array', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'join_ok' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'JOIN_OK', users: [] });
  });

  test('join_error dispatches JOIN_ERROR with reason', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'join_error', reason: 'nick_taken' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'JOIN_ERROR', reason: 'nick_taken' });
  });

  test('message dispatches INCOMING_MESSAGE', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'message', nick: 'bob', text: 'hello' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'INCOMING_MESSAGE', nick: 'bob', text: 'hello' });
  });

  test('user_joined dispatches USER_JOINED', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'user_joined', nick: 'carol' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'USER_JOINED', nick: 'carol' });
  });

  test('user_left dispatches USER_LEFT', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'user_left', nick: 'carol' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'USER_LEFT', nick: 'carol' });
  });

  test('message_error dispatches MESSAGE_ERROR', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'message_error', reason: 'too_long' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'MESSAGE_ERROR', reason: 'too_long' });
  });

  test('malformed JSON is ignored', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, 'not json {{{');
    expect(dispatch).not.toHaveBeenCalled();
  });

  test('missing type field is ignored', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ data: 'no type here' }));
    expect(dispatch).not.toHaveBeenCalled();
  });

  test('unknown type is ignored', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, JSON.stringify({ type: 'future_feature', payload: 42 }));
    expect(dispatch).not.toHaveBeenCalled();
  });

  test('null JSON is ignored', () => {
    const dispatch = vi.fn();
    handleWsMessage(dispatch, 'null');
    expect(dispatch).not.toHaveBeenCalled();
  });
});

describe('createConnection', () => {
  test('opens WebSocket with token encoded in URL', () => {
    const dispatch = vi.fn();
    let capturedUrl = '';
    const mockWs = new MockWebSocket();
    createConnection(dispatch, 'ws://localhost:8080/ws', 'dev token', 'alice', (url) => {
      capturedUrl = url;
      return mockWs;
    });
    expect(capturedUrl).toBe('ws://localhost:8080/ws?token=dev%20token');
  });

  test('onopen sends join message and dispatches WS_OPEN', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    mockWs.onopen!();
    expect(mockWs.sent).toHaveLength(1);
    expect(JSON.parse(mockWs.sent[0])).toEqual({ type: 'join', nick: 'alice' });
    expect(dispatch).toHaveBeenCalledWith({ type: 'WS_OPEN' });
  });

  test('onmessage parses and dispatches server messages', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    mockWs.onmessage!({ data: JSON.stringify({ type: 'join_ok', users: ['bob'] }) });
    expect(dispatch).toHaveBeenCalledWith({ type: 'JOIN_OK', users: ['bob'] });
  });

  test('onclose dispatches WS_CLOSED with close code', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    mockWs.onclose!({ code: 1006 });
    expect(dispatch).toHaveBeenCalledWith({ type: 'WS_CLOSED', code: 1006 });
  });

  test('cleanup nulls all handlers and closes socket', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    const closeSpy = vi.spyOn(mockWs, 'close');
    const conn = createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    conn.cleanup();
    expect(mockWs.onopen).toBeNull();
    expect(mockWs.onmessage).toBeNull();
    expect(mockWs.onerror).toBeNull();
    expect(mockWs.onclose).toBeNull();
    expect(closeSpy).toHaveBeenCalled();
  });

  test('cleanup prevents stale dispatches after close', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    const conn = createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    conn.cleanup();
    dispatch.mockClear();
    // simulate close event arriving after cleanup
    mockWs.onclose?.({ code: 1006 });
    expect(dispatch).not.toHaveBeenCalled();
  });

  test('send delivers message JSON when readyState is OPEN', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    const conn = createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    conn.send('hello world');
    expect(mockWs.sent).toHaveLength(1);
    expect(JSON.parse(mockWs.sent[0])).toEqual({ type: 'message', text: 'hello world' });
  });

  test('send does nothing when readyState is not OPEN', () => {
    const dispatch = vi.fn();
    const mockWs = new MockWebSocket();
    mockWs.readyState = 3; // CLOSED
    const conn = createConnection(dispatch, 'ws://x', 'tok', 'alice', () => mockWs);
    conn.send('hello');
    expect(mockWs.sent).toHaveLength(0);
  });
});
