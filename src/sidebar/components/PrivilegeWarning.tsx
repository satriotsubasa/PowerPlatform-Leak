import React from 'react';
import { Alert, Typography, Button, Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import { material3Radii } from '../../ui/material3/material3Tokens';

const RefreshIcon = createMaterialSymbolIcon('refresh');

interface PrivilegeWarningProps {
  show: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
}

const PrivilegeWarning: React.FC<PrivilegeWarningProps> = ({
  show,
  onRetry,
  isRetrying = false,
  compact = false,
}) => {
  if (!show) return null;

  return (
    <Alert
      severity='warning'
      variant='outlined'
      sx={{
        mb: compact ? 1.5 : 0,
        borderRadius: compact ? material3Radii.small : material3Radii.medium,
        borderColor: theme => alpha(theme.palette.warning.main, 0.36),
        bgcolor: theme => alpha(theme.palette.warning.main, 0.08),
        '& .MuiAlert-message': {
          width: '100%',
        },
      }}
    >
      <Typography variant='body2' sx={{ fontWeight: 700 }}>
        Insufficient privileges
      </Typography>
      <Typography variant='caption' sx={{ display: 'block', mb: 1.25, color: 'text.secondary' }}>
        You need the "Act on Behalf of Another User" privilege to use impersonation features. Please
        contact your system administrator.
      </Typography>
      {onRetry && (
        <Box sx={{ mt: compact ? 0.5 : 1 }}>
          <Button
            size='small'
            variant='outlined'
            startIcon={<RefreshIcon />}
            onClick={onRetry}
            disabled={isRetrying}
            sx={{
              fontSize: compact ? '0.7rem' : '0.78rem',
              py: 0.6,
              px: 1.25,
              borderRadius: material3Radii.pill,
            }}
          >
            {isRetrying ? 'Checking...' : 'Retry privilege check'}
          </Button>
        </Box>
      )}
    </Alert>
  );
};

export default PrivilegeWarning;
