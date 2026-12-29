import clsx from 'clsx';
import { useCallback, useState } from 'react';
import { useSessionState } from '../../hooks/useSessionState';
import type { PlantMetrics, ProductionRow } from '../../types/qualityControl';
import { formatNumber, formatPercent, isNumber } from '../../utils/format';
import { aggregate, F, trailingMonths } from '../../utils/production';
import { SpButton } from '../common/Button';
import { FloatingPanel } from '../filters/FloatingPanel';

const METRICS: [string, keyof PlantMetrics, (v: number | null) => string][] = [
  ['Qty', 'qty', (v) => formatNumber(v, 1)],
  ['Avg. Str.', 'str', (v) => formatNumber(v, 1)],
  ['Avg. Cement Content', 'cem', (v) => formatNumber(v)],
  ['Admixture Dose/m³', 'dose', (v) => formatNumber(v, 1)],
  ['Avg. Unit Price', 'price', (v) => formatNumber(v, 1)],
  ['Admixture Cost/m³', 'cost', (v) => formatNumber(v)],
  ['Admixture Ratio %', 'ratio', formatPercent],
  ['Admixture Total Value', 'value', (v) => formatNumber(v)],
];

export function PlantSummaryTable({ rows, plants }: { rows: ProductionRow[]; plants: string[] }) {
  const [count, setCount] = useSessionState('qc.summaryMonths', 3);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = useCallback(() => setAnchor(null), []);
  const months = trailingMonths(rows, count);
  const empty = months.filter((m) => !m.rows.length).map((m) => m.label);

  const line = (name: string, pick: (list: ProductionRow[]) => ProductionRow[], total = false) => {
    const values = months.map((m) => aggregate(pick(m.rows)));
    return (
      <tr key={name} className={clsx(total && 'total')}>
        <td>{name}</td>
        {METRICS.map(([, key, format]) =>
          values.map((x, i) => {
            const v = x ? x[key] : null;
            return <td key={`${key}-${i}`} className={clsx(i === 0 && 'g', !isNumber(v) && 'na')}>{format(v)}</td>;
          }),
        )}
      </tr>
    );
  };

  return (
    <div className="sp-card">
      <div className="sp-toolbar">
        <h2>Plant Summary</h2>
        <div className="qc-n">
          Last{' '}
          <SpButton aria-haspopup="listbox" aria-expanded={!!anchor} aria-label="Number of months" onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}>
            {count} ▾
          </SpButton>{' '}
          Months
        </div>
      </div>
      <div className="sp-scroll table-scroll plant-scroll" tabIndex={0} role="region" aria-label="Plant Summary table">
        <table className="qc-ps">
          <thead>
            <tr>
              <th rowSpan={2}>Plant</th>
              {METRICS.map(([label]) => <th key={label} className="g" colSpan={count}>{label}</th>)}
            </tr>
            <tr>
              {METRICS.map(([label]) => months.map((m, i) => <th key={`${label}-${m.label}`} className={clsx(i === 0 && 'g')}>{m.label}</th>))}
            </tr>
          </thead>
          <tbody>
            {plants.map((p) => line(p, (list) => list.filter((r) => r[F.plant] === p)))}
            {line('Reliance', (list) => list, true)}
          </tbody>
        </table>
      </div>
      <p className="qc-note">{empty.length > 0 && `No production data loaded for ${empty.join(', ')}; shown as —.`}</p>
      {anchor && (
        <FloatingPanel anchor={anchor} className="qc-pop" label="Number of months" left={(rect, width) => rect.right - width} onClose={close} closeOnViewportChange>
          <div className="pop-list">
            {[2, 3, 4, 5].map((n) => (
              <button key={n} type="button" className={clsx(n === count && 'on')} onClick={() => { setCount(n); close(); }}>{n}</button>
            ))}
          </div>
        </FloatingPanel>
      )}
    </div>
  );
}
