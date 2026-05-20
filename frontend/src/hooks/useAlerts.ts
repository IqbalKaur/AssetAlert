import { useCallback, useEffect, useState } from 'react';
import type { Alert, AlertFilters } from '../types/alert';

const API_BASE = 'http://localhost:5185';

function buildAlertsUrl(filters: AlertFilters): string {
  const params = new URLSearchParams();
  if (filters.severity?.trim()) {
    params.set('severity', filters.severity.trim());
  }
  if (filters.assetName?.trim()) {
    params.set('assetName', filters.assetName.trim());
  }
  const query = params.toString();
  return `${API_BASE}/api/alerts${query ? `?${query}` : ''}`;
}

export function useAlerts(filters: AlertFilters) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetchCounter, setRefetchCounter] = useState(0);

  const severity = filters.severity ?? '';
  const assetName = filters.assetName ?? '';

  useEffect(() => {
    const controller = new AbortController();

    async function loadAlerts() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(buildAlertsUrl({ severity, assetName }), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch alerts (${response.status})`);
        }

        const data: Alert[] = await response.json();
        setAlerts(data);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
        setAlerts([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadAlerts();

    return () => controller.abort();
  }, [severity, assetName, refetchCounter]);

  const refetch = useCallback(() => {
    setRefetchCounter((c) => c + 1);
  }, []);

  const acknowledge = useCallback(async (id: string, acknowledgedBy: string) => {
    const trimmed = acknowledgedBy.trim();
    if (!trimmed) return;

    const previous = alerts;
    const now = new Date().toISOString();

    setAlerts((current) =>
      current.map((alert) =>
        alert.id === id
          ? {
              ...alert,
              acknowledged: true,
              acknowledgedAt: now,
              acknowledgedBy: trimmed,
            }
          : alert,
      ),
    );
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/api/alerts/${id}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acknowledgedBy: trimmed }),
      });

      if (!response.ok) {
        throw new Error(`Failed to acknowledge alert (${response.status})`);
      }

      const updated: Alert = await response.json();
      setAlerts((current) =>
        current.map((alert) => (alert.id === id ? updated : alert)),
      );
    } catch (err) {
      setAlerts(previous);
      setError(
        err instanceof Error ? err.message : 'Failed to acknowledge alert',
      );
    }
  }, [alerts]);

  return { alerts, loading, error, acknowledge, refetch };
}
