import { useState, type ReactElement } from 'react';
import {
  ErrorOutline,
  InfoOutlined,
  WarningAmber,
} from '@mui/icons-material';
import {
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { format, formatDistanceToNow } from 'date-fns';
import type { Alert } from '../types/alert';
import { Severity } from '../types/alert';
import {
  getSavedAcknowledgedBy,
  saveAcknowledgedBy,
} from '../utils/acknowledgedByStorage';

interface AlertsTableProps {
  alerts: Alert[];
  acknowledge: (id: string, acknowledgedBy: string) => Promise<void>;
}

const severityConfig: Record<
  Severity,
  {
    label: string;
    color: 'error' | 'warning' | 'info';
    icon: ReactElement;
  }
> = {
  [Severity.Critical]: {
    label: 'Critical',
    color: 'error',
    icon: <ErrorOutline fontSize="small" />,
  },
  [Severity.Warning]: {
    label: 'Warning',
    color: 'warning',
    icon: <WarningAmber fontSize="small" />,
  },
  [Severity.Info]: {
    label: 'Info',
    color: 'info',
    icon: <InfoOutlined fontSize="small" />,
  },
};

export default function AlertsTable({
  alerts,
  acknowledge,
}: AlertsTableProps) {
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());
  const [dialogAlertId, setDialogAlertId] = useState<string | null>(null);
  const [acknowledgedByInput, setAcknowledgedByInput] = useState('');

  const closeDialog = () => {
    setDialogAlertId(null);
  };

  const handleAcknowledge = async (id: string, acknowledgedBy: string) => {
    setPendingIds((prev) => new Set(prev).add(id));
    try {
      await acknowledge(id, acknowledgedBy);
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleConfirm = async () => {
    if (!dialogAlertId) return;
    const trimmed = acknowledgedByInput.trim();
    if (!trimmed) return;

    const id = dialogAlertId;
    saveAcknowledgedBy(trimmed);
    closeDialog();
    await handleAcknowledge(id, trimmed);
  };

  const confirmDisabled = acknowledgedByInput.trim().length === 0;

  return (
    <>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Severity</TableCell>
              <TableCell>Asset name</TableCell>
              <TableCell>Message</TableCell>
              <TableCell>Detected at</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {alerts.map((alert) => {
              const config = severityConfig[alert.severity];
              const isPending = pendingIds.has(alert.id);

              return (
                <TableRow
                  key={alert.id}
                  sx={{ opacity: alert.acknowledged ? 0.5 : 1 }}
                >
                  <TableCell>
                    <Chip
                      icon={config.icon}
                      label={config.label}
                      color={config.color}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{alert.assetName}</TableCell>
                  <TableCell>{alert.message}</TableCell>
                  <TableCell>
                    {formatDistanceToNow(new Date(alert.detectedAt), {
                      addSuffix: true,
                    })}
                  </TableCell>
                  <TableCell>
                    {alert.acknowledged ? 'Acknowledged' : 'Open'}
                  </TableCell>
                  <TableCell align="right">
                    {alert.acknowledged ? (
                      <Typography variant="caption" color="text.secondary">
                        Acknowledged by {alert.acknowledgedBy ?? 'unknown'} at{' '}
                        {alert.acknowledgedAt
                          ? format(
                              new Date(alert.acknowledgedAt),
                              'MMM d, yyyy h:mm a',
                            )
                          : 'unknown time'}
                      </Typography>
                    ) : (
                      <Button
                        variant="contained"
                        size="small"
                        disabled={isPending}
                        onClick={() => {
                          setDialogAlertId(alert.id);
                          setAcknowledgedByInput(getSavedAcknowledgedBy());
                        }}
                        sx={{ minWidth: 120 }}
                      >
                        {isPending ? (
                          <CircularProgress size={20} color="inherit" />
                        ) : (
                          'Acknowledge'
                        )}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogAlertId !== null} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>Acknowledge alert</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Your name"
            fullWidth
            value={acknowledgedByInput}
            onChange={(e) => setAcknowledgedByInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !confirmDisabled) {
                void handleConfirm();
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => void handleConfirm()}
            disabled={confirmDisabled}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
