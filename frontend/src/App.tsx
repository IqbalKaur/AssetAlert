import { useState } from 'react';
import {
  Alert as MuiAlert,
  Box,
  Container,
  CssBaseline,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material';
import AlertsTable from './components/AlertsTable';
import { useAlerts } from './hooks/useAlerts';

const theme = createTheme();

export default function App() {
  const [severity, setSeverity] = useState('');
  const [assetName, setAssetName] = useState('');
  const { alerts, loading, error, acknowledge } = useAlerts({
    severity: severity || undefined,
    assetName: assetName || undefined,
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          AssetAlert
        </Typography>

        <Box
          sx={{
            display: 'flex',
            gap: 2,
            mb: 3,
            flexWrap: 'wrap',
          }}
        >
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel id="severity-filter-label">Severity</InputLabel>
            <Select
              labelId="severity-filter-label"
              label="Severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
              <MenuItem value="Warning">Warning</MenuItem>
              <MenuItem value="Info">Info</MenuItem>
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Asset name"
            placeholder="e.g. pump"
            value={assetName}
            onChange={(e) => setAssetName(e.target.value)}
            sx={{ minWidth: 200 }}
          />
        </Box>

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
      </Container>
    </ThemeProvider>
  );
}
