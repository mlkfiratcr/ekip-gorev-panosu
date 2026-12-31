import data from '../data/gorevler.json';
import type { NewTask, Status, Task, User } from '../domain/types';

/**
 * Gerçek bir API'nin yerine geçer. Bileşenler JSON dosyasını bilmez; gerçek
 * sunucuya geçerken yalnızca bu dosya değişir.
 *
 * Hata denemeleri adres satırından açılır:
 *   ?hata=1      ilk yükleme başarısız olur, "Tekrar dene" başarılı olur
 *   ?hata=kayit  taşıma işlemleri kaydedilemez
 */
const DELAY_MS = 1000;

export interface BoardData {
  users: User[];
  tasks: Task[];
}

let nextTaskId = Math.max(...data.tasks.map((task) => task.id)) + 1;

function wait(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, DELAY_MS));
}

function simulatedError(): string | null {
  return new URLSearchParams(window.location.search).get('hata');
}

/** attempt: kaçıncı yükleme denemesi olduğu (ilk deneme 1). Yalnızca hata simülasyonu kullanır. */
export async function fetchBoard(attempt: number): Promise<BoardData> {
  await wait();
  if (simulatedError() === '1' && attempt === 1) {
    throw new Error('Pano yüklenemedi');
  }
  return data as BoardData;
}

export async function createTask(newTask: NewTask): Promise<Task> {
  await wait();
  return { ...newTask, id: nextTaskId++, status: 'todo', subtasks: [] };
}

export async function saveStatus(_taskId: number, _status: Status): Promise<void> {
  await wait();
  if (simulatedError() === 'kayit') {
    throw new Error('Durum kaydedilemedi');
  }
}
