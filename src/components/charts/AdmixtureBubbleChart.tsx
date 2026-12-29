import Portal from '@mui/material/Portal';
import { useEffect, useState } from 'react';
import { useSessionState } from '../../hooks/useSessionState';
import { useElementSize } from '../../hooks/useElementSize';
import type { ProductionRow } from '../../types/qualityControl';
import { isPlottable, layoutBubbles, type BubbleSize } from '../../utils/bubbleLayout';
import { formatNumber, formatPercent } from '../../utils/format';
import { byPlant } from '../../utils/production';

const SIZES: [BubbleSize, string][] = [['value', 'Admixture Total Value'], ['cost', 'Admixture Cost/m³']];

interface TipState { plant: string; x: number; y: number }

export function AdmixtureBubbleChart({ rows, plants }: { rows: ProductionRow[]; plants: string[] }) {
  const [boxRef, { width, height }] = useElementSize<HTMLDivElement>();
  const [tip, setTip] = useState<TipState | null>(null);
  const [sizeBy, setSizeBy] = useSessionState<BubbleSize>('qc.bubbleSize', 'value');

  useEffect(() => {
    const hide = () => setTip(null);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    window.addEventListener('scroll', hide, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', hide);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const all = byPlant(rows, plants).filter((p) => p.metrics);
  const points = all.filter(isPlottable);
  const omitted = all.filter((p) => !isPlottable(p));
  const chart = points.length && width ? layoutBubbles(points, width, height, sizeBy) : null;
  const tipMetrics = tip && points.find((p) => p.plant === tip.plant)?.metrics;

  const placeTip = (node: HTMLDivElement | null) => {
    if (!node || !tip) return;
    node.style.left = `${Math.max(8, Math.min(tip.x + 14, window.innerWidth - node.offsetWidth - 8))}px`;
    node.style.top = `${Math.max(8, Math.min(tip.y + 14, window.innerHeight - node.offsetHeight - 8))}px`;
  };

  return (
    <div className="sp-card flex-card">
      <div className="sp-toolbar">
        <h2>Admixture Performance</h2>
        <div className="head-aside">
          <span className="qc-sub">Bubble size</span>
          <div className="qc-switch" role="group" aria-label="Bubble size">
            {SIZES.map(([id, name]) => (
              <button key={id} type="button" data-m={id} aria-pressed={sizeBy === id} onClick={() => setSizeBy(id)}>{name}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="qc-legend">
        {chart && (
          <>
            <span>
              Admixture Ratio {formatPercent(chart.ratioRange[0])} <i className="ratio-key" />
              {formatPercent(chart.ratioRange[1])}
            </span>
            <span><i className="highlight-key" />Highest total value / highest ratio</span>
          </>
        )}
      </div>
      <div ref={boxRef} id="qc-bubble" className="fill bubble-box">
        {!points.length && <p className="sp-empty">No admixture data for this month.</p>}
        {chart && (
          <svg viewBox={`0 0 ${width} ${chart.height}`} height={chart.height} role="img" aria-label="Strength against cement content by plant">
            {chart.yTicks.map((v) => (
              <g key={v}>
                <line x1={chart.margin.l} x2={width - chart.margin.r} y1={chart.Y(v)} y2={chart.Y(v)} stroke="#e8e3da" />
                <text x={chart.margin.l - 8} y={chart.Y(v) + 4} textAnchor="end" fontSize="11" fill="#5f6b7a">{formatNumber(v)}</text>
              </g>
            ))}
            {chart.xTicks.map((v) => (
              <text key={v} x={chart.X(v)} y={chart.height - chart.margin.b + 18} textAnchor="middle" fontSize="11" fill="#5f6b7a">{formatNumber(v)}</text>
            ))}
            <text x={(chart.margin.l + width - chart.margin.r) / 2} y={chart.height - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#5f6b7a">Avg Cement Content (kg/m³)</text>
            <text transform={`translate(12 ${(chart.margin.t + chart.height - chart.margin.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fontWeight="700" fill="#5f6b7a">Avg Strength (MPa)</text>
            {chart.bubbles.map((b) => (
              <g key={b.plant}>
                {b.highlighted && <circle cx={b.x} cy={b.y} r={b.r + 5} fill="none" stroke="#e9a100" strokeWidth="2" strokeDasharray="4 3" />}
                <circle
                  className="b"
                  tabIndex={0}
                  cx={b.x}
                  cy={b.y}
                  r={b.r}
                  fill={b.color}
                  fillOpacity=".78"
                  stroke="#fff"
                  strokeWidth="1.5"
                  aria-label={b.plant}
                  onMouseMove={(e) => setTip({ plant: b.plant, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTip(null)}
                  onFocus={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTip({ plant: b.plant, x: rect.right, y: rect.top });
                  }}
                  onBlur={() => setTip(null)}
                />
              </g>
            ))}
            {chart.labels.map((l) => (
              <g key={l.plant}>
                {l.leader && <line {...l.leader} stroke="#5f6b7a" strokeWidth=".8" opacity=".6" />}
                <text x={l.x} y={l.y} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1f2d3d" stroke="#fff" strokeWidth="3" paintOrder="stroke" pointerEvents="none">{l.plant}</text>
              </g>
            ))}
          </svg>
        )}
      </div>
      <p className="qc-note">
        {omitted.length > 0 &&
          `Not plotted (no admixture value): ${omitted.map((p) => `${p.plant} (${formatNumber(p.metrics?.cem)} kg/m³, ${formatNumber(p.metrics?.str, 1)} MPa)`).join(', ')}.`}
      </p>
      {tip && tipMetrics && (
        <Portal>
          <div ref={placeTip} className="qc-tip">
            <h4>{tip.plant}</h4>
            {[
              ['Admixture Total Value', formatNumber(tipMetrics.value)],
              ['Qty', formatNumber(tipMetrics.qty, 1, 0)],
              ['Avg Unit Price', formatNumber(tipMetrics.price, 2)],
              ['Admixture Cost/m³', formatNumber(tipMetrics.cost, 1)],
              ['Admixture Ratio', formatPercent(tipMetrics.ratio)],
            ].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
          </div>
        </Portal>
      )}
    </div>
  );
}
