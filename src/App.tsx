import { useState } from 'react';
import styles from './App.module.css';
import { Board } from './components/Board';
import { FilterBar } from './components/FilterBar';
import { LoadingBoard } from './components/LoadingBoard';
import { NewTaskDialog } from './components/NewTaskDialog';
import { StatusMessage } from './components/StatusMessage';
import { TeamStrip } from './components/TeamStrip';
import { todayIso } from './domain/dates';
import { compareByDueDate, hasActiveFilters, matchesFilters } from './domain/filters';
import { type NewTask, type Status, STATUS_LABELS, type Task } from './domain/types';
import { useBoard } from './hooks/useBoard';
import { useFilters } from './hooks/useFilters';

export function App() {
  const board = useBoard();
  const { filters, setFilters, clearFilters } = useFilters();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [notice, setNotice] = useState('');
  /** En son taşınan veya eklenen görev; uzun sütunda kaybolmasın diye gösterilir. */
  const [revealedId, setRevealedId] = useState<number | null>(null);

  const today = todayIso();
  const visibleTasks = board.tasks
    .filter((task) => matchesFilters(task, filters))
    .sort(compareByDueDate);

  async function handleMove(task: Task, to: Status) {
    setRevealedId(task.id);
    setNotice(`“${task.title}” ${STATUS_LABELS[to]} sütununa taşındı.`);
    const saved = await board.moveTask(task, to);
    if (!saved) {
      setNotice(
        `“${task.title}” kaydedilemedi ve ${STATUS_LABELS[task.status]} sütununa geri alındı.`,
      );
    }
  }

  async function handleAdd(newTask: NewTask) {
    const task = await board.addTask(newTask);
    setIsDialogOpen(false);
    setRevealedId(task.id);
    setNotice(
      matchesFilters(task, filters)
        ? `“${task.title}” To Do sütununa eklendi.`
        : `“${task.title}” eklendi, ancak seçili filtrelere uymadığı için görünmüyor.`,
    );
  }

  function renderTasks() {
    if (visibleTasks.length === 0 && hasActiveFilters(filters)) {
      return (
        <StatusMessage
          title="Eşleşen görev yok"
          action={{ label: 'Filtreleri temizle', onClick: clearFilters }}
        >
          Arama ve filtrelerin hepsine birden uyan bir görev bulunamadı.
        </StatusMessage>
      );
    }

    return (
      <Board
        tasks={visibleTasks}
        users={board.users}
        saves={board.saves}
        today={today}
        revealedId={revealedId}
        onMove={handleMove}
        onToggleSubtask={board.toggleSubtask}
      />
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Görev panosu</h1>
        <button
          type="button"
          className={styles.newTask}
          disabled={board.phase !== 'ready'}
          onClick={() => setIsDialogOpen(true)}
        >
          Yeni görev
        </button>
        <FilterBar filters={filters} onChange={setFilters} />
      </header>

      <main className={styles.main}>
        {board.phase === 'loading' && <LoadingBoard />}

        {board.phase === 'error' && (
          <StatusMessage
            title="Görevler yüklenemedi"
            action={{ label: 'Tekrar dene', onClick: board.retry }}
          >
            Sunucudan yanıt alınamadı. Bağlantınızı kontrol edip tekrar deneyin.
          </StatusMessage>
        )}

        {board.phase === 'ready' && (
          <>
            <TeamStrip
              tasks={board.tasks}
              users={board.users}
              today={today}
              selected={filters.assignee}
              onSelect={(assignee) => setFilters({ ...filters, assignee })}
            />
            {renderTasks()}
          </>
        )}
      </main>

      {/* Ekran okuyucunun değişiklikleri duyması için bu alan hep sayfada durur. */}
      <div className={styles.notice} role="status">
        {notice && (
          <p>
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')}>
              Kapat
            </button>
          </p>
        )}
      </div>

      {isDialogOpen && (
        <NewTaskDialog
          users={board.users}
          today={today}
          onSubmit={handleAdd}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </div>
  );
}
