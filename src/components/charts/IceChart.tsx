import type { CSSProperties } from 'react';
import type { ProductionRow } from '../../types/qualityControl';
import { formatNumber } from '../../utils/format';
import { iceByPlant, niceMax } from '../../utils/production';

const ICE_COLOR = '#1d5079';
const TOTAL_COLOR = '#2A9D8F';

export function IceChart({ rows, plants }: { rows: ProductionRow[]; plants: string[] }) {
  const { data, totalIce } = iceByPlant(rows, plants);
  const max = niceMax(Math.max(0, ...data.map((d) => d.total)));

  const bar = (value: number, color: string, label: string) => (
    <div className="qc-ice-bar" style={{ height: `${(value / max) * 100}%`, background: color }} title={`${label}: ${formatNumber(value, 1)} m³`}>
      <b>{formatNumber(value, 0)}</b>
    </div>
  );

  return (
    <div className="sp-card">
      <div className="sp-toolbar"><h2>Ice Mix Production &amp; Ice Consumption</h2></div>
      <div className="qc-legend">
        <span><i style={{ background: ICE_COLOR }} />Ice Mix Volume (m³)</span>
        <span><i style={{ background: TOTAL_COLOR }} />Total Production Volume (m³)</span>
        <span><i style={{ background: 'var(--color-table-head)', border: '1px solid var(--color-line)' }} />Ice Mix %</span>
        <span><i style={{ background: '#65B9AA' }} />Plant Contribution</span>
      </div>
      <div className="qc-scroll-x table-scroll">
        <div className="qc-ice">
          {data.length ? (
            <>
              <div className="qc-ice-axis">
                {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ bottom: `${i * 25}%` }}>{formatNumber((max * i) / 4, 1, 0)}</span>)}
              </div>
              <div className="qc-ice-cols">
                {data.map((d) => {
                  const share = totalIce ? (d.ice / totalIce) * 100 : 0;
                  return (
                    <div key={d.plant} className="qc-ice-col" title={`${d.plant}: ${d.records} of ${d.count} mixes use ice`}>
                      <div className="qc-ice-info">
                        <span>{d.plant}</span>
                        <small>Ice kg/m³</small>
                        <strong>{d.perM3 === null ? '—' : `${formatNumber(d.perM3, 2)} /kg`}</strong>
                        <div className="qc-ice-foot">
                          <div>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 21V10l6 4v-4l6 4V3h5l1 18z" />
                            </svg>
                            Plant Contribution
                          </div>
                          <div>
                            <i style={{ '--p': `${share}%` } as CSSProperties} aria-hidden="true" />
                            <b>{totalIce ? `${formatNumber(share, 1)}%` : '—'}</b>
                          </div>
                        </div>
                      </div>
                      <div className="qc-ice-plot">
                        {bar(d.qty, ICE_COLOR, 'Ice mix volume')}
                        {bar(d.total, TOTAL_COLOR, 'Total production volume')}
                      </div>
                      <div className="qc-ice-name">{d.plant}</div>
                      <span className="qc-ratio">{formatNumber((d.records / d.count) * 100, 1)}%</span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="qc-note">No plants used ice this month.</p>
          )}
        </div>
      </div>
    </div>
  );
}
