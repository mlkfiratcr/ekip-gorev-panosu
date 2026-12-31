import { type FormEvent, useLayoutEffect, useRef, useState } from 'react';
import { type NewTaskErrors, validateNewTask } from '../domain/newTask';
import {
  type NewTask,
  PRIORITIES,
  PRIORITY_LABELS,
  type Priority,
  type User,
} from '../domain/types';
import styles from './NewTaskDialog.module.css';

interface Props {
  users: User[];
  today: string;
  onSubmit: (task: NewTask) => Promise<void>;
  onClose: () => void;
}

export function NewTaskDialog({ users, today, onSubmit, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const dueDateRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<NewTaskErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  // showModal odağı pencerede tutar, Esc ile kapatır ve odağı açan düğmeye geri verir.
  // Odağın geri dönmesi için close() öğe sayfadan kalkmadan çalışmalı; bu yüzden useLayoutEffect.
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = new FormData(event.currentTarget);
    const assigneeId = form.get('assigneeId');
    const task: NewTask = {
      title: String(form.get('title')).trim(),
      assigneeId: assigneeId ? Number(assigneeId) : null,
      priority: form.get('priority') as Priority,
      dueDate: String(form.get('dueDate')) || null,
    };

    const foundErrors = validateNewTask(task, today);
    // Yarım yazılan tarih boş değer olarak gelir; sessizce "tarihsiz" saymayalım.
    if (dueDateRef.current!.validity.badInput) {
      foundErrors.dueDate = 'Tarihi gün, ay ve yıl olarak tamamlayın ya da boş bırakın.';
    }
    setErrors(foundErrors);

    if (foundErrors.title) titleRef.current!.focus();
    else if (foundErrors.dueDate) dueDateRef.current!.focus();
    else {
      setIsSaving(true);
      await onSubmit(task);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="new-task-heading"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSaving) onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="new-task-heading">Yeni görev</h2>
        <p className={styles.hint}>Görev To Do sütununa eklenir.</p>

        <label className={styles.field}>
          Başlık (zorunlu)
          <input
            ref={titleRef}
            name="title"
            autoComplete="off"
            required
            aria-invalid={Boolean(errors.title)}
            aria-describedby="title-error"
          />
        </label>
        <p id="title-error" className={styles.error}>
          {errors.title}
        </p>

        <label className={styles.field}>
          Atanan kişi
          <select name="assigneeId" defaultValue="">
            <option value="">Atanmamış</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.pair}>
          <label className={styles.field}>
            Öncelik
            <select name="priority" defaultValue="medium">
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            Son tarih
            <input
              ref={dueDateRef}
              name="dueDate"
              type="date"
              min={today}
              max="9999-12-31"
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby="due-date-error"
            />
          </label>
        </div>
        <p id="due-date-error" className={styles.error}>
          {errors.dueDate}
        </p>

        <div className={styles.actions}>
          <button type="button" className={styles.cancel} disabled={isSaving} onClick={onClose}>
            Vazgeç
          </button>
          <button type="submit" className={styles.submit} aria-disabled={isSaving}>
            {isSaving ? 'Ekleniyor…' : 'Görevi ekle'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
