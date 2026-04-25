import { useState } from 'react';
import { getByteLength } from '../utils';
import styles from './MessageInput.module.css';

const MAX_BYTES = 1024;

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled = false }: Props) {
  const [text, setText] = useState('');

  const byteCount = getByteLength(text);
  const isOverLimit = byteCount > MAX_BYTES;
  const isEmpty = text.trim() === '';

  function submit() {
    if (disabled || isEmpty || isOverLimit) return;
    onSend(text);
    setText('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submit();
  }

  const counterClass =
    isOverLimit ? styles.counterRed
    : byteCount > MAX_BYTES * 0.8 ? styles.counterAmber
    : styles.counterGreen;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <textarea
        className={styles.textarea}
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={2}
        placeholder="Type a message… (Shift+Enter for newline)"
        aria-label="Message"
      />
      <div className={styles.footer}>
        <span className={`${styles.counter} ${counterClass}`} aria-live="polite">
          {byteCount} / {MAX_BYTES}
        </span>
        <button type="submit" className={styles.submitBtn} disabled={disabled || isEmpty || isOverLimit}>
          Send
        </button>
      </div>
    </form>
  );
}
