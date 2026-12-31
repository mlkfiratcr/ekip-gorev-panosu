import { canEditSubtasks } from '../domain/taskRules';
import type { Task } from '../domain/types';
import styles from './SubtaskList.module.css';

interface Props {
  id: string;
  task: Task;
  onToggle: (subtaskId: number) => void;
}

export function SubtaskList({ id, task, onToggle }: Props) {
  const editable = canEditSubtasks(task);

  return (
    <div id={id} className={styles.panel}>
      <ul>
        {task.subtasks.map((subtask) => (
          <li key={subtask.id}>
            <label className={styles.row}>
              <input
                type="checkbox"
                checked={subtask.isDone}
                disabled={!editable}
                onChange={() => onToggle(subtask.id)}
              />
              {subtask.title}
            </label>
          </li>
        ))}
      </ul>
      {!editable && <p className={styles.note}>Görev Done olduğu için alt görevler kilitli.</p>}
    </div>
  );
}
