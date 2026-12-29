import { useAdmixtureTotals } from '../../hooks/queries';
import { formatNumber } from '../../utils/format';
import { QueryState } from '../common/QueryState';

const COLORS: Record<string, string> = { rcc: '#1d5079', others: '#e9a100' };
// The two slice mid-points are always opposite, so the callout labels cannot collide.
const CX = 200, CY = 120, R = 82;
const point = (fraction: number, radius: number): [number, number] => [CX + radius * Math.sin(fraction * 2 * Math.PI), CY - radius * Math.cos(fraction * 2 * Math.PI)];

export function AdmixturePie() {
  const { data, error } = useAdmixtureTotals();
  if (!data) return <QueryState error={error} />;

  const total = data.reduce((t, a) => t + a.qty, 0);
  const shares = data.map((a) => (total ? a.qty / total : 0));
  const slices = data.map((a, i) => ({ ...a, share: shares[i], from: shares.slice(0, i).reduce((t, s) => t + s, 0) })).filter((a) => a.share);

  return (
    <div className="sp-card flex-card">
      <div className="sp-toolbar"><h2>Admixture Resources</h2></div>
      <div className="qc-kpis">
        {data.map((a) => (
          <div key={a.id} className="qc-kpi" style={{ ['--c' as string]: COLORS[a.id] }}>
            <p>{a.name} Unit Price</p>
            <strong>{a.qty ? <>{formatNumber(a.value / a.qty, 2)}<small>/kg</small></> : '—'}</strong>
          </div>
        ))}
      </div>
      <div className="qc-pie-wrap">
        <svg viewBox="-20 0 440 256" role="img" aria-label={`Admixture quantity: ${data.map((a) => `${a.name} ${formatNumber(a.qty)} kg`).join(', ')}`}>
          {slices.map((a) => {
            const title = <title>{`${a.name}: ${formatNumber(a.qty)} kg`}</title>;
            return a.share >= 0.9999 ? (
              <circle key={a.id} cx={CX} cy={CY} r={R} fill={COLORS[a.id]}>{title}</circle>
            ) : (
              <path key={a.id} d={`M${CX} ${CY}L${point(a.from, R)}A${R} ${R} 0 ${a.share > 0.5 ? 1 : 0} 1 ${point(a.from + a.share, R)}Z`} fill={COLORS[a.id]} stroke="#fff" strokeWidth="2">{title}</path>
            );
          })}
          {slices.map((a) => {
            const mid = a.from + a.share / 2;
            const [ix, iy] = point(mid, R * 0.6);
            const [ax, ay] = point(mid, R + 2);
            const [bx, by] = point(mid, R + 18);
            const dir = bx >= CX ? 1 : -1;
            const ex = CX + dir * (R + 30);
            return (
              <g key={a.id}>
                {a.share >= 0.08 && (
                  <text x={ix} y={iy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={a.id === 'others' ? '#1f2d3d' : '#fff'} pointerEvents="none">{formatNumber(a.share * 100, 0)}%</text>
                )}
                <polyline points={`${ax},${ay} ${bx},${by} ${ex},${by}`} fill="none" stroke={COLORS[a.id]} strokeWidth="1.5" />
                <g textAnchor={dir > 0 ? 'start' : 'end'} fill="#1f2d3d">
                  <text x={ex + dir * 6} y={by - 3} fontSize="14" fontWeight="800">{a.name}</text>
                  <text x={ex + dir * 6} y={by + 14} fontSize="13" fill="#5f6b7a">{formatNumber(a.qty)} kg</text>
                  <text x={ex + dir * 6} y={by + 30} fontSize="13" fill="#5f6b7a">{formatNumber(a.value)} EGP</text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
