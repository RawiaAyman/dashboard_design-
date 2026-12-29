import type { PrKpiData, PrStatusDataset } from '../types/procurement';
import type { AdmixtureTotal, ProductionDataset, VendorGradeData, VendorGrades } from '../types/qualityControl';
import type { CurrentUser } from '../types/user';
import type { VendorMaterialDataset } from '../types/vendorMaterial';
import type { DataSource } from './dataSource';

// Each dataset is a separate dynamic import, so it is only downloaded when a page needs it.
const json = async <T>(load: Promise<{ default: unknown }>): Promise<T> => (await load).default as T;

const GRADE_KEY = 'qc-vendor-grades-mock';
let savedGrades: VendorGrades | null = null;

function readSavedGrades(): VendorGrades {
  if (savedGrades) return savedGrades;
  try {
    return (JSON.parse(localStorage.getItem(GRADE_KEY) ?? 'null') as VendorGrades | null) ?? {};
  } catch {
    return {};
  }
}

export const mockDataSource: DataSource = {
  getCurrentUser: () => json<CurrentUser>(import('../data/mock/user.json')),
  getPrStatus: () => json<PrStatusDataset>(import('../data/mock/prStatus.json')),
  getPrKpis: () => json<PrKpiData>(import('../data/mock/prKpis.json')),
  getVendorMaterial: () => json<VendorMaterialDataset>(import('../data/mock/vendorMaterial.json')),
  getProduction: () => json<ProductionDataset>(import('../data/mock/production.json')),
  getAdmixtureTotals: () => json<AdmixtureTotal[]>(import('../data/mock/admixtureTotals.json')),

  async getVendorGrades() {
    const base = await json<VendorGradeData>(import('../data/mock/vendorGrades.json'));
    const saved = readSavedGrades();
    const grades: VendorGrades = {};
    for (const { id } of base.materials) grades[id] = { ...base.grades[id], ...saved[id] };
    return { ...base, grades };
  },

  async saveVendorGrades(grades) {
    savedGrades = structuredClone(grades);
    try {
      localStorage.setItem(GRADE_KEY, JSON.stringify(grades));
    } catch {
      /* storage blocked: kept until reload */
    }
  },
};
