import { getNickColor } from '../utils';
import styles from './UserList.module.css';

interface Props {
  users: string[];
  ownNick: string;
}

export function UserList({ users, ownNick }: Props) {
  const sorted = [...users.filter(u => u !== ownNick), ownNick].sort((a, b) => a.localeCompare(b));

  return (
    <aside className={styles.panel} aria-label="Connected users">
      <h2 className={styles.heading}>Users</h2>
      <ul className={styles.list}>
        {sorted.map(nick => (
          <li key={nick} className={styles.item} title={nick}>
            <span className={styles.nick} style={{ color: getNickColor(nick) }}>{nick}</span>
            {nick === ownNick && <span className={styles.badge}>you</span>}
          </li>
        ))}
      </ul>
    </aside>
  );
}
