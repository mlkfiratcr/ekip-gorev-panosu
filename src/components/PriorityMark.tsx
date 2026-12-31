import { PRIORITY_LABELS, type Priority } from '../domain/types';
import styles from './PriorityMark.module.css';

const LEVELS: Record<Priority, number> = { low: 1, medium: 2, high: 3 };

/** Öncelik renkle değil çubuk sayısı ve yazıyla anlatılır; kırmızı yalnızca gecikmeye ayrıldı. */
export function PriorityMark({ priority }: { priority: Priority }) {
  return (
    <span className={styles.mark}>
      <span className={styles.bars} aria-hidden="true">
        {[1, 2, 3].map((level) => (
          <span key={level} className={level <= LEVELS[priority] ? styles.filled : undefined} />
        ))}
      </span>
      <span className="sr-only">Öncelik: </span>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
