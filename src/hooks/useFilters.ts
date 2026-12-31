import { useEffect, useState } from 'react';
import { type Filters, NO_FILTERS } from '../domain/filters';
import { PRIORITIES, type Priority } from '../domain/types';

/** Adres elle değiştirilebildiği için tanınmayan değerler yok sayılır. */
function readFilters(): Filters {
  const params = new URLSearchParams(window.location.search);
  const assignee = params.get('kisi');
  const priority = params.get('oncelik') as Priority;

  return {
    search: params.get('ara') ?? '',
    assignee: assignee === 'yok' ? 'unassigned' : Number(assignee) || 'all',
    priority: PRIORITIES.includes(priority) ? priority : 'all',
  };
}

function writeFilters({ search, assignee, priority }: Filters) {
  const url = new URL(window.location.href);
  const values = {
    ara: search.trim(),
    kisi: assignee === 'all' ? '' : assignee === 'unassigned' ? 'yok' : String(assignee),
    oncelik: priority === 'all' ? '' : priority,
  };

  for (const [name, value] of Object.entries(values)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.replaceState(null, '', url);
}

/** Filtreleri adres satırında tutar: sayfa yenilenince kaybolmaz, bağlantı paylaşılabilir. */
export function useFilters() {
  const [filters, setFilters] = useState(readFilters);

  useEffect(() => writeFilters(filters), [filters]);

  return { filters, setFilters, clearFilters: () => setFilters(NO_FILTERS) };
}
