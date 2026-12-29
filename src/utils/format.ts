export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export const isNumber = (v: unknown): boolean =>
  v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));

/** Fixed-precision en-US number, or an em dash when there is no value. */
export const formatNumber = (v: unknown, max = 0, min = max): string =>
  isNumber(v) ? Number(v).toLocaleString('en-US', { minimumFractionDigits: min, maximumFractionDigits: max }) : '—';

export const formatInt = (v: number): string => v.toLocaleString('en-US');

export const formatDecimal = (v: number): string =>
  v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const formatPercent = (v: unknown): string => (isNumber(v) ? `${(Number(v) * 100).toFixed(2)}%` : '—');

export const divide = (a: number, b: number | null | undefined): number | null => (b ? a / b : null);

/** "2026-09-01" -> "01 Sep 2026" */
export const formatIsoDate = (iso: string): string => {
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};
