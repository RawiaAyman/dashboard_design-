import { expect, it } from 'vitest';
import prStatus from '../src/data/mock/prStatus.json';
import production from '../src/data/mock/production.json';
import vendorMaterial from '../src/data/mock/vendorMaterial.json';
import { PRODUCTION_COLUMNS } from '../src/data/config/productionColumns';

it('mock data matches the shapes the UI expects', () => {
  expect(prStatus.rows.every((r) => r.length === prStatus.columns.length)).toBe(true);
  // 29 source columns plus the admixture value; the table adds two derived cost columns
  expect(production.rows.every((r) => r.length === 30 && PRODUCTION_COLUMNS.length === 31)).toBe(true);
  expect(new Set(production.rows.map((r) => r[0])).size).toBe(production.rows.length);
  const materials = Object.values(production.materials as unknown as Record<string, [number, number][]>).flat();
  expect(materials.every(([i]) => i < production.materialNames.length)).toBe(true);
  expect(vendorMaterial.buyerVsVendors.every((b) => b.noOfVendors === b.vendors.length)).toBe(true);
});
