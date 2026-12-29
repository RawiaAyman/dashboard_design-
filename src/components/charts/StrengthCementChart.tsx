import { useEffect, useState } from 'react';
import { useSessionState } from '../../hooks/useSessionState';
import type { CementFilter, ProductionRow } from '../../types/qualityControl';
import { formatNumber, formatPercent } from '../../utils/format';
import { byPlant, CEMENT_FILTERS, niceMax } from '../../utils/production';
import { SegmentedControl } from '../filters/SegmentedControl';

const TYPES: { id: CementFilter; name: string }[] = [{ id: 'all', name: 'All' }, { id: 'opc', name: 'OPC-SRC' }, { id: 'cem3', name: 'CEMIII' }];
const TICKS = [0, 1, 2, 3, 4];

export function StrengthCementChart({ rows, plants }: { rows: ProductionRow[]; plants: string[] }) {
  const [type, setType] = useSessionState<CementFilter>('qc.cementType', 'all');
  // Bars start at zero and grow into place.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Axis limits come from every cement type, so bars stay comparable when switching.
  const every = Object.values(CEMENT_FILTERS).flatMap((f) => byPlant(rows.filter(f), plants)).flatMap((x) => (x.metrics ? [x.metrics] : []));
  const sMax = niceMax(Math.max(0, ...every.map((m) => m.str || 0)));
  const cMax = niceMax(Math.max(0, ...every.map((m) => m.cem || 0)));
  const axis = (max: number) => TICKS.map((i) => <span key={i} style={{ bottom: `${i * 25}%` }}>{formatNumber((max * i) / 4, 1, 0)}</span>);

  return (
    <div className="sp-card">
      <div className="sp-toolbar">
        <h2>Str and Cement Content vs Ratio</h2>
        <SegmentedControl label="Cement type" options={TYPES} value={type} onChange={setType} />
      </div>
      <div className="qc-legend">
        <span><i style={{ background: '#1d5079' }} />Avg Strength (MPa, left axis)</span>
        <span><i style={{ background: '#2A9D8F' }} />Avg Cement Content (kg/m³, right axis)</span>
        <span><i style={{ background: '#EAEAD7', border: '1px solid #c9c9ad' }} />Admixture Ratio (admixture ÷ cement)</span>
      </div>
      <div className="qc-scroll-x table-scroll">
        <div className="qc-bars">
          <div className="qc-axis l">{axis(sMax)}</div>
          <div className="qc-plot">
            {TICKS.map((i) => <div key={i} className="qc-gridline" style={{ top: `${17 - (i * 17) / 4}rem` }} />)}
            <div className="qc-groups">
              {byPlant(rows.filter(CEMENT_FILTERS[type]), plants).map(({ plant, metrics }) => {
                const m = metrics && metrics.qty > 0 ? metrics : null;
                const bar = (className: string, value: number | null | undefined, max: number, digits: number) => (
                  <div className={`qc-bar ${className}`} style={{ height: ready && m ? `${((value ?? 0) / max) * 100}%` : 0 }}>
                    <b>{m ? formatNumber(value, digits) : ''}</b>
                  </div>
                );
                return (
                  // Only plants that produced the chosen cement type are shown.
                  <div
                    key={plant}
                    className="qc-group"
                    hidden={!m}
                    title={m ? `${plant}\nAvg Strength: ${formatNumber(m.str, 1)} MPa\nAvg Cement Content: ${formatNumber(m.cem, 1)} kg/m³\nAdmixture Ratio: ${formatPercent(m.ratio)}\nQty: ${formatNumber(m.qty, 1, 0)} m³` : undefined}
                  >
                    <div className="qc-pair">
                      {bar('s', m?.str, sMax, 1)}
                      {bar('c', m?.cem, cMax, 0)}
                    </div>
                    <div className="qc-xl">{plant}</div>
                    <span className="qc-ratio">{m ? formatPercent(m.ratio) : '—'}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="qc-axis r">{axis(cMax)}</div>
        </div>
      </div>
    </div>
  );
}
