import { isOverdue } from './dates';
import type { Task } from './types';

export interface Workload {
  open: number;
  overdue: number;
}

/** Bir görev listesindeki bitmemiş iş ve bunun ne kadarının geciktiği. */
export function workloadOf(tasks: Task[], today: string): Workload {
  return {
    open: tasks.filter((task) => task.status !== 'done').length,
    overdue: tasks.filter((task) => isOverdue(task, today)).length,
  };
}
