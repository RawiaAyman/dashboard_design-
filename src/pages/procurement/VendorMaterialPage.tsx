import { DecorativeWave } from '../../components/charts/DecorativeWave';
import { KpiCard } from '../../components/common/KpiCard';
import { QueryState } from '../../components/common/QueryState';
import { BuyerVendorTable } from '../../components/tables/BuyerVendorTable';
import { MaterialPriceTable } from '../../components/tables/MaterialPriceTable';
import { SummaryTable } from '../../components/tables/SummaryTable';
import { VM_KPI_CARDS } from '../../data/config/kpis';
import { useVendorMaterial } from '../../hooks/queries';
import { formatInt } from '../../utils/format';

export default function VendorMaterialPage() {
  const { data, error } = useVendorMaterial();
  if (!data) return <QueryState error={error} />;

  const tables = {
    vendors: { title: 'Top Vendors', codeLabel: 'Vendor Code', nameLabel: 'Vendor Name', rows: data.topVendors },
    materials: { title: 'Top Materials', codeLabel: 'Material Code', nameLabel: 'Material Name', rows: data.topMaterials },
  };

  return (
    <section className="stack-5" aria-label="Vendor and Material Analytics">
      <div className="grid-2-lg">
        {VM_KPI_CARDS.map((card) => {
          const table = tables[card.key];
          return (
            <div key={card.key} className="column">
              <KpiCard className="vm-kpi-card" icon={card.icon} label={card.label} value={formatInt(data.kpis[card.key])} color={card.color} wave={<DecorativeWave color={card.color} line={card.line} fill={card.fill} />} />
              <div className="sp-card fill">
                <div className="sp-toolbar">
                  <div className="sp-title"><h2>{table.title}</h2></div>
                </div>
                <SummaryTable codeLabel={table.codeLabel} nameLabel={table.nameLabel} rows={table.rows} label={`${table.title} table`} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="sp-card">
        <div className="sp-toolbar">
          <div className="sp-title"><h2>Material Price Comparison</h2></div>
          <span className="hint">Click any material row to inspect historical PO unit prices</span>
        </div>
        <MaterialPriceTable rows={data.materialPriceComparison} />
      </div>

      <div className="sp-card">
        <div className="sp-toolbar">
          <div className="sp-title"><h2>Buyer vs. Vendors</h2></div>
          <span className="hint">Click any buyer row to view vendor spend breakdown &amp; contribution</span>
        </div>
        <BuyerVendorTable rows={data.buyerVsVendors} />
      </div>
    </section>
  );
}
