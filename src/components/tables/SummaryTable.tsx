import clsx from 'clsx';
import type { SpendSummaryRow } from '../../types/vendorMaterial';
import { formatInt } from '../../utils/format';

interface SummaryTableProps {
  codeLabel: string;
  nameLabel: string;
  rows: SpendSummaryRow[];
  label: string;
}

export function SummaryTable({ codeLabel, nameLabel, rows, label }: SummaryTableProps) {
  return (
    <div className="vm-summary-scroll table-scroll" role="region" aria-label={label}>
      <table className="vm-summary-table">
        <thead>
          <tr>
            <th className="al">{codeLabel}</th>
            <th className="al">{nameLabel}</th>
            <th className="ar">Total Value</th>
            <th className="ar">PO Count</th>
            <th className="ar">Lines</th>
            <th className="ar">Paid Above Median</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.code}>
              <td className="semibold navy num al">{r.code}</td>
              <td className="truncate w-name medium ink" dir="auto" title={r.name}>{r.name}</td>
              <td className="num semibold ink">{formatInt(r.totalValue)}</td>
              <td className="num ink">{formatInt(r.poCount)}</td>
              <td className="num ink">{formatInt(r.lines)}</td>
              <td className={clsx('num', r.paidAboveMedian > 0 ? 'bad semibold' : 'muted')}>{formatInt(r.paidAboveMedian)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
