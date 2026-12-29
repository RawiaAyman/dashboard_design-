import type { CementFilter, PlantMetrics, ProductionRow } from '../types/qualityControl';
import { divide, MONTHS } from './format';

/** Positions within a ProductionRow. */
export const F = { po: 0, date: 1, plant: 2, str: 8, qty: 12, type: 14, cem: 16, adm: 20, ice: 21, val: 29 } as const;

export const monthKey = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, '0')}`;

export const rowsInMonth = (rows: ProductionRow[], year: number, month: number) => {
  const key = monthKey(year, month);
  return rows.filter((r) => r[F.date].startsWith(key));
};

/** Year and zero-based month of the most recent record. */
export function latestPeriod(rows: ProductionRow[]) {
  const latest = rows.reduce((max, r) => (r[F.date] > max ? r[F.date] : max), '');
  return latest
    ? { year: Number(latest.slice(0, 4)), month: Number(latest.slice(5, 7)) - 1 }
    : { year: new Date().getFullYear(), month: 0 };
}

export const listPlants = (rows: ProductionRow[]) =>
  [...new Set(rows.map((r) => r[F.plant]))].sort((a, b) => a.localeCompare(b));

/** Same definitions as the source workbook's "Summary Tables" sheet. */
export function aggregate(rows: ProductionRow[]): PlantMetrics | null {
  if (!rows.length) return null;
  let qty = 0, str = 0, cem = 0, adm = 0, val = 0;
  for (const r of rows) {
    qty += r[F.qty] || 0;
    str += (r[F.str] || 0) * (r[F.qty] || 0); // strength is weighted by quantity
    cem += r[F.cem] || 0;
    adm += r[F.adm] || 0;
    val += r[F.val] || 0;
  }
  return {
    qty,
    str: divide(str, qty),
    cem: divide(cem, qty),
    dose: divide(adm, qty),
    price: divide(val, adm),
    cost: divide(val, qty),
    ratio: divide(adm, cem),
    value: val,
  };
}

export const CEMENT_FILTERS: Record<CementFilter, (r: ProductionRow) => boolean> = {
  all: () => true,
  opc: (r) => r[F.type] === 'OPC' || r[F.type] === 'SRC',
  cem3: (r) => r[F.type] === 'CEMIII',
};

export const byPlant = (rows: ProductionRow[], plants: string[]) =>
  plants.map((plant) => ({ plant, metrics: aggregate(rows.filter((r) => r[F.plant] === plant)) }));

/** Axis maximum for the strength/cement and ice charts. */
export function niceMax(v: number): number {
  if (!v) return 1;
  const step = Math.pow(10, Math.floor(Math.log10(v))) / 2;
  return Math.ceil((v * 1.08) / step) * step;
}

/** Axis maximum for the grade chart: always four equal steps. */
export function niceGradeMax(v: number): number {
  if (!v) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(v / 4)));
  const nice = [1, 2, 2.5, 5, 10].find((n) => n * step * 4 >= v * 1.08) ?? 10;
  return nice * step * 4;
}

/**
 * Plants that used ice, largest ice-mix volume first.
 * An ice mix is a record whose Ice Qty is above zero; `total` and `count` cover every record.
 */
export function iceByPlant(monthRows: ProductionRow[], plants: string[]) {
  const sum = (list: ProductionRow[], i: typeof F.qty | typeof F.ice) => list.reduce((t, r) => t + (Number(r[i]) || 0), 0);
  const data = plants
    .map((plant) => {
      const list = monthRows.filter((r) => r[F.plant] === plant);
      const iced = list.filter((r) => Number(r[F.ice]) > 0);
      const total = sum(list, F.qty);
      const ice = sum(iced, F.ice);
      return { plant, total, qty: sum(iced, F.qty), ice, records: iced.length, count: list.length, perM3: divide(ice, total) };
    })
    .filter((d) => d.ice > 0)
    .sort((a, b) => b.qty - a.qty);
  return { data, totalIce: data.reduce((t, d) => t + d.ice, 0) };
}

/** The last `count` months ending at the latest month with data, independent of the date filter. */
export function trailingMonths(rows: ProductionRow[], count: number) {
  const { year, month } = latestPeriod(rows);
  const end = year * 12 + month;
  return Array.from({ length: count }, (_, i) => {
    const t = end - count + 1 + i;
    const y = Math.floor(t / 12);
    const m = t % 12;
    return { label: MONTHS[m] + (y === year ? '' : ` ${y}`), rows: rowsInMonth(rows, y, m) };
  });
}
