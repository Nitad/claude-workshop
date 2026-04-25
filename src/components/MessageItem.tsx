import type { ReactNode } from 'react';
import type { ChatMessage } from '../types';
import { getNickColor } from '../utils';
import styles from './MessageItem.module.css';

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderWithMentions(text: string, ownNick: string): ReactNode {
  const parts = text.split(new RegExp(`((?<!\\w)@${escapeRegExp(ownNick)}(?!\\w))`, 'g'));
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? <mark key={i} className={styles.mention}>{part}</mark> : part
  );
}

interface Props {
  message: ChatMessage;
  ownNick: string;
}

export function MessageItem({ message, ownNick }: Props) {
  if (message.kind === 'system') {
    return <div className={styles.system}>{message.text}</div>;
  }

  const isOwn = message.nick === ownNick;
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`${styles.chat} ${isOwn ? styles.own : styles.other}`}>
      <div className={styles.bubble}>
        {!isOwn && (
          <span
            className={styles.nick}
            style={{ color: getNickColor(message.nick ?? '') }}
          >
            {message.nick}
          </span>
        )}
        <span className={styles.text}>
          {renderWithMentions(message.text, ownNick)}
        </span>
        <span className={styles.timestamp} aria-label={`sent at ${time}`}>
          {time}
        </span>
      </div>
    </div>
  );
}
