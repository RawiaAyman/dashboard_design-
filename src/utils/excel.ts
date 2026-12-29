import type { ProductionDataset, ProductionRow } from '../types/qualityControl';
import { PRODUCTION_COLUMNS } from '../data/config/productionColumns';
import { divide, MONTHS } from './format';
import { DATE_COLUMNS, NUMERIC_COLUMNS, parseDisplayDate } from './prTable';
import { F } from './production';
import { toCells } from './productionTable';

// The spreadsheet library is large, so it is loaded on first export.
const loadXlsx = () => import('xlsx');
type Xlsx = Awaited<ReturnType<typeof loadXlsx>>;

export function buildPrWorkbook(XLSX: Xlsx, columns: string[], rows: string[][]) {
  const aoa = [
    columns,
    ...rows.map((r) =>
      r.map((v, i) => {
        if (v === '') return null;
        if (NUMERIC_COLUMNS.has(columns[i])) return Number(v);
        if (DATE_COLUMNS.has(columns[i])) return new Date(parseDisplayDate(v));
        return v;
      }),
    ),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa, { cellDates: true });
  ws['!cols'] = columns.map((c, i) => ({ wch: Math.max(c.length, ...rows.map((r) => r[i].length), 8) + 2 }));
  columns.forEach((c, i) => {
    if (!DATE_COLUMNS.has(c)) return;
    for (let r = 1; r <= rows.length; r++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c: i })];
      if (cell) cell.z = 'dd mmm yyyy';
    }
  });
  ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: columns.length - 1 } }) };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Spare Parts');
  return wb;
}

export async function exportPrRows(columns: string[], rows: string[][]) {
  const XLSX = await loadXlsx();
  XLSX.writeFile(buildPrWorkbook(XLSX, columns, rows), `Spare Parts - ${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function buildProductionWorkbook(XLSX: Xlsx, data: ProductionDataset, rows: ProductionRow[]) {
  const aoa = [
    PRODUCTION_COLUMNS.map((c) => c.label),
    ...rows.map((row) => toCells(row, data.icePrice ?? null)).map((r) =>
      PRODUCTION_COLUMNS.map(({ kind }, i) => {
        const v = r[i];
        if (v === null || v === '') return null;
        if (kind === 'date') {
          const [y, m, d] = String(v).split('-');
          return (Date.UTC(Number(y), Number(m) - 1, Number(d)) - Date.UTC(1899, 11, 30)) / 864e5; // Excel serial date
        }
        return v;
      }),
    ),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const formats = { date: 'dd mmm yyyy', p: '0.00%', n: '#,##0.##', id: '0' } as const;
  PRODUCTION_COLUMNS.forEach(({ kind }, c) => {
    if (kind === 'text') return;
    for (let r = 1; r <= rows.length; r++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (cell) cell.z = formats[kind];
    }
  });
  ws['!cols'] = PRODUCTION_COLUMNS.map(({ label }, i) => ({ wch: i === 4 || i === 5 || i === 7 ? 34 : Math.max(label.length, 11) + 2 }));
  ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: PRODUCTION_COLUMNS.length - 1 } }) };

  const materials: (string | number | null)[][] = [['PO', 'Plant Name', 'Material Name', 'Qty', 'Qty/m³']];
  for (const r of rows) {
    for (const [n, q] of data.materials[String(r[F.po])] ?? []) {
      materials.push([r[F.po], r[F.plant], data.materialNames[n], q, divide(q, r[F.qty])]);
    }
  }
  const wm = XLSX.utils.aoa_to_sheet(materials);
  for (let i = 1; i < materials.length; i++) {
    for (const [c, z] of [[0, '0'], [3, '#,##0.##'], [4, '#,##0.00']] as const) {
      const cell = wm[XLSX.utils.encode_cell({ r: i, c })];
      if (cell) cell.z = z;
    }
  }
  wm['!cols'] = [{ wch: 14 }, { wch: 22 }, { wch: 34 }, { wch: 12 }, { wch: 10 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Production');
  XLSX.utils.book_append_sheet(wb, wm, 'Raw Materials');
  return wb;
}

export async function exportProduction(data: ProductionDataset, rows: ProductionRow[], year: number, month: number) {
  const XLSX = await loadXlsx();
  XLSX.writeFile(buildProductionWorkbook(XLSX, data, rows), `QC Production - ${MONTHS[month]} ${year}.xlsx`);
}
