import styles from './DisconnectedBanner.module.css';

interface Props {
  onReconnect: () => void;
}

export function DisconnectedBanner({ onReconnect }: Props) {
  return (
    <div className={styles.overlay} role="alert">
      <div className={styles.card}>
        <p className={styles.message}>
          <strong>Connection lost.</strong> Check your network and reconnect.
        </p>
        <button className={styles.btn} onClick={onReconnect}>
          Reconnect
        </button>
      </div>
    </div>
  );
}
