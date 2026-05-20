import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

const ROW_COUNT = 5;

export default function AlertsTableSkeleton() {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 100 }}>Severity</TableCell>
            <TableCell sx={{ width: 140 }}>Asset name</TableCell>
            <TableCell>Message</TableCell>
            <TableCell sx={{ width: 120 }}>Detected at</TableCell>
            <TableCell sx={{ width: 100 }}>Status</TableCell>
            <TableCell align="right" sx={{ width: 160 }}>
              Action
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from({ length: ROW_COUNT }, (_, i) => (
            <TableRow key={i}>
              <TableCell>
                <Skeleton variant="rounded" width={80} height={24} />
              </TableCell>
              <TableCell>
                <Skeleton variant="text" width="90%" />
              </TableCell>
              <TableCell>
                <Skeleton variant="text" />
              </TableCell>
              <TableCell>
                <Skeleton variant="text" width={90} />
              </TableCell>
              <TableCell>
                <Skeleton variant="text" width={70} />
              </TableCell>
              <TableCell align="right">
                <Skeleton
                  variant="rounded"
                  width={100}
                  height={30}
                  sx={{ ml: 'auto' }}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
