import clsx from 'clsx';
import { Fragment, useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { PRODUCTION_COLUMNS, type ColumnKind } from '../../data/config/productionColumns';
import { useColumnScroller } from '../../hooks/useColumnScroller';
import { useSessionState } from '../../hooks/useSessionState';
import type { ProductionDataset, ProductionRow } from '../../types/qualityControl';
import { exportProduction } from '../../utils/excel';
import { divide, formatIsoDate, formatNumber, formatPercent, MONTHS } from '../../utils/format';
import { paginate } from '../../utils/prTable';
import { F } from '../../utils/production';
import { filterProduction, getFilterValues, toCells, type CellFilters } from '../../utils/productionTable';
import { SpButton } from '../common/Button';
import { Icon } from '../common/Icon';
import { useToast } from '../common/Toast';
import { ValueTreeFilterPanel } from '../filters/ValueTreeFilterPanel';

const PAGE_SIZES = [25, 50, 100];
const isNumeric = (kind: ColumnKind) => kind === 'n' || kind === 'p';

function Cell({ value, kind }: { value: string | number | null; kind: ColumnKind }) {
  if (value === null || value === '') return <span className="muted">—</span>;
  if (kind === 'n') return formatNumber(value, 2, 0);
  if (kind === 'p') return formatPercent(value);
  if (kind === 'date') return formatIsoDate(String(value));
  return <span dir="auto">{value}</span>;
}

function Materials({ data, row }: { data: ProductionDataset; row: ProductionRow }) {
  const po = String(row[F.po]);
  const list = data.materials[po];
  return (
    <div className="vm-detail-inner">
      <div className="vm-nested-heading"><span className="dot" />Materials for PO {po}</div>
      {list ? (
        <div className="vm-nested-wrap">
          <table className="vm-nested-table">
            <thead><tr><th className="al">Material Name</th><th className="ar">Qty</th><th className="ar">Qty/m³</th></tr></thead>
            <tbody>
              {list.map(([n, q]) => (
                <tr key={n}>
                  <td dir="auto">{data.materialNames[n]}</td>
                  <td className="num">{formatNumber(q, 2, 0)}</td>
                  <td className="num">{formatNumber(divide(q, row[F.qty]), 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">No raw material records were found for this PO.</p>
      )}
    </div>
  );
}

interface ProductionTableProps {
  data: ProductionDataset;
  /** Records of the selected month, before column filters. */
  rows: ProductionRow[];
  year: number;
  month: number;
}

export function ProductionTable({ data, rows: monthRows, year, month }: ProductionTableProps) {
  const icePrice = data.icePrice ?? null;
  const [filters, setFilters] = useSessionState<CellFilters>('qc.productionFilters', {});
  const [popup, setPopup] = useState<{ column: number; anchor: HTMLElement } | null>(null);
  const closePopup = useCallback(() => setPopup(null), []);
  const rows = useMemo(() => filterProduction(monthRows, filters, icePrice), [monthRows, filters, icePrice]);
  const popupValues = useMemo(() => (popup ? getFilterValues(monthRows, filters, popup.column, icePrice) : []), [popup, monthRows, filters, icePrice]);
  const activeFilters = Object.keys(filters).length;
  const [view, setView] = useSessionState('qc.production', { page: 1, size: 50, open: [] as number[], month });
  // Changing the month starts again from the first page with every row closed.
  const stale = view.month !== month;
  const open = stale ? [] : view.open;
  const { pages, current, start, slice } = paginate(rows, stale ? 1 : view.page, view.size);
  const { scrollerRef, headRef, step, width, atStart, atEnd } = useColumnScroller(2);
  const toast = useToast();

  useEffect(() => {
    if (!stale) return;
    setView((v) => ({ ...v, page: 1, open: [], month }));
    scrollerRef.current?.scrollTo(0, 0);
  }, [stale, month, setView, scrollerRef]);

  const goTo = (page: number, size = view.size) => {
    setView({ page, size, open, month });
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  };
  const toggle = (po: number) =>
    setView({ page: current, size: view.size, month, open: open.includes(po) ? open.filter((p) => p !== po) : [...open, po] });

  // The popover is anchored to a header cell, so it closes when the table scrolls.
  useEffect(() => {
    const scroller = scrollerRef.current;
    scroller?.addEventListener('scroll', closePopup, { passive: true });
    return () => scroller?.removeEventListener('scroll', closePopup);
  }, [scrollerRef, closePopup]);

  const applyFilter = (column: number, values: string[] | undefined) => {
    const next = { ...filters };
    if (values) next[column] = values;
    else delete next[column];
    setFilters(next);
    closePopup();
    goTo(1);
  };
  const clearFilters = () => {
    setFilters({});
    setView({ page: 1, size: view.size, open, month });
    closePopup();
  };

  const exportRows = () => exportProduction(data, rows, year, month).catch(() => toast('Excel export library unavailable offline.'));

  return (
    <div className="sp-card">
      <div className="sp-toolbar">
        <h2>Production Details</h2>
        <div className="sp-actions">
          {activeFilters > 0 && (
            <SpButton onClick={clearFilters}>
              <Icon name="clearFilters" />
              <span>Clear filters ({activeFilters})</span>
            </SpButton>
          )}
          <div className="sp-navgroup" role="group" aria-label="Scroll table sideways">
            <SpButton iconOnly aria-label="Scroll table left" disabled={atStart} onClick={() => step(-1)}><Icon name="chevronLeft" /></SpButton>
            <SpButton iconOnly aria-label="Scroll table right" disabled={atEnd} onClick={() => step(1)}><Icon name="chevronRight" /></SpButton>
          </div>
          <SpButton className="qc-export" disabled={!rows.length} onClick={exportRows}><Icon name="fileDown" />Export Excel</SpButton>
        </div>
      </div>
      <div ref={scrollerRef} className="sp-scroll table-scroll prod-scroll" style={{ '--qc-view': width ? `${width}px` : '100%' } as CSSProperties} tabIndex={0} role="region" aria-label="Production table, scrollable">
        <table className="sp-table qc-prod data-table">
          <thead>
            <tr ref={headRef}>
              <th className="sp-h first sp-sticky"><span className="sr-only">Expand</span></th>
              {PRODUCTION_COLUMNS.map(({ label, kind }, i) => (
                <th key={label} className={clsx('sp-h', isNumeric(kind) && 'text-right', i === 0 && 'sp-sticky', i === PRODUCTION_COLUMNS.length - 1 && 'last')}>
                  <div className="sp-hd">
                    <span>{label}</span>
                    <button
                      type="button"
                      className={clsx('sp-fbtn', filters[i] && 'active')}
                      aria-haspopup="dialog"
                      aria-expanded={popup?.column === i}
                      aria-label={`Filter ${label}`}
                      onClick={(e) => {
                        const anchor = e.currentTarget;
                        setPopup((p) => (p?.column === i ? null : { column: i, anchor }));
                      }}
                    >
                      <Icon name={filters[i] ? 'funnel' : 'filter'} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((row) => {
              const po = row[F.po];
              const expanded = open.includes(po);
              const cells = toCells(row, icePrice);
              return (
                <Fragment key={po}>
                  <tr className={clsx('r', expanded && 'open')}>
                    <td className="sp-sticky">
                      <button type="button" className="vm-chevron" aria-expanded={expanded} aria-label={`Materials for PO ${po}`} onClick={() => toggle(po)}>
                        <Icon name="chevronRight" strokeWidth={2.25} className="chevron-svg" />
                      </button>
                    </td>
                    {PRODUCTION_COLUMNS.map(({ label, kind }, i) => (
                      <td key={label} className={clsx(isNumeric(kind) && 'num')}><Cell value={cells[i]} kind={kind} /></td>
                    ))}
                  </tr>
                  {expanded && (
                    <tr className="d vm-detail-row">
                      <td colSpan={PRODUCTION_COLUMNS.length + 1}><Materials data={data} row={row} /></td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {!slice.length && (
              <tr><td colSpan={PRODUCTION_COLUMNS.length + 1} className="sp-empty">No production records match this month and the column filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="sp-footer">
        <span>{rows.length ? `${start + 1}–${start + slice.length} of ${formatNumber(rows.length)} rows · ${MONTHS[month]} ${year}` : '0 rows'}</span>
        <div className="rows-control">
          <label className="rows-control">
            Rows{' '}
            <select value={view.size} onChange={(e) => goTo(1, Number(e.target.value))}>
              {PAGE_SIZES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <SpButton disabled={current <= 1} onClick={() => goTo(current - 1)}>Previous</SpButton>
          <span className="ink">{current} / {pages}</span>
          <SpButton disabled={current >= pages} onClick={() => goTo(current + 1)}>Next</SpButton>
        </div>
      </div>
      {popup && (
        <ValueTreeFilterPanel
          key={popup.column}
          anchor={popup.anchor}
          column={PRODUCTION_COLUMNS[popup.column].label}
          kind={PRODUCTION_COLUMNS[popup.column].kind}
          values={popupValues}
          selected={filters[popup.column]}
          onClose={closePopup}
          onApply={(values) => applyFilter(popup.column, values)}
        />
      )}
    </div>
  );
}
