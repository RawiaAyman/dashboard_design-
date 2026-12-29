export type ColumnKind = 'id' | 'date' | 'text' | 'n' | 'p';

const column = (label: string, kind: ColumnKind = 'text') => ({ label, kind });

/** Displayed columns; see toCells in utils/productionTable.ts. */
export const PRODUCTION_COLUMNS = [
  column('PO', 'id'), column('Posting Date', 'date'), column('Plant Name'), column('Customer Code', 'id'),
  column('Customer Name'), column('Project'), column('Mix Code', 'id'), column('Mix Name'),
  column('Strength', 'n'), column('Cement Standard', 'n'), column('Over Cement %', 'p'), column('Over Cement (Kg)', 'n'),
  column('Qty', 'n'), column('Waste And Trail', 'n'), column('Cement Type'), column('Concrete Type'),
  column('Cement Qty', 'n'), column('Aggregate Qty', 'n'), column('Sand Qty', 'n'), column('Cementitious Qty', 'n'),
  column('Admixture Qty', 'n'), column('Ice Qty', 'n'), column('Cement/m³', 'n'), column('Dolomite/m³', 'n'),
  column('Sand/m³', 'n'), column('Cementitious/m³', 'n'), column('Admix/m³', 'n'), column('Admixture Cost/m³', 'n'), column('Admix %', 'p'), column('Ice/m³', 'n'),
  column('Ice Cost/m³', 'n'),
];
