import { useMemo, useState } from 'react';
import type { PaletteMode } from '@mui/material';
import { Container, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import AlertsPage from './pages/AlertsPage';
import { getInitialMode, saveThemeMode } from './utils/themeStorage';

export default function App() {
  const [mode, setMode] = useState<PaletteMode>(() => getInitialMode());

  const theme = useMemo(
    () => createTheme({ palette: { mode } }),
    [mode],
  );

  const toggleColorMode = () => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      saveThemeMode(next);
      return next;
    });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <AlertsPage mode={mode} onToggleColorMode={toggleColorMode} />
      </Container>
    </ThemeProvider>
  );
}
