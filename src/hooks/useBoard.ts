import { startTransition, useEffect, useReducer, useState } from 'react';
import { createTask, fetchBoard, saveStatus } from '../api/boardApi';
import { checkMove } from '../domain/taskRules';
import type { NewTask, Status, Task } from '../domain/types';
import { boardReducer, initialState } from './boardReducer';

/** Pano verisinin tek sahibi: yükler, değiştirir ve servisle konuşur. */
export function useBoard() {
  const [state, dispatch] = useReducer(boardReducer, initialState);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let isCurrent = true;

    fetchBoard(attempt).then(
      (board) => isCurrent && dispatch({ type: 'loaded', ...board }),
      () => isCurrent && dispatch({ type: 'loadFailed' }),
    );

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  function retry() {
    dispatch({ type: 'loadStarted' });
    setAttempt((current) => current + 1);
  }

  async function addTask(newTask: NewTask): Promise<Task> {
    const task = await createTask(newTask);
    dispatch({ type: 'taskAdded', task });
    return task;
  }

  function toggleSubtask(taskId: number, subtaskId: number) {
    dispatch({ type: 'subtaskToggled', taskId, subtaskId });
  }

  /**
   * Kartı hemen taşır; kayıt başarısız olursa geri alır ve false döner.
   * Yer değişiklikleri startTransition içinde, çünkü ViewTransition yalnızca onları canlandırır.
   */
  async function moveTask(task: Task, to: Status): Promise<boolean> {
    if (state.saves[task.id] === 'saving' || !checkMove(task, to).allowed) return false;

    startTransition(() => dispatch({ type: 'moveStarted', taskId: task.id, to }));
    try {
      await saveStatus(task.id, to);
      dispatch({ type: 'moveSaved', taskId: task.id });
      return true;
    } catch {
      startTransition(() =>
        dispatch({ type: 'moveFailed', taskId: task.id, from: task.status }),
      );
      return false;
    }
  }

  return { ...state, retry, addTask, toggleSubtask, moveTask };
}
