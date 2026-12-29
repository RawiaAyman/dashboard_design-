import { latestPeriod } from '../utils/production';
import { useProduction } from './queries';
import { useSessionState } from './useSessionState';

/** The month chosen in the QC date filter; defaults to the latest month with data. */
export function useQcPeriod() {
  const { data, error } = useProduction();
  const [picked, setMonth] = useSessionState<number | null>('qc.month', null);
  const latest = latestPeriod(data?.rows ?? []);
  return { data, error, year: latest.year, month: picked ?? latest.month, setMonth };
}
