import { useState } from 'react';
import type { ColumnKind } from '../../data/config/productionColumns';
import { filterLabel, LONG_MONTHS, searchText } from '../../utils/productionTable';
import { SpButton } from '../common/Button';
import { FloatingPanel } from './FloatingPanel';

interface ValueTreeFilterPanelProps {
  anchor: HTMLElement;
  column: string;
  kind: ColumnKind;
  values: string[];
  selected: string[] | undefined;
  /** undefined removes the filter */
  onApply: (values: string[] | undefined) => void;
  onClose: () => void;
}

interface CheckProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
}

function Check({ checked, indeterminate = false, onChange }: CheckProps) {
  return (
    <input type="checkbox" checked={checked} ref={(node) => { if (node) node.indeterminate = indeterminate; }} onChange={(e) => onChange(e.target.checked)} />
  );
}

const indent = (depth: number) => ({ paddingLeft: `${depth * 1.25}rem` });

/** Checklist filter; dates are grouped as year > month > day. */
export function ValueTreeFilterPanel({ anchor, column, kind, values, selected, onApply, onClose }: ValueTreeFilterPanelProps) {
  const isDate = kind === 'date';
  const [draft, setDraft] = useState(() => new Set(selected ?? values));
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(() => new Set(values.filter(Boolean).map((v) => v.slice(0, 4))));
  const search = query.trim().toLowerCase();
  const matches = values.filter((v) => searchText(v, kind).includes(search));

  const set = (list: string[], checked: boolean) =>
    setDraft((previous) => {
      const next = new Set(previous);
      list.forEach((v) => (checked ? next.add(v) : next.delete(v)));
      return next;
    });
  const toggle = (id: string) =>
    setOpen((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const leaf = (value: string, name: string, depth: number) => (
    <li key={value} style={indent(depth)}>
      <label>
        <Check checked={draft.has(value)} onChange={(c) => set([value], c)} />
        <span className="t" dir="auto">{name}</span>
      </label>
    </li>
  );

  // A year is 4 characters of the ISO date, a month 7.
  const node = (id: string, name: string, depth: number): React.ReactNode[] => {
    const days = matches.filter((v) => v.startsWith(id));
    const shown = open.has(id) || search !== '';
    const all = days.every((v) => draft.has(v));
    const row = (
      <li key={id} className="qc-node" style={indent(depth)}>
        <button type="button" className="qc-tw" aria-expanded={shown} aria-label={`Expand ${name}`} onClick={() => toggle(id)}>{shown ? '−' : '+'}</button>
        <label>
          <Check checked={all} indeterminate={!all && days.some((v) => draft.has(v))} onChange={(c) => set(days, c)} />
          <span className="t">{name}</span>
        </label>
      </li>
    );
    if (!shown) return [row];
    const children =
      id.length === 4
        ? [...new Set(days.map((v) => v.slice(0, 7)))].flatMap((m) => node(m, LONG_MONTHS[Number(m.slice(5)) - 1], 1))
        : days.map((v) => leaf(v, v.slice(8), 3));
    return [row, ...children];
  };

  const items = isDate
    ? [
        ...[...new Set(matches.filter(Boolean).map((v) => v.slice(0, 4)))].flatMap((y) => node(y, y, 0)),
        ...(matches.includes('') ? [leaf('', '(Blanks)', 0)] : []),
      ]
    : matches.map((v) => leaf(v, filterLabel(v, kind), 0));

  const apply = () => {
    // With a search typed, only the ticked search results are kept (Excel behaviour).
    const keep = matches.filter((v) => draft.has(v));
    onApply(keep.length === values.length ? undefined : keep);
  };

  return (
    <FloatingPanel anchor={anchor} className="sp-pop qc-f" label={`Filter ${column}`} left={(rect) => rect.left - 120} onClose={onClose} closeOnViewportChange>
      <input type="search" placeholder={isDate ? 'Search dates…' : 'Search values…'} aria-label="Search values" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="tools">
        <button type="button" onClick={() => set(matches, true)}>Select all</button>
        <button type="button" onClick={() => set(matches, false)}>Deselect all</button>
      </div>
      <ul className="box">{items.length ? items : <li className="sp-empty">No values</li>}</ul>
      <div className="foot">
        <SpButton onClick={() => onApply(undefined)}>Clear</SpButton>
        <SpButton primary disabled={!matches.some((v) => draft.has(v))} onClick={apply}>Apply</SpButton>
      </div>
    </FloatingPanel>
  );
}
