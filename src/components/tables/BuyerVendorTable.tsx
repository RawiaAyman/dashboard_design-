import type { BuyerSpend } from '../../types/vendorMaterial';
import { formatInt } from '../../utils/format';
import { ExpandableTable, type ExpandableColumn } from './ExpandableTable';

const COLUMNS: ExpandableColumn<BuyerSpend>[] = [
  { label: 'Buyer Name', cellClass: 'bold ink nowrap', render: (r) => r.buyerName },
  { label: 'Total Line Items', align: 'right', cellClass: 'num ink', render: (r) => formatInt(r.totalLineItems) },
  { label: 'No. of Vendors', align: 'right', cellClass: 'num ink', render: (r) => formatInt(r.noOfVendors) },
  { label: 'Value', align: 'right', cellClass: 'num bold navy', render: (r) => formatInt(r.value) },
];

function VendorShares({ buyer }: { buyer: BuyerSpend }) {
  return (
    <>
      <div className="vm-nested-heading">
        <span className="dot" />
        <span>VENDOR SPEND DISTRIBUTION FOR BUYER — {buyer.buyerName}</span>
      </div>
      <div className="vm-nested-wrap">
        <table className="vm-nested-table">
          <thead>
            <tr>
              <th className="al">Vendor Name</th>
              <th className="ar">Total Line Items</th>
              <th className="ar">Value</th>
              <th className="ar">Contribution %</th>
            </tr>
          </thead>
          <tbody>
            {buyer.vendors.map((v) => (
              <tr key={v.vendorName}>
                <td className="truncate w-share semibold ink" dir="auto" title={v.vendorName}>{v.vendorName}</td>
                <td className="num ink">{formatInt(v.totalLineItems)}</td>
                <td className="num semibold ink">{formatInt(v.value)}</td>
                <td className="num">
                  <div className="share">
                    <span className="share-track" aria-hidden="true">
                      <span className="share-fill" style={{ width: `${Math.min(100, v.contribution)}%` }} />
                    </span>
                    <span className="bold navy">{v.contribution.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function BuyerVendorTable({ rows }: { rows: BuyerSpend[] }) {
  return (
    <ExpandableTable id="buyer-vendors" label="Buyer vs. Vendors table" columns={COLUMNS} rows={rows} rowKey={(r) => r.buyerName} renderDetail={(r) => <VendorShares buyer={r} />} />
  );
}
