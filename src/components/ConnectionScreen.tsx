import { useState, useEffect, useRef } from 'react';
import type { AppPhase } from '../types';
import styles from './ConnectionScreen.module.css';

interface Props {
  phase: Extract<AppPhase, 'connecting' | 'joining' | 'join_error'>;
  errorReason?: string;
  initialUrl?: string;
  initialToken?: string;
  onConnect: (url: string, token: string, nick: string) => void;
}

function translateError(reason?: string): string {
  if (reason === 'nick_taken') return 'That nickname is already taken. Please choose another.';
  if (reason === 'invalid_token') return 'Invalid token. Check the token and try again.';
  if (reason) return 'Connection error. Please try again.';
  return '';
}

export function ConnectionScreen({ phase, errorReason, initialUrl, initialToken, onConnect }: Props) {
  const [url, setUrl] = useState(initialUrl || (import.meta.env.VITE_WS_URL as string) || 'ws://localhost:8080/ws');
  const [token, setToken] = useState(initialToken || (import.meta.env.VITE_TOKEN as string) || '');
  const [nick, setNick] = useState('');
  const nickRef = useRef<HTMLInputElement>(null);
  const tokenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // On reconnect URL+token are pre-filled — jump straight to nick.
    // On first load token is empty — focus token.
    if (initialToken) {
      nickRef.current?.focus();
    } else {
      tokenRef.current?.focus();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === 'join_error') {
      nickRef.current?.focus();
    }
  }, [phase]);

  const isLoading = phase === 'joining';
  const errorMsg = phase === 'join_error' ? translateError(errorReason) : '';

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading || !url.trim() || !token.trim() || !nick.trim()) return;
    const trimmedNick = nick.trim();
    setNick('');
    onConnect(url.trim(), token.trim(), trimmedNick);
  }

  return (
    <div className={styles.wrapper}>
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <h1 className={styles.title}>notIRC</h1>

        <div className={styles.field}>
          <label htmlFor="conn-url">Server URL</label>
          <input
            id="conn-url"
            type="text"
            value={url}
            onChange={e => setUrl(e.target.value)}
            disabled={isLoading}
            autoComplete="off"
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="conn-token">Token</label>
          <input
            id="conn-token"
            type="text"
            value={token}
            onChange={e => setToken(e.target.value)}
            disabled={isLoading}
            autoComplete="off"
            required
            ref={tokenRef}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="conn-nick">Nickname</label>
          <input
            id="conn-nick"
            type="text"
            value={nick}
            onChange={e => setNick(e.target.value)}
            disabled={isLoading}
            autoComplete="off"
            required
            ref={nickRef}
            aria-describedby={errorMsg ? 'nick-error' : undefined}
          />
          {errorMsg && (
            <span id="nick-error" className={styles.error} role="alert">
              {errorMsg}
            </span>
          )}
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={isLoading || !url.trim() || !token.trim() || !nick.trim()}
        >
          {isLoading ? 'Connecting…' : 'Connect'}
        </button>
      </form>
    </div>
  );
}
