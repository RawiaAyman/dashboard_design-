import type { PrStatusDataset } from '../types/procurement';
import { MONTHS } from './format';

export const NUMERIC_COLUMNS = new Set(['Quantity requested', 'GR Qty', 'Unit Price', 'Pending PRs - Lead-time', 'Pending PRs - Completed Buyer Requests']);
export const DATE_COLUMNS = new Set(['Requisition date', 'GR Date', 'PO Date']);

export type SortDirection = 1 | -1;
export interface SortState { column: number; direction: SortDirection }
export type ColumnFilters = Record<number, string[]>;

export interface PrTableState {
  search: string;
  filters: ColumnFilters;
  sort: SortState | null;
  page: number;
  size: number;
}

export const INITIAL_PR_TABLE_STATE: PrTableState = { search: '', filters: {}, sort: null, page: 1, size: 50 };

/** "16 Dec 2026" -> UTC timestamp */
export function parseDisplayDate(value: string): number {
  const [d, m, y] = value.split(' ');
  return Date.UTC(Number(y), MONTHS.indexOf(m as (typeof MONTHS)[number]), Number(d));
}

export function compareCells(column: string, a: string, b: string): number {
  if (NUMERIC_COLUMNS.has(column)) return Number(a) - Number(b);
  if (DATE_COLUMNS.has(column)) return parseDisplayDate(a) - parseDisplayDate(b);
  return a.localeCompare(b, undefined, { numeric: true });
}

/** Column filters, then search, then sort. Blank cells sort last in both directions. */
export function getVisibleRows({ columns, rows }: PrStatusDataset, { search, filters, sort }: PrTableState): string[][] {
  const query = search.trim().toLowerCase();
  const active = Object.entries(filters)
    .filter(([, values]) => values.length)
    .map(([column, values]) => [Number(column), new Set(values)] as const);

  const visible = rows.filter(
    (row) =>
      active.every(([column, values]) => values.has(row[column])) &&
      (!query || row.some((cell) => cell.toLowerCase().includes(query))),
  );

  if (sort) {
    const { column, direction } = sort;
    visible.sort((a, b) => {
      const blank = Number(a[column] === '') - Number(b[column] === '');
      if (blank || a[column] === '') return blank;
      return direction * compareCells(columns[column], a[column], b[column]);
    });
  }
  return visible;
}

/** Distinct values of one column with their counts, ordered for the filter list. */
export function getColumnValues({ columns, rows }: PrStatusDataset, column: number) {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row[column], (counts.get(row[column]) ?? 0) + 1);
  const values = [...counts.keys()].sort(
    (a, b) => Number(a === '') - Number(b === '') || (a === '' ? 0 : compareCells(columns[column], a, b)),
  );
  return { values, counts };
}

export function getSortLabels(column: string): [string, string] {
  if (NUMERIC_COLUMNS.has(column)) return ['Smallest to largest', 'Largest to smallest'];
  if (DATE_COLUMNS.has(column)) return ['Oldest to newest', 'Newest to oldest'];
  return ['A to Z', 'Z to A'];
}

export function paginate<T>(rows: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * size;
  return { pages, current, start, slice: rows.slice(start, start + size) };
}
