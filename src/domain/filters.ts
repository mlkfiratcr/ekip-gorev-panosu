import type { Priority, Task } from './types';

export interface Filters {
  search: string;
  assignee: number | 'all' | 'unassigned';
  priority: Priority | 'all';
}

export const NO_FILTERS: Filters = { search: '', assignee: 'all', priority: 'all' };

/** "odeme" yazınca "Ödeme", "IŞIK" yazınca "ışık" bulunur. */
export function normalizeText(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('ı', 'i')
    .trim();
}

export function hasActiveFilters(filters: Filters): boolean {
  return (
    filters.search.trim() !== '' || filters.assignee !== 'all' || filters.priority !== 'all'
  );
}

export function matchesFilters(task: Task, filters: Filters): boolean {
  const assigneeMatches =
    filters.assignee === 'all' ||
    (filters.assignee === 'unassigned'
      ? task.assigneeId === null
      : task.assigneeId === filters.assignee);

  return (
    assigneeMatches &&
    (filters.priority === 'all' || task.priority === filters.priority) &&
    normalizeText(task.title).includes(normalizeText(filters.search))
  );
}

/** En yakın tarih üstte; tarihi olmayanlar sonda. */
export function compareByDueDate(a: Task, b: Task): number {
  if (a.dueDate === b.dueDate) return a.id - b.id;
  if (a.dueDate === null) return 1;
  if (b.dueDate === null) return -1;
  return a.dueDate < b.dueDate ? -1 : 1;
}
