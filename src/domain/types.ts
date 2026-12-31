export type Status = 'todo' | 'in_progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: number;
  name: string;
  role: string;
}

export interface Subtask {
  id: number;
  title: string;
  isDone: boolean;
}

export interface Task {
  id: number;
  title: string;
  /** Veride atanmamış görevler var. */
  assigneeId: number | null;
  priority: Priority;
  /** YYYY-MM-DD. Veride tarihi olmayan görevler var. */
  dueDate: string | null;
  status: Status;
  subtasks: Subtask[];
}

export type NewTask = Pick<Task, 'title' | 'assigneeId' | 'priority' | 'dueDate'>;

export const STATUSES: Status[] = ['todo', 'in_progress', 'done'];

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Yüksek',
  medium: 'Orta',
  low: 'Düşük',
};
