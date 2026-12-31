import { useState } from 'react';
import { type Status, STATUS_LABELS, STATUSES, type Task, type User } from '../domain/types';
import type { SaveState } from '../hooks/boardReducer';
import styles from './Board.module.css';
import { Column } from './Column';

interface Props {
  /** Filtrelenmiş ve sıralanmış görevler. */
  tasks: Task[];
  users: User[];
  saves: Record<number, SaveState | undefined>;
  today: string;
  revealedId: number | null;
  onMove: (task: Task, to: Status) => void;
  onToggleSubtask: (taskId: number, subtaskId: number) => void;
}

export function Board({ tasks, ...columnProps }: Props) {
  const [selected, setSelected] = useState<Status>('todo');
  const [dragged, setDragged] = useState<Task | null>(null);
  const columns = STATUSES.map((status) => ({
    status,
    tasks: tasks.filter((task) => task.status === status),
  }));

  return (
    <div className={styles.board}>
      <nav className={styles.switcher} aria-label="Gösterilen sütun">
        {columns.map((column) => (
          <button
            key={column.status}
            type="button"
            aria-pressed={column.status === selected}
            onClick={() => setSelected(column.status)}
          >
            {STATUS_LABELS[column.status]} <span>{column.tasks.length}</span>
          </button>
        ))}
      </nav>

      <div className={styles.columns}>
        {columns.map((column) => (
          <Column
            key={column.status}
            {...column}
            {...columnProps}
            isSelected={column.status === selected}
            dragged={dragged}
            onDragChange={setDragged}
          />
        ))}
      </div>
    </div>
  );
}
