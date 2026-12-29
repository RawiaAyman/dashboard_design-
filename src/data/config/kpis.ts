import type { IconName } from '../../components/common/iconPaths';
import type { PrKpiKey, PrStatus } from '../../types/procurement';

export const PR_KPI_CARDS: { key: PrKpiKey; label: string; icon: IconName; color: string; status?: PrStatus }[] = [
  { key: 'requested', label: 'Requested Items', icon: 'box', color: 'var(--color-navy)' },
  { key: 'completed', label: 'Completed', icon: 'check', color: 'var(--color-completed)', status: 'Completed' },
  { key: 'pendingPo', label: 'Pending PO', icon: 'hourglass', color: 'var(--color-pending-po)', status: 'Pending PO' },
  { key: 'partialPo', label: 'Partial PO', icon: 'partial', color: 'var(--color-partial-po)', status: 'Partial PO' },
  { key: 'pendingPr', label: 'Pending PR', icon: 'pendingPr', color: 'var(--color-pending-pr)', status: 'Pending PR' },
];

export const VM_KPI_CARDS = [
  {
    key: 'vendors', label: 'No. of Vendors', icon: 'building', color: '#2E62AE',
    line: 'M0,22 C65,6 125,52 205,36 C285,20 340,48 400,34',
    fill: 'M0,38 C75,18 145,62 230,44 C305,28 355,54 400,42',
  },
  {
    key: 'materials', label: 'No. of Materials', icon: 'layers', color: '#EB822C',
    line: 'M0,20 C70,4 135,54 215,34 C290,16 345,46 400,32',
    fill: 'M0,36 C80,16 150,60 235,42 C310,26 358,52 400,40',
  },
] as const;

export const FISCAL_PERIOD_MESSAGE = 'Showing active fiscal period: FY 2026–2027';
