import type { Grade, VendorGradeData } from '../types/qualityControl';

export const GRADES: [Grade, string][] = [['A', '#1d5079'], ['B', '#2A9D8F'], ['C', '#e9a100']];

export const isGrade = (value: unknown): value is Grade => GRADES.some(([g]) => g === value);

export function gradeSummary({ vendors, grades }: VendorGradeData, material: string) {
  const list = vendors[material] ?? [];
  const byGrade = GRADES.map(([g]) => list.filter((v) => grades[material]?.[v.id] === g));
  const sums = byGrade.map((group) => group.reduce((t, v) => t + v.qty, 0));
  const ungraded = list.filter((v) => !isGrade(grades[material]?.[v.id]));
  return { byGrade, sums, total: sums.reduce((a, b) => a + b, 0), ungraded, gradedCount: list.length - ungraded.length };
}
