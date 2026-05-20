import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Severity, type Alert } from '../types/alert';
import { useAlerts } from './useAlerts';

const sampleAlerts: Alert[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    assetName: 'Pump Unit 7',
    severity: Severity.Warning,
    message: 'Test alert',
    detectedAt: '2026-05-20T12:00:00Z',
    acknowledged: false,
    acknowledgedAt: null,
    acknowledgedBy: null,
  },
];

describe('useAlerts', () => {
  it('loads alerts from the API on mount', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(sampleAlerts),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useAlerts({}));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.alerts).toEqual(sampleAlerts);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5185/api/alerts',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    vi.unstubAllGlobals();
  });
});
