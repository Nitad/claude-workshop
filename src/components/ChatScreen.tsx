import type { AppState } from '../types';
import { UserList } from './UserList';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import styles from './ChatScreen.module.css';

interface Props {
  state: AppState;
  onSend: (text: string) => void;
  onDisconnect: () => void;
}

export function ChatScreen({ state, onSend, onDisconnect }: Props) {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <span className={styles.title}>notIRC · #main</span>
        <span className={styles.nick}>{state.nick}</span>
        <button
          className={styles.disconnectBtn}
          onClick={onDisconnect}
          aria-label="Disconnect from server"
        >
          ✕ Disconnect
        </button>
      </header>
      <div className={styles.body}>
        <UserList users={state.users} ownNick={state.nick} />
        <div className={styles.main}>
          <MessageList messages={state.messages} ownNick={state.nick} />
          <MessageInput onSend={onSend} disabled={state.phase !== 'chat'} />
        </div>
      </div>
    </div>
  );
}
