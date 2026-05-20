import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';

export interface FilterBarProps {
  severity: string;
  assetName: string;
  onSeverityChange: (value: string) => void;
  onAssetNameChange: (value: string) => void;
}

export default function FilterBar({
  severity,
  assetName,
  onSeverityChange,
  onAssetNameChange,
}: FilterBarProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel id="severity-filter-label">Severity</InputLabel>
        <Select
          labelId="severity-filter-label"
          label="Severity"
          value={severity}
          onChange={(e) => onSeverityChange(e.target.value)}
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
        onChange={(e) => onAssetNameChange(e.target.value)}
        sx={{ minWidth: 220 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
}
