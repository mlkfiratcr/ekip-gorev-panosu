import { useRef } from 'react';
import { isOverdue } from '../domain/dates';
import { type Status, STATUS_LABELS, type Task, type User } from '../domain/types';
import type { SaveState } from '../hooks/boardReducer';
import styles from './Column.module.css';
import { TaskCard } from './TaskCard';

interface Props {
  status: Status;
  tasks: Task[];
  users: User[];
  saves: Record<number, SaveState | undefined>;
  today: string;
  /** Telefonda yalnızca seçili sütun görünür. */
  isSelected: boolean;
  onMove: (task: Task, to: Status) => void;
  onToggleSubtask: (taskId: number, subtaskId: number) => void;
}

export function Column({
  status,
  tasks,
  users,
  saves,
  today,
  isSelected,
  onMove,
  onToggleSubtask,
}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleRefs = useRef(new Map<number, HTMLHeadingElement>());
  const overdueCount = tasks.filter((task) => isOverdue(task, today)).length;

  /**
   * Taşınan kart bu sütundan kalkınca odak kaybolur. Klavye kullanıcısı listenin
   * başına dönmesin diye odak sıradaki karta geçer.
   */
  function handleMove(task: Task, to: Status) {
    const index = tasks.indexOf(task);
    const neighbour = tasks[index + 1] ?? tasks[index - 1];
    const target = neighbour ? titleRefs.current.get(neighbour.id) : headingRef.current;

    target?.focus({ preventScroll: true });
    onMove(task, to);
  }

  return (
    <section
      className={isSelected ? styles.column : `${styles.column} ${styles.notSelected}`}
      aria-labelledby={`column-${status}`}
    >
      <header className={styles.header}>
        <h2 id={`column-${status}`} ref={headingRef} tabIndex={-1}>
          {STATUS_LABELS[status]} <span className={styles.count}>{tasks.length}</span>
        </h2>
        {overdueCount > 0 && <p className={styles.overdue}>{overdueCount} gecikmiş</p>}
      </header>

      {tasks.length === 0 ? (
        <p className={styles.empty}>Bu sütunda görev yok.</p>
      ) : (
        <ul className={styles.list}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              assigneeName={
                users.find((user) => user.id === task.assigneeId)?.name ?? 'Atanmamış'
              }
              today={today}
              saveState={saves[task.id]}
              titleRef={(element) => {
                if (element) titleRefs.current.set(task.id, element);
                else titleRefs.current.delete(task.id);
              }}
              onMove={(to) => handleMove(task, to)}
              onToggleSubtask={(subtaskId) => onToggleSubtask(task.id, subtaskId)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
