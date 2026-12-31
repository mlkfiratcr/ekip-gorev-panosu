import { expect, it } from 'vitest';
import { testTask } from '../domain/testTask';
import { boardReducer, initialState } from './boardReducer';

const subtask = { id: 11, title: 'Test et', isDone: false };

it('kayıt başarısız olursa yalnızca o görevin durumunu geri alır', () => {
  const tasks = [testTask({ id: 1, subtasks: [subtask] }), testTask({ id: 2 })];
  let state = boardReducer(initialState, { type: 'loaded', users: [], tasks });

  state = boardReducer(state, { type: 'moveStarted', taskId: 1, to: 'in_progress' });
  expect(state.tasks[0].status).toBe('in_progress');

  // İstek sürerken yapılan diğer değişiklikler korunmalı.
  state = boardReducer(state, { type: 'subtaskToggled', taskId: 1, subtaskId: 11 });
  state = boardReducer(state, { type: 'moveStarted', taskId: 2, to: 'in_progress' });
  state = boardReducer(state, { type: 'moveFailed', taskId: 1, from: 'todo' });

  expect(state.tasks[0].status).toBe('todo');
  expect(state.tasks[0].subtasks[0].isDone).toBe(true);
  expect(state.tasks[1].status).toBe('in_progress');
  expect(state.saves[1]).toBe('failed');
});

it("Done'daki görevin alt görevini değiştirmez", () => {
  const task = testTask({ status: 'done', subtasks: [{ ...subtask, isDone: true }] });
  let state = boardReducer(initialState, { type: 'loaded', users: [], tasks: [task] });
  state = boardReducer(state, { type: 'subtaskToggled', taskId: 1, subtaskId: 11 });
  expect(state.tasks[0].subtasks[0].isDone).toBe(true);
});
