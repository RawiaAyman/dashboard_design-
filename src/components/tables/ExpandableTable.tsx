import clsx from 'clsx';
import { Fragment, type ReactNode } from 'react';
import { useSessionState } from '../../hooks/useSessionState';
import { Icon } from '../common/Icon';

export interface ExpandableColumn<T> {
  label: string;
  align?: 'right';
  cellClass: string;
  title?: (row: T) => string;
  render: (row: T) => ReactNode;
}

interface ExpandableTableProps<T> {
  id: string;
  label: string;
  columns: ExpandableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  renderDetail: (row: T) => ReactNode;
}

/** Table whose rows open independently to show a nested panel. */
export function ExpandableTable<T>({ id, label, columns, rows, rowKey, renderDetail }: ExpandableTableProps<T>) {
  const [open, setOpen] = useSessionState<string[]>(`expanded.${id}`, []);
  const toggle = (key: string) => setOpen((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));

  return (
    <div className="vm-exp-scroll table-scroll" role="region" aria-label={label}>
      <table className="vm-exp-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.label} className={c.align === 'right' ? 'ar' : 'al'}>{c.label}</th>
            ))}
            <th className="w-expand ar" aria-label="Expand row" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const key = rowKey(row);
            const expanded = open.includes(key);
            return (
              <Fragment key={key}>
                <tr
                  className={clsx('vm-parent-row', expanded && 'is-expanded')}
                  tabIndex={0}
                  role="button"
                  aria-expanded={expanded}
                  onClick={() => toggle(key)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    toggle(key);
                  }}
                >
                  {columns.map((c) => (
                    <td key={c.label} className={c.cellClass} title={c.title?.(row)}>{c.render(row)}</td>
                  ))}
                  <td className="ar">
                    <span className="vm-chevron">
                      <Icon name="chevronRight" strokeWidth={2.25} className="chevron-svg" />
                    </span>
                  </td>
                </tr>
                {expanded && (
                  <tr className="vm-detail-row">
                    <td colSpan={columns.length + 1} className="vm-detail-cell">
                      <div className="vm-detail-inner">{renderDetail(row)}</div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
