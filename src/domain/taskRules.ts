import { STATUSES, type Status, type Task } from './types';

export type MoveCheck = { allowed: true } | { allowed: false; reason: string };

/** Görevin gidebileceği tek sütun; Done için null. */
export function nextStatus(status: Status): Status | null {
  return STATUSES[STATUSES.indexOf(status) + 1] ?? null;
}

export function openSubtaskCount(task: Task): number {
  return task.subtasks.filter((subtask) => !subtask.isDone).length;
}

export function checkMove(task: Task, target: Status): MoveCheck {
  if (STATUSES.indexOf(target) < STATUSES.indexOf(task.status)) {
    return { allowed: false, reason: 'Görevler geri taşınamaz.' };
  }

  if (target !== nextStatus(task.status)) {
    return { allowed: false, reason: 'Görev önce In Progress sütununa taşınmalı.' };
  }

  const openCount = openSubtaskCount(task);
  if (target === 'done' && openCount > 0) {
    return { allowed: false, reason: `${openCount} alt görev tamamlanmadı.` };
  }

  return { allowed: true };
}

/**
 * Done'daki görevin alt görevi geri açılabilseydi, "tamamlanmamış alt görevi
 * olan görev Done olamaz" kuralı arkadan delinirdi.
 */
export function canEditSubtasks(task: Task): boolean {
  return task.status !== 'done';
}
