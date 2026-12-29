import type { PrKpiData, PrStatusDataset } from '../types/procurement';
import type { AdmixtureTotal, ProductionDataset, VendorGradeData, VendorGrades } from '../types/qualityControl';
import type { CurrentUser } from '../types/user';
import type { VendorMaterialDataset } from '../types/vendorMaterial';

/** Everything the UI can ask for. Mock and HTTP implementations share this contract. */
export interface DataSource {
  getCurrentUser(): Promise<CurrentUser>;
  getPrStatus(): Promise<PrStatusDataset>;
  getPrKpis(): Promise<PrKpiData>;
  getVendorMaterial(): Promise<VendorMaterialDataset>;
  getProduction(): Promise<ProductionDataset>;
  getVendorGrades(): Promise<VendorGradeData>;
  saveVendorGrades(grades: VendorGrades): Promise<void>;
  getAdmixtureTotals(): Promise<AdmixtureTotal[]>;
}
