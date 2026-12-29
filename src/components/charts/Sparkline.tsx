import { sparklinePath } from '../../utils/waves';

export function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const d = sparklinePath(points);
  return (
    <div className="kc-wave">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" style={{ color: 'var(--c)' }}>
        <path d={`${d}L200,60L0,60Z`} fill="currentColor" opacity=".12" />
        <path d={d} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
