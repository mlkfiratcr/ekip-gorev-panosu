import { type Ref, useId, useLayoutEffect, useRef, useState, ViewTransition } from 'react';
import { checkMove, nextStatus, openSubtaskCount } from '../domain/taskRules';
import type { Status, Task } from '../domain/types';
import type { SaveState } from '../hooks/boardReducer';
import { DateLeaf } from './DateLeaf';
import { PriorityMark } from './PriorityMark';
import { SubtaskList } from './SubtaskList';
import styles from './TaskCard.module.css';

const MOVE_LABELS: Partial<Record<Status, string>> = {
  in_progress: "In Progress'e taşı",
  done: "Done'a taşı",
};

interface Props {
  task: Task;
  assigneeName: string;
  today: string;
  /** Kart yeni taşındı veya eklendi: görünür yere kaydırılır ve kısa süre parlar. */
  isRevealed: boolean;
  saveState: SaveState | undefined;
  titleRef: Ref<HTMLHeadingElement>;
  onDragChange: (isDragging: boolean) => void;
  onMove: (to: Status) => void;
  onToggleSubtask: (subtaskId: number) => void;
}

export function TaskCard({
  task,
  assigneeName,
  today,
  isRevealed,
  saveState,
  titleRef,
  onDragChange,
  onMove,
  onToggleSubtask,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useRef<HTMLLIElement>(null);
  const id = useId();
  const subtaskCount = task.subtasks.length;
  const target = nextStatus(task.status);

  useLayoutEffect(() => {
    if (isRevealed) cardRef.current!.scrollIntoView?.({ block: 'nearest' });
  }, [isRevealed]);

  return (
    // Aynı adlı kart bir sütundan kalkıp diğerinde belirince React aradaki yolu canlandırır.
    <ViewTransition name={`task-${task.id}`} share="card-move" default="none">
      <li
        ref={cardRef}
        className={isRevealed ? `${styles.card} ${styles.revealed}` : styles.card}
        draggable={saveState !== 'saving'}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move';
          onDragChange(true);
        }}
        onDragEnd={() => onDragChange(false)}
      >
        <DateLeaf task={task} today={today} />

        <div className={styles.body}>
          <h3 className={styles.title} ref={titleRef} tabIndex={-1}>
            {task.title}
          </h3>

          <p className={styles.meta}>
            <span>{assigneeName}</span>
            <PriorityMark priority={task.priority} />
            {/* Veride aynı başlıklı görevler var; numara onları ayırt ettirir. */}
            <span className={styles.number}>#{task.id}</span>
          </p>

          {subtaskCount > 0 && (
            <button
              type="button"
              className={styles.subtaskButton}
              aria-expanded={isOpen}
              aria-controls={`${id}-subtasks`}
              onClick={() => setIsOpen(!isOpen)}
            >
              <span className={isOpen ? styles.chevronOpen : styles.chevron} aria-hidden="true" />
              Alt görevler {subtaskCount - openSubtaskCount(task)} / {subtaskCount}
            </button>
          )}
          {isOpen && <SubtaskList id={`${id}-subtasks`} task={task} onToggle={onToggleSubtask} />}

          {target && (
            <MoveControl
              id={`${id}-reason`}
              task={task}
              target={target}
              saveState={saveState}
              onMove={() => onMove(target)}
              onBlocked={() => setIsOpen(true)}
            />
          )}
          {!target && saveState === 'saving' && <p className={styles.reason}>Kaydediliyor…</p>}
        </div>
      </li>
    </ViewTransition>
  );
}

interface MoveControlProps {
  id: string;
  task: Task;
  target: Status;
  saveState: SaveState | undefined;
  onMove: () => void;
  onBlocked: () => void;
}

/**
 * Taşınamayan görevin düğmesi `disabled` değil `aria-disabled`: klavyeyle
 * odaklanılabilsin ve nedeni okunabilsin diye.
 */
function MoveControl({ id, task, target, saveState, onMove, onBlocked }: MoveControlProps) {
  const check = checkMove(task, target);
  const isSaving = saveState === 'saving';
  const isBlocked = isSaving || !check.allowed;

  let message: string | null = null;
  if (isSaving) message = 'Kaydediliyor…';
  else if (!check.allowed) message = check.reason;
  else if (saveState === 'failed') message = 'Kaydedilemedi, görev geri alındı. Yeniden deneyin.';

  function handleClick() {
    if (!isBlocked) onMove();
    else if (!check.allowed) onBlocked();
  }

  return (
    <div className={styles.move}>
      <button
        type="button"
        className={styles.moveButton}
        aria-label={`${MOVE_LABELS[target]}: ${task.title}`}
        aria-disabled={isBlocked}
        aria-describedby={message ? id : undefined}
        onClick={handleClick}
      >
        {MOVE_LABELS[target]}
      </button>
      {message && (
        <p id={id} className={saveState === 'failed' ? styles.failure : styles.reason}>
          {message}
        </p>
      )}
    </div>
  );
}
