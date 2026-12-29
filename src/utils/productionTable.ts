import { PRODUCTION_COLUMNS, type ColumnKind } from '../data/config/productionColumns';
import type { ProductionRow } from '../types/qualityControl';
import { divide, formatIsoDate, formatNumber, formatPercent, isNumber } from './format';
import { F } from './production';

export type CellValue = string | number | null;
/** column index -> the displayed values that are kept */
export type CellFilters = Record<number, string[]>;

/** Table columns for one record, including the two derived cost columns. */
export function toCells(row: ProductionRow, icePrice: number | null): CellValue[] {
  const icePerM3 = row[28];
  return [
    ...row.slice(0, 27),
    divide(row[F.val] ?? 0, row[F.qty]), // Admixture Cost/m³
    row[27],
    icePerM3,
    icePrice !== null && isNumber(icePerM3) ? Number(icePerM3) * icePrice : null, // Ice Cost/m³
  ];
}

/** Filter values are grouped by what the cell displays, as in Excel. */
export function filterKey(value: CellValue, kind: ColumnKind): string {
  if (value === null || value === '') return '';
  return kind === 'n' ? formatNumber(value, 2, 0) : kind === 'p' ? formatPercent(value) : String(value);
}

const passes = (cells: CellValue[], filters: [number, Set<string>][]) =>
  filters.every(([i, set]) => set.has(filterKey(cells[i], PRODUCTION_COLUMNS[i].kind)));

const toSets = (filters: CellFilters, skip?: number) =>
  Object.entries(filters)
    .map(([i, values]) => [Number(i), new Set(values)] as [number, Set<string>])
    .filter(([i]) => i !== skip);

export function filterProduction(rows: ProductionRow[], filters: CellFilters, icePrice: number | null) {
  const sets = toSets(filters);
  return sets.length ? rows.filter((r) => passes(toCells(r, icePrice), sets)) : rows;
}

/** As in Excel: only the values left by the other columns' filters, plus the current selection. */
export function getFilterValues(rows: ProductionRow[], filters: CellFilters, column: number, icePrice: number | null): string[] {
  const { kind } = PRODUCTION_COLUMNS[column];
  const others = toSets(filters, column);
  const keys = rows.map((r) => toCells(r, icePrice)).filter((c) => passes(c, others)).map((c) => filterKey(c[column], kind));
  const numeric = (v: string) => parseFloat(v.replace(/,/g, ''));
  return [...new Set([...keys, ...(filters[column] ?? [])])].sort(
    (a, b) =>
      Number(a === '') - Number(b === '') ||
      (kind === 'n' || kind === 'p' ? numeric(a) - numeric(b) : a.localeCompare(b, undefined, { numeric: true })),
  );
}

export const filterLabel = (value: string, kind: ColumnKind) =>
  value === '' ? '(Blanks)' : kind === 'date' ? formatIsoDate(value) : value;

export const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Dates can be searched as "01 Sep 2026", "September" or "2026-09-01". */
export const searchText = (value: string, kind: ColumnKind) =>
  (kind === 'date' && value
    ? `${formatIsoDate(value)} ${LONG_MONTHS[Number(value.slice(5, 7)) - 1]} ${value}`
    : filterLabel(value, kind)
  ).toLowerCase();
