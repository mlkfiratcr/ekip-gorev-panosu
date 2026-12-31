import { dateParts, daysBetween, isOverdue } from '../domain/dates';
import type { Task } from '../domain/types';
import styles from './DateLeaf.module.css';

interface Props {
  task: Task;
  today: string;
}

/** Son tarihi koparmalı takvim yaprağı gibi gösterir; gecikmişse yaprak kırmızıdır. */
export function DateLeaf({ task, today }: Props) {
  if (task.dueDate === null) {
    return <p className={`${styles.leaf} ${styles.noDate}`}>Tarih yok</p>;
  }

  const { day, month, year } = dateParts(task.dueDate);
  const overdue = isOverdue(task, today);

  return (
    <div className={overdue ? `${styles.leaf} ${styles.overdue}` : styles.leaf}>
      <span className="sr-only">Son tarih: </span>
      <time dateTime={task.dueDate}>
        <span className={styles.day}>{day}</span>{' '}
        <span className={styles.month}>
          {month} {year}
        </span>
      </time>
      {overdue && <p className={styles.late}>{daysBetween(task.dueDate, today)} gün gecikti</p>}
    </div>
  );
}
