import type { NewTask } from './types';

export const TITLE_MAX_LENGTH = 120;

export type NewTaskErrors = Partial<Record<'title' | 'dueDate', string>>;

/** Atanan kişi ve son tarih isteğe bağlıdır: verilen veride de ikisi boş olabiliyor. */
export function validateNewTask(task: NewTask, today: string): NewTaskErrors {
  const errors: NewTaskErrors = {};
  const titleLength = task.title.trim().length;

  if (titleLength === 0) {
    errors.title = 'Göreve bir başlık yazın.';
  } else if (titleLength > TITLE_MAX_LENGTH) {
    errors.title = `Başlığı en fazla ${TITLE_MAX_LENGTH} karaktere indirin (şu an ${titleLength}).`;
  }

  if (task.dueDate !== null && task.dueDate < today) {
    errors.dueDate = 'Bugün veya daha ileri bir tarih seçin.';
  }

  return errors;
}
