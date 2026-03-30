import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface StatusIndicatorProps {
  loading: boolean;
  connected: boolean;
  environmentUrl?: string;
  onOpenAdmin?: (environmentUrl?: string) => void;
}

const StatusIndicatorComponent: React.FC<StatusIndicatorProps> = ({
  loading,
  connected,
  environmentUrl,
  onOpenAdmin,
}) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flex: 1 }}>
        <CircularProgress size={12} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='caption' sx={{ fontSize: '0.68rem', fontWeight: 700 }}>
            Checking connection
          </Typography>
          <Typography variant='body2' sx={{ fontSize: '0.76rem', color: 'text.secondary' }}>
            Syncing page context and environment details.
          </Typography>
        </Box>
      </Box>
    );
  }

  const canOpenAdmin = connected && Boolean(onOpenAdmin);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flex: 1 }}>
      <Box
        sx={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          backgroundColor: connected ? 'success.main' : 'error.main',
          boxShadow: connected
            ? '0 0 0 6px rgba(76, 175, 80, 0.16)'
            : '0 0 0 6px rgba(211, 47, 47, 0.12)',
          flexShrink: 0,
        }}
      />

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant='caption'
          sx={{
            display: 'block',
            fontSize: '0.68rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: connected ? 'success.main' : 'text.secondary',
          }}
        >
          {connected ? 'Connected' : 'Disconnected'}
        </Typography>

        <Box
          component='button'
          onClick={() => canOpenAdmin && onOpenAdmin?.(environmentUrl)}
          disabled={!canOpenAdmin}
          sx={{
            mt: 0.25,
            appearance: 'none',
            border: 'none',
            background: 'transparent',
            padding: 0,
            margin: 0,
            cursor: canOpenAdmin ? 'pointer' : 'default',
            minWidth: 0,
            textAlign: 'left',
            display: 'block',
            color: 'inherit',
          }}
          title={canOpenAdmin ? 'Open in Power Platform Admin Center' : undefined}
        >
          <Typography
            variant='body2'
            sx={{
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '0.8rem',
              fontWeight: 600,
              minWidth: 0,
              transition: 'color 0.2s ease',
              '&:hover': {
                color: canOpenAdmin ? 'primary.main' : 'text.primary',
              },
            }}
          >
            {environmentUrl ||
              (connected ? 'Open Power Platform Admin Center' : 'Browse to Dynamics')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

const StatusIndicator = React.memo(StatusIndicatorComponent);

export default StatusIndicator;
