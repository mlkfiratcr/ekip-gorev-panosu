import type { Task } from './types';

/** Testlerde yalnızca ilgilenilen alanı yazabilmek için örnek görev. */
export function testTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    title: 'Ödeme formu: testlerini yaz',
    assigneeId: 2,
    priority: 'medium',
    dueDate: '2027-01-15',
    status: 'todo',
    subtasks: [],
    ...overrides,
  };
}
