import { STATUSES } from '../domain/types';
import styles from './LoadingBoard.module.css';

/** Yüklenirken panonun iskeleti görünür; veri gelince sayfa yerinden oynamaz. */
export function LoadingBoard() {
  return (
    <div>
      <p className={styles.text} role="status">
        Görevler yükleniyor…
      </p>
      <div className={styles.columns} aria-hidden="true">
        {STATUSES.map((status) => (
          <div key={status} className={styles.column}>
            <div className={styles.card} />
            <div className={styles.card} />
            <div className={styles.card} />
          </div>
        ))}
      </div>
    </div>
  );
}
