import { describe, expect, it } from 'vitest';
import { isOverdue, todayIso } from './dates';
import { compareByDueDate, matchesFilters, NO_FILTERS } from './filters';
import { validateNewTask } from './newTask';
import { testTask } from './testTask';
import { workloadOf } from './workload';

const TODAY = '2026-12-31';

describe('gecikme', () => {
  it('dünü gecikmiş sayar, bugünü ve tarihsiz görevi saymaz', () => {
    expect(isOverdue(testTask({ dueDate: '2026-12-30' }), TODAY)).toBe(true);
    expect(isOverdue(testTask({ dueDate: TODAY }), TODAY)).toBe(false);
    expect(isOverdue(testTask({ dueDate: null }), TODAY)).toBe(false);
  });

  it('Done olan görevi gecikmiş saymaz', () => {
    expect(isOverdue(testTask({ dueDate: '2026-12-01', status: 'done' }), TODAY)).toBe(false);
  });

  it('bugünü yerel saate göre bulur', () => {
    expect(todayIso(new Date(2027, 0, 1, 0, 30))).toBe('2027-01-01');
  });
});

describe('arama ve filtre', () => {
  it('Türkçe karakter ve büyük harf farkına takılmaz', () => {
    const task = testTask({ title: 'Ödeme formu: IŞIK ayarı' });
    expect(matchesFilters(task, { ...NO_FILTERS, search: 'odeme' })).toBe(true);
    expect(matchesFilters(task, { ...NO_FILTERS, search: 'ışık' })).toBe(true);
  });

  it('bütün koşulları birlikte uygular', () => {
    const task = testTask({ assigneeId: 2, priority: 'high' });
    const filters = { search: 'ödeme', assignee: 2, priority: 'high' } as const;
    expect(matchesFilters(task, filters)).toBe(true);
    expect(matchesFilters(task, { ...filters, assignee: 3 })).toBe(false);
    expect(matchesFilters(task, { ...filters, priority: 'low' })).toBe(false);
  });

  it('atanmamış görevleri bulur', () => {
    const filters = { ...NO_FILTERS, assignee: 'unassigned' } as const;
    expect(matchesFilters(testTask({ assigneeId: null }), filters)).toBe(true);
    expect(matchesFilters(testTask({ assigneeId: 1 }), filters)).toBe(false);
  });

  it('tarihsiz görevleri sona koyar', () => {
    const sorted = [
      testTask({ id: 1, dueDate: null }),
      testTask({ id: 2, dueDate: '2027-02-01' }),
      testTask({ id: 3, dueDate: '2026-12-07' }),
    ].sort(compareByDueDate);
    expect(sorted.map((task) => task.id)).toEqual([3, 2, 1]);
  });
});

describe('yeni görev doğrulaması', () => {
  const valid = { title: 'Yeni iş', assigneeId: null, priority: 'medium', dueDate: null } as const;

  it('kişi ve tarih olmadan kabul eder', () => {
    expect(validateNewTask(valid, TODAY)).toEqual({});
  });

  it('boşluktan oluşan başlığı ve geçmiş tarihi reddeder', () => {
    const errors = validateNewTask({ ...valid, title: '   ', dueDate: '2026-12-30' }, TODAY);
    expect(errors.title).toBeDefined();
    expect(errors.dueDate).toBeDefined();
  });
});

it('iş yükünde yalnızca bitmemiş görevleri sayar', () => {
  const tasks = [
    testTask({ dueDate: '2026-12-01' }),
    testTask({ dueDate: null }),
    testTask({ dueDate: '2026-12-01', status: 'done' }),
  ];
  expect(workloadOf(tasks, TODAY)).toEqual({ open: 2, overdue: 1 });
});
