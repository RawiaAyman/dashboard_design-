export interface SpendSummaryRow {
  code: string;
  name: string;
  totalValue: number;
  poCount: number;
  lines: number;
  paidAboveMedian: number;
}

export interface MaterialPurchase {
  poIndex: string;
  vendorName: string;
  qty: number;
  up: number;
  buyer: string;
}

export interface MaterialPrice {
  material: string;
  description: string;
  qty: number;
  medianPrice: number;
  lastUp: number;
  purchases: MaterialPurchase[];
}

export interface BuyerVendorShare {
  vendorName: string;
  totalLineItems: number;
  value: number;
  contribution: number;
}

export interface BuyerSpend {
  buyerName: string;
  totalLineItems: number;
  noOfVendors: number;
  value: number;
  vendors: BuyerVendorShare[];
}

export interface VendorMaterialDataset {
  kpis: { vendors: number; materials: number };
  topVendors: SpendSummaryRow[];
  topMaterials: SpendSummaryRow[];
  materialPriceComparison: MaterialPrice[];
  buyerVsVendors: BuyerSpend[];
}
