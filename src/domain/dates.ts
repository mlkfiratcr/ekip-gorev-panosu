import type { Task } from './types';

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** Kullanıcının saat dilimindeki bugün. toISOString() UTC verdiği için gece yarısından sonra dünü gösterirdi. */
export function todayIso(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Son tarihi bugün olan görev henüz gecikmiş sayılmaz. */
export function isOverdue(task: Task, today: string): boolean {
  // YYYY-MM-DD biçiminde alfabetik sıra tarih sırasıyla aynıdır.
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today;
}

export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_IN_MS;
}

export function dateParts(isoDate: string): { day: number; month: string; year: string } {
  const [year, month, day] = isoDate.split('-');
  return { day: Number(day), month: MONTHS[Number(month) - 1], year };
}
