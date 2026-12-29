import clsx from 'clsx';
import { Sparkline } from '../../components/charts/Sparkline';
import { KpiCard } from '../../components/common/KpiCard';
import { QueryState } from '../../components/common/QueryState';
import { PrStatusTable } from '../../components/tables/PrStatusTable';
import { PR_KPI_CARDS } from '../../data/config/kpis';
import { usePrKpis, usePrStatus } from '../../hooks/queries';
import { useSessionState } from '../../hooks/useSessionState';
import type { PrStatus } from '../../types/procurement';
import { formatInt } from '../../utils/format';
import { INITIAL_PR_TABLE_STATE } from '../../utils/prTable';

const STATUS_COLUMN = 0;

export default function DetailsPage() {
  const rows = usePrStatus();
  const kpis = usePrKpis();
  const [table, setTable] = useSessionState('pr-table', INITIAL_PR_TABLE_STATE);
  if (!rows.data || !kpis.data) return <QueryState error={rows.error ?? kpis.error} />;

  const { summary, history } = kpis.data;
  const selected = table.filters[STATUS_COLUMN];
  const activeStatus = selected?.length === 1 ? selected[0] : null;

  // A status card toggles its filter; "Requested Items" shows every status again.
  const select = (status?: PrStatus) =>
    setTable((s) => {
      const filters = { ...s.filters };
      if (status && activeStatus !== status) filters[STATUS_COLUMN] = [status];
      else delete filters[STATUS_COLUMN];
      return { ...s, filters, page: 1 };
    });

  return (
    <section className="stack-4" aria-label="Details Procurement Status">
      <div className="kc-grid">
        {PR_KPI_CARDS.map(({ key, label, icon, color, status }) => (
          <KpiCard
            key={key}
            className={clsx('kpi-click', !status && 'kc-first', status && activeStatus === status && 'kpi-active')}
            icon={icon}
            label={label}
            color={color}
            value={formatInt(summary[key])}
            pill={status && summary.requested ? `${((summary[key] / summary.requested) * 100).toFixed(1)}%` : undefined}
            wave={<Sparkline points={history[key]} />}
            role="button"
            tabIndex={0}
            title={status ? undefined : 'Show all statuses'}
            aria-pressed={status ? activeStatus === status : undefined}
            onClick={() => select(status)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              select(status);
            }}
          />
        ))}
      </div>
      <PrStatusTable data={rows.data} state={table} onChange={setTable} />
    </section>
  );
}
