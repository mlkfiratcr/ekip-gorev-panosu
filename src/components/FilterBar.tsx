import type { Filters } from '../domain/filters';
import { PRIORITIES, PRIORITY_LABELS } from '../domain/types';
import styles from './FilterBar.module.css';

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

/** Başlık araması ve öncelik. Kişi filtresi TeamStrip içinde. */
export function FilterBar({ filters, onChange }: Props) {
  return (
    <search className={styles.bar}>
      <label>
        Başlıkta ara
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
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
