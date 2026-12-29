import clsx from 'clsx';
import type { MaterialPrice } from '../../types/vendorMaterial';
import { formatDecimal, formatInt } from '../../utils/format';
import { comparePrice, type PriceStatus } from '../../utils/price';
import { ExpandableTable, type ExpandableColumn } from './ExpandableTable';

const TONE: Record<PriceStatus, { label: string; text: string }> = {
  lower: { label: 'Lower', text: 'good bold' },
  higher: { label: 'Higher', text: 'bad bold' },
  equal: { label: 'Equal', text: 'ink semibold' },
};

const COLUMNS: ExpandableColumn<MaterialPrice>[] = [
  { label: 'Material', cellClass: 'bold navy nowrap', render: (r) => r.material },
  { label: 'Description', cellClass: 'truncate w-desc medium ink', title: (r) => r.description, render: (r) => r.description },
  { label: 'Qty', align: 'right', cellClass: 'num ink', render: (r) => formatInt(r.qty) },
  { label: 'Median Price', align: 'right', cellClass: 'num semibold ink', render: (r) => formatDecimal(r.medianPrice) },
  { label: 'Last UP', align: 'right', cellClass: 'num', render: (r) => <span className={TONE[comparePrice(r.lastUp, r.medianPrice)].text}>{formatDecimal(r.lastUp)}</span> },
];

function Purchases({ item }: { item: MaterialPrice }) {
  return (
    <>
      <div className="vm-nested-heading">
        <span className="dot" />
        <span>OTHER REAL PURCHASES OF THIS EXACT MATERIAL — MATERIAL {item.material}, {item.description}</span>
      </div>
      <div className="vm-nested-wrap">
        <table className="vm-nested-table">
          <thead>
            <tr>
              <th className="al">PO Index</th>
              <th className="al">Vendor Name</th>
              <th className="ar">Qty</th>
              <th className="ar">UP</th>
              <th className="al">Buyer</th>
              <th className="al">Price Status</th>
            </tr>
          </thead>
          <tbody>
            {item.purchases.map((p) => {
              const status = comparePrice(p.up, item.medianPrice);
              return (
                <tr key={p.poIndex}>
                  <td className="semibold navy num al">{p.poIndex}</td>
                  <td className="truncate w-vendor medium ink" dir="auto" title={p.vendorName}>{p.vendorName}</td>
                  <td className="num ink">{formatInt(p.qty)}</td>
                  <td className={clsx('num', TONE[status].text)}>{formatDecimal(p.up)}</td>
                  <td className="ink nowrap">{p.buyer}</td>
                  <td className="nowrap">
                    <span className={clsx('chip', status)}>{TONE[status].label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function MaterialPriceTable({ rows }: { rows: MaterialPrice[] }) {
  return (
    <ExpandableTable id="material-price" label="Material Price Comparison table" columns={COLUMNS} rows={rows} rowKey={(r) => r.material} renderDetail={(r) => <Purchases item={r} />} />
  );
}
