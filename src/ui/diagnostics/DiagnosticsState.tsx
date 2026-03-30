import React from 'react';
import { Alert, Box, CircularProgress, Typography } from '@mui/material';

interface DiagnosticsStateProps {
  loading?: boolean;
  error?: string | null;
  emptyLabel?: string;
}

const DiagnosticsState: React.FC<DiagnosticsStateProps> = ({
  loading = false,
  error,
  emptyLabel = 'No diagnostics data is available for this tool yet.',
}) => {
  if (loading) {
    return (
      <Box sx={{ py: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
        <CircularProgress size={24} />
        <Typography variant='body2' color='text.secondary'>
          Loading diagnostics data…
        </Typography>
      </Box>
    );
  }

  if (error) {
    return <Alert severity='error'>{error}</Alert>;
  }

  return (
    <Box sx={{ py: 5, textAlign: 'center' }}>
      <Typography variant='body2' color='text.secondary'>
        {emptyLabel}
      </Typography>
    </Box>
  );
};

export default DiagnosticsState;
