import { QueryState } from '../../components/common/QueryState';
import { ProductionTable } from '../../components/tables/ProductionTable';
import { useQcPeriod } from '../../hooks/useQcPeriod';
import { rowsInMonth } from '../../utils/production';

export default function ProductionPage() {
  const { data, error, year, month } = useQcPeriod();
  if (!data) return <QueryState error={error} />;
  return (
    <section aria-label="Production Details">
      <ProductionTable data={data} rows={rowsInMonth(data.rows, year, month)} year={year} month={month} />
    </section>
  );
}
