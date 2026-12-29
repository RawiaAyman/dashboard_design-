/** Raw PR status extract: column headers plus one string array per row. */
export interface PrStatusDataset {
  columns: string[];
  rows: string[][];
}

export type PrStatus = 'Completed' | 'Pending PO' | 'Partial PO' | 'Pending PR';

export interface PrKpiSummary {
  requested: number;
  completed: number;
  pendingPo: number;
  partialPo: number;
  pendingPr: number;
}

export type PrKpiKey = keyof PrKpiSummary;

/** Sparkline history behind each KPI card. */
export type PrKpiHistory = Record<PrKpiKey, number[]>;

export interface PrKpiData {
  summary: PrKpiSummary;
  history: PrKpiHistory;
}
