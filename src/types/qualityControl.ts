type Text = string | null;
type Num = number | null;

/** One production order exactly as the source delivers it (29 table columns + admixture value). */
export type ProductionRow = [
  po: number, date: string, plant: string, customerCode: Num, customerName: Text, project: Text,
  mixCode: Num, mixName: Text, strength: Num, cementStandard: Num, overCementPct: Num, overCementKg: Num,
  qty: Num, waste: Num, cementType: Text, concreteType: Text, cementQty: Num, aggregateQty: Num,
  sandQty: Num, cementitiousQty: Num, admixtureQty: Num, iceQty: Num, cementPerM3: Num,
  dolomitePerM3: Num, sandPerM3: Num, cementitiousPerM3: Num, admixPerM3: Num, admixPct: Num,
  icePerM3: Num, admixtureValue: Num,
];

export interface ProductionDataset {
  rows: ProductionRow[];
  materialNames: string[];
  /** PO number -> [index into materialNames, quantity] */
  materials: Record<string, [number, number][]>;
  /** Price per kg of ice. Without it the Ice Cost/m³ column stays blank. */
  icePrice?: number | null;
}

export interface PlantMetrics {
  qty: number;
  str: number | null;
  cem: number | null;
  dose: number | null;
  price: number | null;
  cost: number | null;
  ratio: number | null;
  value: number;
}

export type CementFilter = 'all' | 'opc' | 'cem3';

export type Grade = 'A' | 'B' | 'C';

export interface GradedMaterial {
  id: string;
  name: string;
}

export interface Vendor {
  id: string;
  name: string;
  /** Purchased quantity in tonnes. */
  qty: number;
}

/** materialId -> vendorId -> grade (null = not graded yet) */
export type VendorGrades = Record<string, Record<string, Grade | null>>;

export interface VendorGradeData {
  materials: GradedMaterial[];
  vendors: Record<string, Vendor[]>;
  grades: VendorGrades;
}

export interface AdmixtureTotal {
  id: string;
  name: string;
  value: number;
  qty: number;
}
