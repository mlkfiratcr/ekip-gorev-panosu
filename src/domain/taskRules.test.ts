import { describe, expect, it } from 'vitest';
import { checkMove } from './taskRules';
import { testTask } from './testTask';

const openSubtask = { id: 11, title: 'Test et', isDone: false };
const doneSubtask = { id: 12, title: 'Geliştir', isDone: true };

describe('taşıma kuralları', () => {
  it('bir sonraki sütuna taşımaya izin verir', () => {
    expect(checkMove(testTask({ status: 'todo' }), 'in_progress').allowed).toBe(true);
    expect(checkMove(testTask({ status: 'in_progress' }), 'done').allowed).toBe(true);
  });

  it("To Do'dan doğrudan Done'a geçirmez", () => {
    expect(checkMove(testTask({ status: 'todo' }), 'done').allowed).toBe(false);
  });

  it('geri taşımaz', () => {
    expect(checkMove(testTask({ status: 'done' }), 'in_progress').allowed).toBe(false);
    expect(checkMove(testTask({ status: 'in_progress' }), 'todo').allowed).toBe(false);
  });

  it("açık alt görev varken Done'a geçirmez ve sayısını söyler", () => {
    const task = testTask({ status: 'in_progress', subtasks: [openSubtask, doneSubtask] });
    expect(checkMove(task, 'done')).toEqual({
      allowed: false,
      reason: '1 alt görev tamamlanmadı.',
    });
  });

  it("açık alt görev In Progress'e geçişi engellemez", () => {
    expect(checkMove(testTask({ subtasks: [openSubtask] }), 'in_progress').allowed).toBe(true);
  });
});
