import React from 'react';
import {
  Typography,
  Box,
  Chip,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Stack,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useImpersonation, UserToImpersonate } from '#hooks/useImpersonation';
import { material3Radii } from '../../ui/material3/material3Tokens';
import PrivilegeWarning from './PrivilegeWarning';
import ImpersonationStatusBanner from './ImpersonationStatusBanner';
import UserSearchInput from './UserSearchInput';

interface ImpersonationProps {
  compact?: boolean;
}

const Impersonation: React.FC<ImpersonationProps> = ({ compact = false }) => {
  const {
    hasImpersonationPrivilege,
    isCheckingPrivilege,
    isImpersonating,
    impersonatedUser,
    isCheckingStatus,
    searchResults,
    searchMessage,
    isSearching,
    hasMoreResults,
    favoriteUsers,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    error,
    startImpersonation,
    stopImpersonation,
    searchUsers,
    clearError,
    retryPrivilegeCheck,
  } = useImpersonation();

  const handleUserSelect = (user: UserToImpersonate | null) => {
    // This is handled within UserSearchInput component
  };

  return (
    <Card
      elevation={0}
      sx={{
        mb: compact ? 0.5 : 2,
        overflow: 'visible',
        borderRadius: compact ? material3Radii.medium : material3Radii.large,
        border: theme => `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
        background: theme =>
          `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${theme.palette.background.paper} 28%)`,
        boxShadow: theme => `0 18px 36px ${alpha(theme.palette.primary.dark, 0.14)}`,
      }}
    >
      <CardContent
        sx={{
          p: compact ? 1.5 : 2.25,
          '&:last-child': {
            pb: compact ? 1.5 : 2.25,
          },
        }}
      >
        <Stack spacing={compact ? 1.25 : 1.75}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 1.5,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant={compact ? 'subtitle1' : 'h6'}
                component='h2'
                sx={{ mb: 0.5, fontSize: compact ? '0.95rem' : '1.05rem', fontWeight: 700 }}
              >
                Impersonation
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                Search for a user, confirm the session, and stop it from the same surface.
              </Typography>
            </Box>

            {isImpersonating ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {isCheckingStatus && <CircularProgress size={compact ? 14 : 16} />}
                <Chip
                  label='Active'
                  color='success'
                  size={compact ? 'small' : 'medium'}
                  sx={{
                    bgcolor: theme => alpha(theme.palette.success.main, 0.14),
                    color: theme => theme.palette.success.dark,
                  }}
                />
              </Box>
            ) : hasImpersonationPrivilege === false ? (
              <Chip label='Privilege required' color='error' size={compact ? 'small' : 'medium'} />
            ) : hasImpersonationPrivilege === true ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {isCheckingStatus && <CircularProgress size={compact ? 14 : 16} />}
                <Chip
                  label='Inactive'
                  color='default'
                  size={compact ? 'small' : 'medium'}
                  sx={{
                    bgcolor: theme => alpha(theme.palette.primary.main, 0.08),
                    color: theme => theme.palette.text.primary,
                  }}
                />
              </Box>
            ) : (
              <Chip
                label={isCheckingPrivilege ? 'Checking access' : 'Checking'}
                size={compact ? 'small' : 'medium'}
                icon={<CircularProgress size={compact ? 12 : 14} />}
              />
            )}
          </Box>

          <PrivilegeWarning
            show={hasImpersonationPrivilege === false && !isImpersonating}
            onRetry={retryPrivilegeCheck}
            isRetrying={isCheckingPrivilege}
            compact={compact}
          />

          {(isImpersonating || hasImpersonationPrivilege === true) && (
            <>
              <ImpersonationStatusBanner
                isImpersonating={isImpersonating}
                impersonatedUser={impersonatedUser}
                onStopImpersonation={stopImpersonation}
                compact={compact}
              />

              {error && (
                <Alert
                  severity='error'
                  variant='outlined'
                  sx={{
                    borderRadius: material3Radii.medium,
                    bgcolor: theme => alpha(theme.palette.error.main, 0.05),
                  }}
                  onClose={clearError}
                >
                  {error}
                </Alert>
              )}

              {!isImpersonating && (
                <UserSearchInput
                  searchResults={searchResults}
                  isSearching={isSearching}
                  searchMessage={searchMessage}
                  hasMoreResults={hasMoreResults}
                  favoriteUsers={favoriteUsers}
                  onSearchChange={searchUsers}
                  onUserSelect={handleUserSelect}
                  onStartImpersonation={startImpersonation}
                  onAddToFavorites={addToFavorites}
                  onRemoveFromFavorites={removeFromFavorites}
                  isFavorite={isFavorite}
                  compact={compact}
                />
              )}
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default Impersonation;
