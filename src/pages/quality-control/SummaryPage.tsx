import { AdmixtureBubbleChart } from '../../components/charts/AdmixtureBubbleChart';
import { AdmixtureHeatmap } from '../../components/charts/AdmixtureHeatmap';
import { AdmixturePie } from '../../components/charts/AdmixturePie';
import { GradeDistribution } from '../../components/charts/GradeDistribution';
import { IceChart } from '../../components/charts/IceChart';
import { StrengthCementChart } from '../../components/charts/StrengthCementChart';
import { QueryState } from '../../components/common/QueryState';
import { PlantSummaryTable } from '../../components/tables/PlantSummaryTable';
import { useQcPeriod } from '../../hooks/useQcPeriod';
import { listPlants, rowsInMonth } from '../../utils/production';

export default function SummaryPage() {
  const { data, error, year, month } = useQcPeriod();
  if (!data) return <QueryState error={error} />;

  const plants = listPlants(data.rows);
  const rows = rowsInMonth(data.rows, year, month);

  return (
    <section className="stack-5" aria-label="Quality Control Summary">
      <StrengthCementChart rows={rows} plants={plants} />
      <div className="grid-2-lg">
        <GradeDistribution />
        <AdmixturePie />
      </div>
      <div className="grid-2-xl">
        <AdmixtureHeatmap rows={rows} plants={plants} />
        <AdmixtureBubbleChart rows={rows} plants={plants} />
      </div>
      <IceChart rows={rows} plants={plants} />
      {/* Independent of the date filter */}
      <PlantSummaryTable rows={data.rows} plants={plants} />
    </section>
  );
}
