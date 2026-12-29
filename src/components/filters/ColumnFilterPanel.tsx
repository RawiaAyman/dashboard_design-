import clsx from 'clsx';
import { useState } from 'react';
import type { SortDirection } from '../../utils/prTable';
import { SpButton } from '../common/Button';
import { Icon } from '../common/Icon';
import { FloatingPanel } from './FloatingPanel';

const MAX_LISTED = 300;

interface ColumnFilterPanelProps {
  anchor: HTMLElement;
  column: string;
  values: string[];
  counts: Map<string, number>;
  selected: string[] | undefined;
  sortDirection: SortDirection | null;
  sortLabels: [string, string];
  onSort: (direction: SortDirection | null) => void;
  /** undefined removes the filter */
  onApply: (values: string[] | undefined) => void;
  onClose: () => void;
}

const label = (v: string) => (v === '' ? '(Blanks)' : v);

export function ColumnFilterPanel({ anchor, column, values, counts, selected, sortDirection, sortLabels, onSort, onApply, onClose }: ColumnFilterPanelProps) {
  const [draft, setDraft] = useState(() => new Set(selected ?? values));
  const [query, setQuery] = useState('');
  const matches = values.filter((v) => label(v).toLowerCase().includes(query.toLowerCase()));

  const update = (change: (next: Set<string>) => void) =>
    setDraft((previous) => {
      const next = new Set(previous);
      change(next);
      return next;
    });

  return (
    <FloatingPanel anchor={anchor} className="sp-pop" label={`Filter ${column}`} left={(rect) => rect.left - 120} onClose={onClose}>
      {([1, -1] as const).map((direction, i) => (
        <button
          key={direction}
          type="button"
          className={clsx('opt', sortDirection === direction && 'on')}
          onClick={() => onSort(sortDirection === direction ? null : direction)}
        >
          <Icon name={direction === 1 ? 'sortAsc' : 'sortDesc'} />
          {sortLabels[i]}
        </button>
      ))}
      <input type="search" placeholder="Search values…" aria-label="Search values" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="tools">
        <button type="button" onClick={() => update((next) => matches.forEach((v) => next.add(v)))}>Select all</button>
        <button type="button" onClick={() => update((next) => matches.forEach((v) => next.delete(v)))}>Clear all</button>
      </div>
      <ul className="box">
        {matches.slice(0, MAX_LISTED).map((v) => (
          <li key={v}>
            <label>
              <input type="checkbox" checked={draft.has(v)} onChange={(e) => update((next) => (e.target.checked ? next.add(v) : next.delete(v)))} />
              <span className="t">{label(v)}</span>
              <span className="n">{counts.get(v)}</span>
            </label>
          </li>
        ))}
        {!matches.length && <li className="sp-empty pop-empty">No values</li>}
      </ul>
      <div className="foot">
        <SpButton disabled={!selected} onClick={() => onApply(undefined)}>Clear filter</SpButton>
        <SpButton primary disabled={draft.size === 0} onClick={() => onApply(draft.size === values.length ? undefined : [...draft])}>OK</SpButton>
      </div>
    </FloatingPanel>
  );
}
