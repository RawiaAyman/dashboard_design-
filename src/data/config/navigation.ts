export interface PageLink {
  path: string;
  label: string;
  subtitle: string;
}

export interface Department {
  id: string;
  label: string;
  /** Departments without a path are shown in the bar but have no screens yet. */
  path?: string;
  title?: string;
  documentTitle?: string;
  defaultPage?: string;
  pages?: PageLink[];
}

export const DEPARTMENTS: Department[] = [
  { id: 'profitability', label: 'Profitability' },
  {
    id: 'procurement',
    label: 'Procurement',
    path: '/procurement',
    title: 'Spare Parts',
    documentTitle: 'Spare Parts — Reliance Hub',
    defaultPage: 'vendor-material',
    pages: [
      { path: 'overview', label: 'Overview', subtitle: 'Executive summary of spare parts requisitions, fulfillment, and vendor spend.' },
      { path: 'details', label: 'Details', subtitle: 'Monitor procurement activity and order status.' },
      { path: 'vendor-material', label: 'Vendor & Material', subtitle: 'Analyze vendor spend, material pricing history, and buyer relationships.' },
    ],
  },
  { id: 'warehouse', label: 'Warehouse' },
  { id: 'operations', label: 'Operations' },
  {
    id: 'qc',
    label: 'QC',
    path: '/quality-control',
    title: 'Quality Control',
    documentTitle: 'Quality Control — Reliance Hub',
    defaultPage: 'summary',
    pages: [
      { path: 'summary', label: 'Summary', subtitle: 'Plant strength, cement content and admixture performance.' },
      { path: 'production', label: 'Production Details', subtitle: 'Production orders and their raw material consumption.' },
    ],
  },
];
