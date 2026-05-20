import type { AlertFilters } from '../types/alert';

export const API_BASE = 'http://localhost:5185';

export function buildAlertsUrl(
  filters: AlertFilters,
  baseUrl: string = API_BASE,
): string {
  const params = new URLSearchParams();
  if (filters.severity?.trim()) {
    params.set('severity', filters.severity.trim());
  }
  if (filters.assetName?.trim()) {
    params.set('assetName', filters.assetName.trim());
  }
  const query = params.toString();
  return `${baseUrl}/api/alerts${query ? `?${query}` : ''}`;
}
