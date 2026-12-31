import { type Filters, matchesFilters, NO_FILTERS } from '../domain/filters';
import type { Task, User } from '../domain/types';
import { workloadOf } from '../domain/workload';
import styles from './TeamStrip.module.css';

type Assignee = Filters['assignee'];

interface Props {
  tasks: Task[];
  users: User[];
  today: string;
  selected: Assignee;
  onSelect: (assignee: Assignee) => void;
}

/**
 * Hem kişi filtresi hem ekibin iş yükü. Çubuğun uzunluğu açık iş sayısını,
 * kırmızı kısmı gecikenleri gösterir; en yüklü kişinin çubuğu tam boydur.
 */
export function TeamStrip({ tasks, users, today, selected, onSelect }: Props) {
  const everyone = workloadOf(tasks, today);
  const people = [
    ...users.map((user) => ({ assignee: user.id as Assignee, name: user.name })),
    { assignee: 'unassigned' as Assignee, name: 'Atanmamış' },
  ].map((person) => ({
    ...person,
    ...workloadOf(
      tasks.filter((task) => matchesFilters(task, { ...NO_FILTERS, assignee: person.assignee })),
      today,
    ),
  }));
  const highestLoad = Math.max(...people.map((person) => person.open), 1);

  return (
    <div className={styles.strip} role="group" aria-label="Atanan kişiye göre filtrele">
      <button type="button" aria-pressed={selected === 'all'} onClick={() => onSelect('all')}>
        <span className={styles.name}>Herkes</span>
        <span>
          {everyone.open} açık, {everyone.overdue} gecikmiş
        </span>
      </button>

      {people.map(({ assignee, name, open, overdue }) => (
        <button
          key={assignee}
          type="button"
          aria-pressed={selected === assignee}
          onClick={() => onSelect(selected === assignee ? 'all' : assignee)}
        >
          <span className={styles.name}>{name}</span>
          <span>
            {open} açık, {overdue} gecikmiş
          </span>
          <span className={styles.track} aria-hidden="true">
            <span className={styles.overdue} style={{ width: `${(overdue / highestLoad) * 100}%` }} />
            <span
              className={styles.onTime}
              style={{ width: `${((open - overdue) / highestLoad) * 100}%` }}
            />
          </span>
        </button>
      ))}
    </div>
  );
}
