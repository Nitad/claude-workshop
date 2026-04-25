import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../types';
import { MessageItem } from './MessageItem';
import styles from './MessageList.module.css';

interface Props {
  messages: ChatMessage[];
  ownNick: string;
}

export function MessageList({ messages, ownNick }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [messages]);

  return (
    <div className={styles.list} role="log" aria-live="polite" aria-label="Messages">
      {messages.map(msg => (
        <MessageItem key={msg.id} message={msg} ownNick={ownNick} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
