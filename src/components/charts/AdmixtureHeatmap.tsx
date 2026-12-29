import { Fragment } from 'react';
import type { ProductionRow } from '../../types/qualityControl';
import { luminance, mixColors } from '../../utils/color';
import { formatNumber, isNumber } from '../../utils/format';
import { byPlant } from '../../utils/production';

// Each column runs from a light to the full shade of its colour.
const shades = (hex: string) => ({ lo: mixColors(hex, '#ffffff', 0.55), mid: mixColors(hex, '#ffffff', 0.27), hi: hex });

const HEAT = [
  { key: 'qty', label: 'Qty (m³)', digits: 0, ...shades('#1D5079') },
  { key: 'price', label: 'Avg Unit Price for Admixture', digits: 2, ...shades('#2A9D8F') },
  { key: 'cost', label: 'Admixture Cost/m³', digits: 1, ...shades('#E9A100') },
] as const;

export function AdmixtureHeatmap({ rows, plants }: { rows: ProductionRow[]; plants: string[] }) {
  const data = byPlant(rows, plants).flatMap(({ plant, metrics }) => (metrics ? [{ plant, metrics }] : []));
  const scale = HEAT.map((h) => {
    const values = data.map((d) => d.metrics[h.key]).filter((v): v is number => isNumber(v));
    return [Math.min(...values), Math.max(...values)];
  });

  return (
    <div className="sp-card">
      <div className="sp-toolbar">
        <h2>Admixture Heatmap</h2>
        <span className="qc-sub">Each column has its own scale</span>
      </div>
      <div className="table-scroll qc-scroll-x flush">
        <div className="qc-heat">
          <div className="h">Plant</div>
          {HEAT.map((h) => <div key={h.key} className="h">{h.label}</div>)}
          {data.map(({ plant, metrics }) => (
            <Fragment key={plant}>
              <div className="p">{plant}</div>
              {HEAT.map((h, i) => {
                const v = metrics[h.key];
                if (v === null || !isNumber(v)) {
                  return <div key={h.key} className="v na" title={`${plant}: no admixture recorded`}>—</div>;
                }
                const [lo, hi] = scale[i];
                const t = hi > lo ? (v - lo) / (hi - lo) : 1;
                const background = t < 0.5 ? mixColors(h.lo, h.mid, t * 2) : mixColors(h.mid, h.hi, t * 2 - 1);
                return (
                  <div key={h.key} className="v" style={{ background, color: luminance(background) > 0.2 ? '#1f2d3d' : '#fff' }} title={`${plant} · ${h.label}: ${formatNumber(v, h.digits)}`}>
                    {formatNumber(v, h.digits)}
                  </div>
                );
              })}
            </Fragment>
          ))}
          <div className="key centered">Low → High</div>
          {HEAT.map((h, i) => (
            <div key={h.key} className="key">
              <div style={{ background: `linear-gradient(90deg,${h.lo},${h.mid},${h.hi})` }} />
              <p><span>{formatNumber(scale[i][0], h.digits)}</span><span>{formatNumber(scale[i][1], h.digits)}</span></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
