import type { ReactNode } from 'react';
import type { ChatMessage } from '../types';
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

  return (
    <div className={`${styles.chat}${isOwn ? ` ${styles.own}` : ''}`}>
      <span className={styles.nick}>{message.nick}{': '}</span>
      <span className={styles.text}>{renderWithMentions(message.text, ownNick)}</span>
    </div>
  );
}
