import { describe, test, expect } from 'vitest';
import { appReducer, initialState } from '../reducer';
import type { AppState } from '../types';

const chatState: AppState = {
  ...initialState,
  phase: 'chat',
  url: 'ws://localhost:8080/ws',
  token: 'dev',
  nick: 'alice',
  users: ['bob'],
  messages: [],
};

describe('appReducer', () => {
  test('CONNECT_START stores credentials and resets to connecting', () => {
    const next = appReducer(chatState, { type: 'CONNECT_START', url: 'ws://x', token: 'tok', nick: 'carol' });
    expect(next.phase).toBe('connecting');
    expect(next.url).toBe('ws://x');
    expect(next.token).toBe('tok');
    expect(next.nick).toBe('carol');
    expect(next.messages).toHaveLength(0);
    expect(next.users).toHaveLength(0);
  });

  test('WS_OPEN transitions to joining', () => {
    const connecting: AppState = { ...initialState, phase: 'connecting' };
    const next = appReducer(connecting, { type: 'WS_OPEN' });
    expect(next.phase).toBe('joining');
  });

  test('JOIN_OK transitions to chat and sets users', () => {
    const joining: AppState = { ...initialState, phase: 'joining', nick: 'alice' };
    const next = appReducer(joining, { type: 'JOIN_OK', users: ['bob', 'carol'] });
    expect(next.phase).toBe('chat');
    expect(next.users).toEqual(['bob', 'carol']);
    expect(next.errorReason).toBeUndefined();
  });

  test('JOIN_ERROR transitions to join_error with reason', () => {
    const joining: AppState = { ...initialState, phase: 'joining', nick: 'alice' };
    const next = appReducer(joining, { type: 'JOIN_ERROR', reason: 'nick_taken' });
    expect(next.phase).toBe('join_error');
    expect(next.errorReason).toBe('nick_taken');
  });

  test('JOIN_OK after JOIN_ERROR transitions to chat (retry succeeded)', () => {
    const joinError: AppState = { ...initialState, phase: 'join_error', errorReason: 'nick_taken' };
    const next = appReducer(joinError, { type: 'JOIN_OK', users: [] });
    expect(next.phase).toBe('chat');
    expect(next.errorReason).toBeUndefined();
  });

  test('INCOMING_MESSAGE appends a chat message', () => {
    const next = appReducer(chatState, { type: 'INCOMING_MESSAGE', nick: 'bob', text: 'hello' });
    expect(next.messages).toHaveLength(1);
    expect(next.messages[0].kind).toBe('chat');
    expect(next.messages[0].nick).toBe('bob');
    expect(next.messages[0].text).toBe('hello');
  });

  test('USER_JOINED adds nick and appends system message', () => {
    const next = appReducer(chatState, { type: 'USER_JOINED', nick: 'carol' });
    expect(next.users).toContain('carol');
    expect(next.messages).toHaveLength(1);
    expect(next.messages[0].kind).toBe('system');
    expect(next.messages[0].text).toContain('carol');
  });

  test('USER_JOINED does not duplicate if nick already present', () => {
    const next = appReducer(chatState, { type: 'USER_JOINED', nick: 'bob' });
    expect(next.users.filter(u => u === 'bob')).toHaveLength(1);
  });

  test('USER_LEFT removes nick and appends system message', () => {
    const next = appReducer(chatState, { type: 'USER_LEFT', nick: 'bob' });
    expect(next.users).not.toContain('bob');
    expect(next.messages).toHaveLength(1);
    expect(next.messages[0].kind).toBe('system');
    expect(next.messages[0].text).toContain('bob');
  });

  test('USER_LEFT unknown nick leaves users unchanged', () => {
    const next = appReducer(chatState, { type: 'USER_LEFT', nick: 'nobody' });
    expect(next.users).toEqual(chatState.users);
  });

  test('MESSAGE_ERROR too_long shows user-friendly message', () => {
    const next = appReducer(chatState, { type: 'MESSAGE_ERROR', reason: 'too_long' });
    expect(next.phase).toBe('chat');
    expect(next.messages).toHaveLength(1);
    expect(next.messages[0].kind).toBe('system');
    expect(next.messages[0].text).toBe('Your message is too long (max 1024 bytes). Shorten it and try again.');
  });

  test('MESSAGE_ERROR unknown reason shows generic message', () => {
    const next = appReducer(chatState, { type: 'MESSAGE_ERROR', reason: 'other' });
    expect(next.messages[0].text).toBe('Message could not be sent. Please try again.');
  });

  test('WS_CLOSED from chat transitions to disconnected', () => {
    const next = appReducer(chatState, { type: 'WS_CLOSED' });
    expect(next.phase).toBe('disconnected');
  });

  test('WS_CLOSED from joining transitions to disconnected', () => {
    const joining: AppState = { ...initialState, phase: 'joining' };
    const next = appReducer(joining, { type: 'WS_CLOSED' });
    expect(next.phase).toBe('disconnected');
  });

  test('WS_CLOSED with code 4001 transitions to join_error with invalid_token', () => {
    const connecting: AppState = { ...initialState, phase: 'connecting' };
    const next = appReducer(connecting, { type: 'WS_CLOSED', code: 4001 });
    expect(next.phase).toBe('join_error');
    expect(next.errorReason).toBe('invalid_token');
  });

  test('RECONNECT from disconnected preserves url/token and clears messages/users', () => {
    const disconnected: AppState = {
      ...chatState,
      phase: 'disconnected',
      messages: [{ id: '1', kind: 'system', text: 'x', timestamp: 0 }],
    };
    const next = appReducer(disconnected, { type: 'RECONNECT' });
    expect(next.phase).toBe('connecting');
    expect(next.url).toBe(chatState.url);
    expect(next.token).toBe(chatState.token);
    expect(next.nick).toBe('');
    expect(next.messages).toHaveLength(0);
    expect(next.users).toHaveLength(0);
  });
});
