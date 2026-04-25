import { useReducer, useRef, useEffect } from 'react';
import { appReducer, initialState } from './reducer';
import type { Action } from './reducer';
import { devSeed } from './devSeed';

export function handleWsMessage(dispatch: (a: Action) => void, data: string): void {
  let msg: unknown;
  try {
    msg = JSON.parse(data);
  } catch {
    return;
  }
  if (typeof msg !== 'object' || msg === null || !('type' in msg)) return;

  const m = msg as Record<string, unknown>;
  switch (m.type) {
    case 'join_ok':
      dispatch({ type: 'JOIN_OK', users: Array.isArray(m.users) ? (m.users as string[]) : [] });
      break;
    case 'join_error':
      dispatch({ type: 'JOIN_ERROR', reason: typeof m.reason === 'string' ? m.reason : 'unknown' });
      break;
    case 'message':
      dispatch({
        type: 'INCOMING_MESSAGE',
        nick: typeof m.nick === 'string' ? m.nick : '',
        text: typeof m.text === 'string' ? m.text : '',
      });
      break;
    case 'user_joined':
      dispatch({ type: 'USER_JOINED', nick: typeof m.nick === 'string' ? m.nick : '' });
      break;
    case 'user_left':
      dispatch({ type: 'USER_LEFT', nick: typeof m.nick === 'string' ? m.nick : '' });
      break;
    case 'message_error':
      dispatch({ type: 'MESSAGE_ERROR', reason: typeof m.reason === 'string' ? m.reason : 'unknown' });
      break;
    default:
      break;
  }
}

interface WsConnection {
  readyState: number;
  send(data: string): void;
  close(): void;
  onopen: (() => void) | null;
  onmessage: ((e: { data: string }) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onclose: ((e: { code: number }) => void) | null;
}

export type WsFactory = (url: string) => WsConnection;

const defaultWsFactory: WsFactory = (url) => new WebSocket(url) as unknown as WsConnection;

export function createConnection(
  dispatch: (a: Action) => void,
  url: string,
  token: string,
  nick: string,
  wsFactory: WsFactory = defaultWsFactory,
) {
  const ws = wsFactory(`${url}?token=${encodeURIComponent(token)}`);

  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'join', nick }));
    dispatch({ type: 'WS_OPEN' });
  };

  ws.onmessage = (event) => handleWsMessage(dispatch, event.data);

  ws.onerror = (e) => console.error('WS error', e);

  ws.onclose = (e) => dispatch({ type: 'WS_CLOSED', code: e.code });

  return {
    send(text: string) {
      if (ws.readyState === 1 /* WebSocket.OPEN */) {
        ws.send(JSON.stringify({ type: 'message', text }));
      }
    },
    cleanup() {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      ws.close();
    },
  };
}

export function useNotIRC() {
  const [state, dispatch] = useReducer(appReducer, import.meta.env.DEV ? devSeed : initialState);
  const connRef = useRef<ReturnType<typeof createConnection> | null>(null);

  useEffect(() => {
    return () => { connRef.current?.cleanup(); };
  }, []);

  function connect(url: string, token: string, nick: string) {
    connRef.current?.cleanup();
    dispatch({ type: 'CONNECT_START', url, token, nick });
    connRef.current = createConnection(dispatch, url, token, nick);
  }

  function sendMessage(text: string) {
    if (connRef.current) {
      connRef.current.send(text);
    } else if (import.meta.env.DEV) {
      dispatch({ type: 'INCOMING_MESSAGE', nick: state.nick, text });
    }
  }

  function disconnect() {
    connRef.current?.cleanup();
    connRef.current = null;
    dispatch({ type: 'WS_CLOSED' });
  }

  function reconnect() {
    dispatch({ type: 'RECONNECT' });
  }

  return { state, connect, sendMessage, disconnect, reconnect };
}
