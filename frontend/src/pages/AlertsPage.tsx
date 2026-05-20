import { useEffect, useState } from 'react';
import { Alert as MuiAlert, Typography } from '@mui/material';
import AlertsTable from '../components/AlertsTable';
import FilterBar from '../components/FilterBar';
import { useAlerts } from '../hooks/useAlerts';

export default function AlertsPage() {
  const [severity, setSeverity] = useState('');
  const [assetName, setAssetName] = useState('');
  const [debouncedAssetName, setDebouncedAssetName] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedAssetName(assetName), 300);
    return () => clearTimeout(timer);
  }, [assetName]);

  const { alerts, loading, error, acknowledge } = useAlerts({
    severity: severity || undefined,
    assetName: debouncedAssetName || undefined,
  });

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        AssetAlert
      </Typography>

      <FilterBar
        severity={severity}
        assetName={assetName}
        onSeverityChange={setSeverity}
        onAssetNameChange={setAssetName}
      />

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 2 }}>
        Showing {alerts.length} alerts
      </Typography>

      {error && (
        <MuiAlert severity="error" sx={{ mb: 2 }}>
          {error}
        </MuiAlert>
      )}

      <AlertsTable
        alerts={alerts}
        loading={loading}
        acknowledge={acknowledge}
      />
    </>
  );
}
