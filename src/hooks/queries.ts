import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dataSource } from '../services';
import type { VendorGradeData, VendorGrades } from '../types/qualityControl';

export const useCurrentUser = () => useQuery({ queryKey: ['me'], queryFn: () => dataSource.getCurrentUser() });
export const usePrStatus = () => useQuery({ queryKey: ['pr-status'], queryFn: () => dataSource.getPrStatus() });
export const usePrKpis = () => useQuery({ queryKey: ['pr-kpis'], queryFn: () => dataSource.getPrKpis() });
export const useVendorMaterial = () =>
  useQuery({ queryKey: ['vendor-material'], queryFn: () => dataSource.getVendorMaterial() });
export const useProduction = () => useQuery({ queryKey: ['production'], queryFn: () => dataSource.getProduction() });
export const useVendorGrades = () =>
  useQuery({ queryKey: ['vendor-grades'], queryFn: () => dataSource.getVendorGrades() });
export const useAdmixtureTotals = () =>
  useQuery({ queryKey: ['admixture-totals'], queryFn: () => dataSource.getAdmixtureTotals() });

export function useSaveVendorGrades() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (grades: VendorGrades) => dataSource.saveVendorGrades(grades),
    onSuccess: (_, grades) => {
      client.setQueryData<VendorGradeData>(['vendor-grades'], (old) => old && { ...old, grades });
    },
  });
}
