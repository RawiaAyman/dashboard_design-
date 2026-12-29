import type { DataSource } from './dataSource';

/**
 * Reads the same shapes from a secured backend.
 * Authentication belongs to the server (e.g. an HttpOnly session cookie); never put keys here.
 */
export function createHttpDataSource(baseUrl: string): DataSource {
  const root = baseUrl.replace(/\/$/, '');

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${root}${path}`, { credentials: 'include', ...init });
    if (!response.ok) throw new Error(`Request to ${path} failed (${response.status})`);
    return (response.status === 204 ? undefined : await response.json()) as T;
  }

  return {
    getCurrentUser: () => request('/me'),
    getPrStatus: () => request('/procurement/pr-status'),
    getPrKpis: () => request('/procurement/pr-kpis'),
    getVendorMaterial: () => request('/procurement/vendor-material'),
    getProduction: () => request('/quality-control/production'),
    getVendorGrades: () => request('/quality-control/vendor-grades'),
    getAdmixtureTotals: () => request('/quality-control/admixture-totals'),
    saveVendorGrades: (grades) =>
      request('/quality-control/vendor-grades', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(grades),
      }),
  };
}
