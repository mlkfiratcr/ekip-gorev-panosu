import { canEditSubtasks } from '../domain/taskRules';
import type { Status, Task, User } from '../domain/types';

/** Bir görevin sunucuya gönderilen taşıma isteğinin durumu. */
export type SaveState = 'saving' | 'failed';

export interface BoardState {
  phase: 'loading' | 'error' | 'ready';
  users: User[];
  tasks: Task[];
  saves: Record<number, SaveState | undefined>;
}

export type BoardAction =
  | { type: 'loadStarted' }
  | { type: 'loadFailed' }
  | { type: 'loaded'; users: User[]; tasks: Task[] }
  | { type: 'taskAdded'; task: Task }
  | { type: 'subtaskToggled'; taskId: number; subtaskId: number }
  | { type: 'moveStarted'; taskId: number; to: Status }
  | { type: 'moveSaved'; taskId: number }
  | { type: 'moveFailed'; taskId: number; from: Status };

export const initialState: BoardState = { phase: 'loading', users: [], tasks: [], saves: {} };

function updateTask(tasks: Task[], id: number, update: (task: Task) => Task): Task[] {
  return tasks.map((task) => (task.id === id ? update(task) : task));
}

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'loadStarted':
      return initialState;

    case 'loadFailed':
      return { ...initialState, phase: 'error' };

    case 'loaded':
      return { ...initialState, phase: 'ready', users: action.users, tasks: action.tasks };

    case 'taskAdded':
      return { ...state, tasks: [...state.tasks, action.task] };

    case 'subtaskToggled':
      return {
        ...state,
        tasks: updateTask(state.tasks, action.taskId, (task) =>
          canEditSubtasks(task)
            ? {
                ...task,
                subtasks: task.subtasks.map((subtask) =>
                  subtask.id === action.subtaskId
                    ? { ...subtask, isDone: !subtask.isDone }
                    : subtask,
                ),
              }
            : task,
        ),
      };

    case 'moveStarted':
      return {
        ...state,
        tasks: updateTask(state.tasks, action.taskId, (task) => ({ ...task, status: action.to })),
        saves: { ...state.saves, [action.taskId]: 'saving' },
      };

    case 'moveSaved':
      return { ...state, saves: { ...state.saves, [action.taskId]: undefined } };

    // Bütün listeyi eski haline döndürmüyoruz: istek sürerken başka görevler
    // veya bu görevin alt görevleri değişmiş olabilir.
    case 'moveFailed':
      return {
        ...state,
        tasks: updateTask(state.tasks, action.taskId, (task) => ({ ...task, status: action.from })),
        saves: { ...state.saves, [action.taskId]: 'failed' },
      };
  }
}
