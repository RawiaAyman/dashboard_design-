import { describe, expect, it } from 'vitest';
import type { ProductionRow } from '../src/types/qualityControl';
import { gradeSummary } from '../src/utils/grades';
import { getVisibleRows, INITIAL_PR_TABLE_STATE, paginate } from '../src/utils/prTable';
import { comparePrice } from '../src/utils/price';
import { filterProduction, getFilterValues, toCells } from '../src/utils/productionTable';
import { aggregate, F, iceByPlant, latestPeriod, niceGradeMax, niceMax, trailingMonths } from '../src/utils/production';

const row = (values: Partial<Record<keyof typeof F, string | number>>): ProductionRow => {
  const r = Array<string | number | null>(30).fill(null);
  for (const [key, value] of Object.entries(values)) r[F[key as keyof typeof F]] = value;
  return r as ProductionRow;
};

describe('plant metrics', () => {
  const rows = [
    row({ qty: 10, str: 30, cem: 3000, adm: 30, val: 900 }),
    row({ qty: 30, str: 50, cem: 13000, adm: 90, val: 2700 }),
  ];

  it('weights strength by quantity and derives ratios from totals', () => {
    expect(aggregate(rows)).toEqual({ qty: 40, str: 45, cem: 400, dose: 3, price: 30, cost: 90, ratio: 120 / 16000, value: 3600 });
  });

  it('returns null for no rows and for divisions by zero', () => {
    expect(aggregate([])).toBeNull();
    expect(aggregate([row({ qty: 0 })])?.str).toBeNull();
  });

  it('compares ice mixes with all production and sorts plants by ice-mix volume', () => {
    const rows = [row({ plant: 'A', qty: 5, ice: 100 }), row({ plant: 'A', qty: 7, ice: 0 }), row({ plant: 'B', qty: 9 }), row({ plant: 'C', qty: 20, ice: 40 })];
    expect(iceByPlant(rows, ['A', 'B', 'C'])).toEqual({
      data: [
        { plant: 'C', total: 20, qty: 20, ice: 40, records: 1, count: 1, perM3: 2 },
        { plant: 'A', total: 12, qty: 5, ice: 100, records: 1, count: 2, perM3: 100 / 12 },
      ],
      totalIce: 140,
    });
  });

  it('ends the trailing months at the latest record, across a year boundary', () => {
    const dated = [row({ date: '2026-12-05' }), row({ date: '2027-01-09' })];
    expect(latestPeriod(dated)).toEqual({ year: 2027, month: 0 });
    expect(trailingMonths(dated, 2).map((m) => [m.label, m.rows.length])).toEqual([['Dec 2026', 1], ['Jan', 1]]);
  });

  it('rounds axis maximums like the original charts', () => {
    expect([niceMax(0), niceMax(42.7), niceMax(419)]).toEqual([1, 50, 500]);
    expect([niceGradeMax(0), niceGradeMax(31050)]).toEqual([4, 40000]);
  });
});

describe('PR table', () => {
  const data = { columns: ['Status', 'Unit Price', 'PO Date'], rows: [['Completed', '9', '02 Jan 2027'], ['Pending PO', '', ''], ['Completed', '10', '30 Dec 2026']] };
  const view = (change: object) => getVisibleRows(data, { ...INITIAL_PR_TABLE_STATE, ...change }).map((r) => r[1]);

  it('sorts numbers and dates by value with blanks last in both directions', () => {
    expect(view({ sort: { column: 1, direction: 1 } })).toEqual(['9', '10', '']);
    expect(view({ sort: { column: 1, direction: -1 } })).toEqual(['10', '9', '']);
    expect(view({ sort: { column: 2, direction: 1 } })).toEqual(['10', '9', '']);
  });

  it('combines column filters with a case-insensitive search', () => {
    expect(view({ filters: { 0: ['Completed'] }, search: ' DEC ' })).toEqual(['10']);
  });

  it('clamps the page number', () => {
    expect(paginate([1, 2, 3], 9, 2)).toMatchObject({ current: 2, pages: 2, slice: [3] });
  });
});

it('classifies a price against the median', () => {
  expect([comparePrice(1, 2), comparePrice(3, 2), comparePrice(2, 2)]).toEqual(['lower', 'higher', 'equal']);
});

it('leaves ungraded vendors out of the grade totals', () => {
  const data = { materials: [{ id: 'm', name: 'M' }], vendors: { m: [{ id: 'a', name: 'a', qty: 5 }, { id: 'b', name: 'b', qty: 7 }] }, grades: { m: { a: 'B' as const, b: null } } };
  expect(gradeSummary(data, 'm')).toMatchObject({ sums: [0, 5, 0], total: 5, gradedCount: 1 });
});

describe('production column filters', () => {
  const rows = [row({ plant: 'A', qty: 10, val: 50 }), row({ plant: 'B', qty: 2, val: 50 }), row({ plant: 'B', qty: 0 })];

  it('derives admixture cost and leaves ice cost blank without a price', () => {
    expect(toCells(rows[0], null)).toHaveLength(31);
    expect([toCells(rows[0], null)[27], toCells(rows[2], null)[27], toCells(rows[0], null)[30]]).toEqual([5, null, null]);
  });

  it('filters on displayed values and offers only what other filters leave', () => {
    expect(filterProduction(rows, { 2: ['B'], 27: ['25'] }, null)).toEqual([rows[1]]);
    expect(getFilterValues(rows, { 2: ['B'] }, 27, null)).toEqual(['25', '']);
    expect(getFilterValues(rows, { 2: ['B'] }, 2, null)).toEqual(['A', 'B']);
  });
});
