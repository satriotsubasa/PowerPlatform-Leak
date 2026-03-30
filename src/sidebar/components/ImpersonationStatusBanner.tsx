import React from 'react';
import { Alert, Button, Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { UserToImpersonate } from '#hooks/useImpersonation';
import { material3Radii } from '../../ui/material3/material3Tokens';

interface ImpersonationStatusBannerProps {
  isImpersonating: boolean;
  impersonatedUser: UserToImpersonate | null;
  onStopImpersonation: () => void;
  compact?: boolean;
}

const ImpersonationStatusBanner: React.FC<ImpersonationStatusBannerProps> = ({
  isImpersonating,
  impersonatedUser,
  onStopImpersonation,
  compact = false,
}) => {
  if (!isImpersonating || !impersonatedUser) return null;

  return (
    <Alert
      severity='info'
      variant='outlined'
      sx={{
        position: compact ? 'relative' : 'sticky',
        top: compact ? 'auto' : 0,
        zIndex: 1000,
        mb: compact ? 1.5 : 2,
        alignItems: 'flex-start',
        backgroundColor: theme => alpha(theme.palette.primary.main, 0.05),
        color: 'text.primary',
        borderColor: theme => alpha(theme.palette.primary.main, 0.18),
        borderLeft: theme => `4px solid ${theme.palette.primary.main}`,
        borderRadius: compact ? material3Radii.small : material3Radii.medium,
        boxShadow: theme => `0 12px 28px ${alpha(theme.palette.primary.dark, 0.12)}`,
        px: compact ? 1.25 : 1.5,
        py: compact ? 0.75 : 1,
        '& .MuiAlert-message': {
          width: '100%',
        },
      }}
      action={
        <Button
          size='small'
          variant='contained'
          onClick={onStopImpersonation}
          sx={{
            fontSize: compact ? '0.72rem' : '0.78rem',
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: material3Radii.pill,
            whiteSpace: 'nowrap',
          }}
        >
          Stop session
        </Button>
      }
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box>
          <Typography component='span' sx={{ fontWeight: 700, display: 'block' }}>
            Impersonation active
          </Typography>
          <Typography component='div' variant='body2' sx={{ mt: 0.25 }}>
            {impersonatedUser.fullname}
          </Typography>
          <Typography
            component='div'
            variant='caption'
            sx={{ opacity: 0.85, color: 'text.secondary' }}
          >
            Switching, suspending or refreshing tabs might stop impersonation.
          </Typography>
          <Typography
            component='div'
            variant='body2'
            sx={{
              opacity: 1,
              fontWeight: 700,
              color: 'text.primary',
              mt: 0.75,
            }}
          >
            Impersonation is not a native Dynamics 365/Power Apps feature.
          </Typography>
        </Box>
      </Box>
    </Alert>
  );
};

export default ImpersonationStatusBanner;
