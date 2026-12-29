import ButtonBase from '@mui/material/ButtonBase';
import clsx from 'clsx';
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { useColumnScroller } from '../../hooks/useColumnScroller';
import type { PrStatusDataset } from '../../types/procurement';
import { exportPrRows } from '../../utils/excel';
import { getColumnValues, getSortLabels, getVisibleRows, NUMERIC_COLUMNS, paginate, type PrTableState } from '../../utils/prTable';
import { SpButton } from '../common/Button';
import { Icon } from '../common/Icon';
import { useToast } from '../common/Toast';
import { ColumnFilterPanel } from '../filters/ColumnFilterPanel';

const PINNED = 3;
const PAGE_SIZES = [25, 50, 100];

interface PrStatusTableProps {
  data: PrStatusDataset;
  state: PrTableState;
  onChange: Dispatch<SetStateAction<PrTableState>>;
}

const statusClass = (value: string) => value.toLowerCase().replace(' ', '-');

export function PrStatusTable({ data, state, onChange }: PrStatusTableProps) {
  const { columns } = data;
  const toast = useToast();
  const searchRef = useRef<HTMLInputElement>(null);
  const [popup, setPopup] = useState<{ column: number; anchor: HTMLElement } | null>(null);
  const closePopup = useCallback(() => setPopup(null), []);
  const { scrollerRef, headRef, step, lefts, scrolled, atStart, atEnd } = useColumnScroller(PINNED, 1);

  const rows = useMemo(() => getVisibleRows(data, state), [data, state]);
  const { pages, current, start, slice } = paginate(rows, state.page, state.size);
  const activeFilters = Object.values(state.filters).filter((v) => v.length).length;
  const columnValues = useMemo(() => (popup ? getColumnValues(data, popup.column) : null), [data, popup]);

  // The popover is anchored to a header cell, so it closes when the table scrolls.
  useEffect(() => {
    const scroller = scrollerRef.current;
    scroller?.addEventListener('scroll', closePopup, { passive: true });
    return () => scroller?.removeEventListener('scroll', closePopup);
  }, [scrollerRef, closePopup]);

  const patch = (change: Partial<PrTableState>) => onChange((s) => ({ ...s, page: 1, ...change }));

  const exportRows = () => exportPrRows(columns, rows).catch(() => toast('Excel export library unavailable offline.'));

  const pinnedProps = (i: number) => (i < PINNED ? { style: { left: lefts[i] ?? 0 } } : {});
  const edge = (i: number) => scrolled && i === PINNED - 1 && 'sp-edge';

  return (
    <div className="sp-card">
      <div className="sp-toolbar">
        <div className="sp-title">
          <h2>All PRs Status</h2>
          <ButtonBase className="sp-dl" aria-label="Export to Excel" title="Export to Excel" onClick={exportRows}>
            <Icon name="download" />
          </ButtonBase>
        </div>
        <div className="sp-actions">
          {activeFilters > 0 && (
            <SpButton onClick={() => { closePopup(); patch({ filters: {} }); }}>
              <Icon name="clearFilters" />
              <span>Clear filters ({activeFilters})</span>
            </SpButton>
          )}
          <div className={clsx('sp-search', state.search !== '' && 'has-value')}>
            <Icon name="search" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search all columns…"
              aria-label="Search table"
              autoComplete="off"
              value={state.search}
              onChange={(e) => patch({ search: e.target.value })}
              onKeyDown={(e) => e.key === 'Escape' && patch({ search: '' })}
            />
            <button type="button" aria-label="Clear search" onClick={() => { patch({ search: '' }); searchRef.current?.focus(); }}>
              <Icon name="x" />
            </button>
          </div>
          <div className="sp-navgroup" role="group" aria-label="Scroll table sideways">
            <SpButton iconOnly aria-label="Scroll table left" disabled={atStart} onClick={() => step(-1)}><Icon name="chevronLeft" /></SpButton>
            <SpButton iconOnly aria-label="Scroll table right" disabled={atEnd} onClick={() => step(1)}><Icon name="chevronRight" /></SpButton>
          </div>
        </div>
      </div>

      <div ref={scrollerRef} className="sp-scroll table-scroll" tabIndex={0} role="region" aria-label="PR table, scrollable">
        <table className="sp-table data-table">
          <thead>
            <tr ref={headRef}>
              {columns.map((column, i) => (
                <th key={column} className={clsx('sp-h', i === 0 && 'first', i < PINNED && 'sp-sticky', edge(i))} {...pinnedProps(i)}>
                  <div className="sp-hd">
                    <span>{column}</span>
                    <button
                      type="button"
                      className={clsx('sp-fbtn', state.filters[i]?.length && 'active')}
                      aria-haspopup="dialog"
                      aria-label={`Filter ${column}`}
                      onClick={(e) => {
                        const anchor = e.currentTarget;
                        setPopup((p) => (p?.column === i ? null : { column: i, anchor }));
                      }}
                    >
                      <Icon name={state.filters[i]?.length ? 'funnel' : 'filter'} />
                    </button>
                  </div>
                </th>
              ))}
              <th className="sp-cap" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {slice.map((row, rowIndex) => (
              <tr key={start + rowIndex} className="group sp-row">
                {row.map((value, i) => (
                  <td key={columns[i]} className={clsx('sp-cell', i === 0 && 'first', i < PINNED && 'sp-sticky', NUMERIC_COLUMNS.has(columns[i]) && 'num', edge(i))} {...pinnedProps(i)}>
                    {columns[i] === 'Status' ? (
                      <span className={clsx('status', statusClass(value))}><i />{value}</span>
                    ) : value === '' ? (
                      <span className="muted">—</span>
                    ) : (
                      value
                    )}
                  </td>
                ))}
                <td className="sp-cap" aria-hidden="true" />
              </tr>
            ))}
            {!slice.length && (
              <tr><td colSpan={columns.length + 1} className="sp-empty">No rows match the current search and filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="sp-footer">
        <span>{rows.length ? `${start + 1}–${start + slice.length} of ${rows.length.toLocaleString()} rows` : '0 rows'}</span>
        <div className="rows-control">
          <label className="rows-control">
            Rows{' '}
            <select value={state.size} onChange={(e) => patch({ size: Number(e.target.value) })}>
              {PAGE_SIZES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <SpButton iconOnly aria-label="Previous page" disabled={current <= 1} onClick={() => patch({ page: current - 1 })}><Icon name="chevronLeft" /></SpButton>
          <span className="ink">{current} / {pages}</span>
          <SpButton iconOnly aria-label="Next page" disabled={current >= pages} onClick={() => patch({ page: current + 1 })}><Icon name="chevronRight" /></SpButton>
        </div>
      </div>

      {popup && columnValues && (
        <ColumnFilterPanel
          key={popup.column}
          anchor={popup.anchor}
          column={columns[popup.column]}
          {...columnValues}
          selected={state.filters[popup.column]}
          sortDirection={state.sort?.column === popup.column ? state.sort.direction : null}
          sortLabels={getSortLabels(columns[popup.column])}
          onClose={closePopup}
          onSort={(direction) => {
            patch({ sort: direction ? { column: popup.column, direction } : null });
            closePopup();
          }}
          onApply={(values) => {
            const filters = { ...state.filters };
            if (values) filters[popup.column] = values;
            else delete filters[popup.column];
            patch({ filters });
            closePopup();
          }}
        />
      )}
    </div>
  );
}
