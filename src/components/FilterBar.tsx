import type { Filters } from '../domain/filters';
import { PRIORITIES, PRIORITY_LABELS, type User } from '../domain/types';
import styles from './FilterBar.module.css';

interface Props {
  filters: Filters;
  users: User[];
  onChange: (filters: Filters) => void;
}

export function FilterBar({ filters, users, onChange }: Props) {
  function changeAssignee(value: string) {
    const assignee = value === 'all' || value === 'unassigned' ? value : Number(value);
    onChange({ ...filters, assignee });
  }

  return (
    <search className={styles.bar}>
      <label className={styles.search}>
        Başlıkta ara
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </label>

      <label>
        Atanan kişi
        <select
          value={filters.assignee}
          onChange={(event) => changeAssignee(event.target.value)}
        >
          <option value="all">Herkes</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
          <option value="unassigned">Atanmamış</option>
        </select>
      </label>

      <label>
        Öncelik
        <select
          value={filters.priority}
          onChange={(event) =>
            onChange({ ...filters, priority: event.target.value as Filters['priority'] })
          }
        >
          <option value="all">Hepsi</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </label>
    </search>
  );
}
