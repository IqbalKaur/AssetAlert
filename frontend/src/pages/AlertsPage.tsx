import { useEffect, useState } from 'react';
import type { PaletteMode } from '@mui/material';
import {
  Alert as MuiAlert,
  Box,
  Button,
  Typography,
} from '@mui/material';
import AlertsTable from '../components/AlertsTable';
import AlertsTableSkeleton from '../components/AlertsTableSkeleton';
import FilterBar from '../components/FilterBar';
import ThemeToggle from '../components/ThemeToggle';
import { useAlerts } from '../hooks/useAlerts';

interface AlertsPageProps {
  mode: PaletteMode;
  onToggleColorMode: () => void;
}

export default function AlertsPage({
  mode,
  onToggleColorMode,
}: AlertsPageProps) {
  const [severity, setSeverity] = useState('');
  const [assetName, setAssetName] = useState('');
  const [debouncedAssetName, setDebouncedAssetName] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedAssetName(assetName), 300);
    return () => clearTimeout(timer);
  }, [assetName]);

  const { alerts, loading, error, acknowledge, refetch } = useAlerts({
    severity: severity || undefined,
    assetName: debouncedAssetName || undefined,
  });

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography variant="h4" component="h1">
          AssetAlert
        </Typography>
        <ThemeToggle mode={mode} onToggle={onToggleColorMode} />
      </Box>

      <FilterBar
        severity={severity}
        assetName={assetName}
        onSeverityChange={setSeverity}
        onAssetNameChange={setAssetName}
      />

      {loading ? (
        <AlertsTableSkeleton />
      ) : error ? (
        <MuiAlert
          severity="error"
          sx={{ mt: 2 }}
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error}
        </MuiAlert>
      ) : alerts.length === 0 ? (
        <Typography
          align="center"
          color="text.secondary"
          sx={{ py: 6, mt: 2 }}
        >
          No alerts match your filters.
        </Typography>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 2 }}>
            Showing {alerts.length} alerts
          </Typography>
          <AlertsTable alerts={alerts} acknowledge={acknowledge} />
        </>
      )}
    </>
  );
}
