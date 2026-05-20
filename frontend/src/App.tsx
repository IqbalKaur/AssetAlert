import { useState } from 'react';
import { useAlerts } from './hooks/useAlerts';
import { Severity } from './types/alert';

const severityLabels: Record<Severity, string> = {
  [Severity.Critical]: 'Critical',
  [Severity.Warning]: 'Warning',
  [Severity.Info]: 'Info',
};

export default function App() {
  const [severity, setSeverity] = useState('');
  const [assetName, setAssetName] = useState('');
  const { alerts, loading, error, acknowledge } = useAlerts({
    severity: severity || undefined,
    assetName: assetName || undefined,
  });

  return (
    <main style={{ padding: '1.5rem', maxWidth: 720 }}>
      <h1>AssetAlert</h1>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
        <label>
          Severity
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            style={{ display: 'block', marginTop: 4 }}
          >
            <option value="">All</option>
            <option value="Critical">Critical</option>
            <option value="Warning">Warning</option>
            <option value="Info">Info</option>
          </select>
        </label>
        <label>
          Asset name
          <input
            type="text"
            value={assetName}
            onChange={(e) => setAssetName(e.target.value)}
            placeholder="e.g. pump"
            style={{ display: 'block', marginTop: 4 }}
          />
        </label>
      </div>

      {loading && <p>Loading alerts…</p>}
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {alerts.map((alert) => (
          <li
            key={alert.id}
            style={{
              border: '1px solid #ccc',
              borderRadius: 8,
              padding: '0.75rem',
              marginBottom: '0.5rem',
            }}
          >
            <strong>{alert.assetName}</strong> — {severityLabels[alert.severity]}
            <p style={{ margin: '0.25rem 0' }}>{alert.message}</p>
            {!alert.acknowledged && (
              <button type="button" onClick={() => acknowledge(alert.id)}>
                Acknowledge
              </button>
            )}
            {alert.acknowledged && (
              <span style={{ color: 'green' }}>
                Acknowledged by {alert.acknowledgedBy ?? 'unknown'}
              </span>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
