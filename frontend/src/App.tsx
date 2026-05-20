import { Container, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import AlertsPage from './pages/AlertsPage';

const theme = createTheme();

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <AlertsPage />
      </Container>
    </ThemeProvider>
  );
}
