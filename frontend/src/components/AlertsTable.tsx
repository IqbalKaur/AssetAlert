import { useState, type ReactElement } from 'react';
import {
  ErrorOutline,
  InfoOutlined,
  WarningAmber,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { format, formatDistanceToNow } from 'date-fns';
import type { Alert } from '../types/alert';
import { Severity } from '../types/alert';

interface AlertsTableProps {
  alerts: Alert[];
  loading: boolean;
  acknowledge: (id: string) => Promise<void>;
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
  loading,
  acknowledge,
}: AlertsTableProps) {
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());

  const handleAcknowledge = async (id: string) => {
    setPendingIds((prev) => new Set(prev).add(id));
    try {
      await acknowledge(id);
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (alerts.length === 0) {
    return (
      <Typography color="text.secondary" py={2}>
        No alerts found.
      </Typography>
    );
  }

  return (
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
                      onClick={() => handleAcknowledge(alert.id)}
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
  );
}
