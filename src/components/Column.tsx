import { type DragEvent, useRef } from 'react';
import { isOverdue } from '../domain/dates';
import { checkMove } from '../domain/taskRules';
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
  revealedId: number | null;
  /** Telefonda yalnızca seçili sütun görünür. */
  isSelected: boolean;
  /** O anda sürüklenen görev; hangi sütundan geldiği önemli değil. */
  dragged: Task | null;
  onDragChange: (task: Task | null) => void;
  onMove: (task: Task, to: Status) => void;
  onToggleSubtask: (taskId: number, subtaskId: number) => void;
}

export function Column({
  status,
  tasks,
  users,
  saves,
  today,
  revealedId,
  isSelected,
  dragged,
  onDragChange,
  onMove,
  onToggleSubtask,
}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleRefs = useRef(new Map<number, HTMLHeadingElement>());
  const dropCheck = dragged && dragged.status !== status ? checkMove(dragged, status) : null;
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

  // preventDefault çağrılmayan sütuna tarayıcı bırakmaya izin vermez ve kart yerine döner.
  function handleDragOver(event: DragEvent) {
    if (dropCheck?.allowed) event.preventDefault();
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    if (!dragged) return;
    // Taşınan kart sayfadan kalktığı için dragend olayı gelmeyebilir.
    onDragChange(null);
    onMove(dragged, status);
  }

  return (
    <section
      className={isSelected ? styles.column : `${styles.column} ${styles.notSelected}`}
      aria-labelledby={`column-${status}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <header className={styles.header}>
        <h2 id={`column-${status}`} ref={headingRef} tabIndex={-1}>
          {STATUS_LABELS[status]} <span className={styles.count}>{tasks.length}</span>
        </h2>
        {overdueCount > 0 && <p className={styles.overdue}>{overdueCount} gecikmiş</p>}
      </header>

      {dropCheck && (
        <p className={dropCheck.allowed ? styles.dropAllowed : styles.dropBlocked}>
          {dropCheck.allowed ? 'Buraya bırakın' : dropCheck.reason}
        </p>
      )}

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
              isRevealed={task.id === revealedId}
              saveState={saves[task.id]}
              titleRef={(element) => {
                if (element) titleRefs.current.set(task.id, element);
                else titleRefs.current.delete(task.id);
              }}
              onDragChange={(isDragging) => onDragChange(isDragging ? task : null)}
              onMove={(to) => handleMove(task, to)}
              onToggleSubtask={(subtaskId) => onToggleSubtask(task.id, subtaskId)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
