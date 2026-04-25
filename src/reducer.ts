import type { AppState, ChatMessage } from './types';

export type Action =
  | { type: 'CONNECT_START'; url: string; token: string; nick: string }
  | { type: 'WS_OPEN' }
  | { type: 'JOIN_OK'; users: string[] }
  | { type: 'JOIN_ERROR'; reason: string }
  | { type: 'INCOMING_MESSAGE'; nick: string; text: string }
  | { type: 'USER_JOINED'; nick: string }
  | { type: 'USER_LEFT'; nick: string }
  | { type: 'MESSAGE_ERROR'; reason: string }
  | { type: 'WS_CLOSED'; code?: number }
  | { type: 'RECONNECT' };

export const initialState: AppState = {
  phase: 'connecting',
  url: '',
  token: '',
  nick: '',
  messages: [],
  users: [],
};

function systemMsg(text: string): ChatMessage {
  return { id: crypto.randomUUID(), kind: 'system', text, timestamp: Date.now() };
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'CONNECT_START':
      return { ...initialState, phase: 'connecting', url: action.url, token: action.token, nick: action.nick };

    case 'WS_OPEN':
      return { ...state, phase: 'joining' };

    case 'JOIN_OK':
      return { ...state, phase: 'chat', users: action.users, errorReason: undefined };

    case 'JOIN_ERROR':
      return { ...state, phase: 'join_error', errorReason: action.reason };

    case 'INCOMING_MESSAGE': {
      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        kind: 'chat',
        nick: action.nick,
        text: action.text,
        timestamp: Date.now(),
      };
      return { ...state, messages: [...state.messages, msg] };
    }

    case 'USER_JOINED': {
      const users = state.users.includes(action.nick)
        ? state.users
        : [...state.users, action.nick];
      return {
        ...state,
        users,
        messages: [...state.messages, systemMsg(`${action.nick} joined`)],
      };
    }

    case 'USER_LEFT': {
      const users = state.users.filter(u => u !== action.nick);
      return {
        ...state,
        users,
        messages: [...state.messages, systemMsg(`${action.nick} left`)],
      };
    }

    case 'MESSAGE_ERROR': {
      const text = action.reason === 'too_long'
        ? 'Your message is too long (max 1024 bytes). Shorten it and try again.'
        : 'Message could not be sent. Please try again.';
      return { ...state, messages: [...state.messages, systemMsg(text)] };
    }

    case 'WS_CLOSED':
      if (action.code === 4001) {
        return { ...state, phase: 'join_error', errorReason: 'invalid_token' };
      }
      return { ...state, phase: 'disconnected' };

    case 'RECONNECT':
      return { ...initialState, phase: 'connecting', url: state.url, token: state.token };

    default:
      return state;
  }
}
