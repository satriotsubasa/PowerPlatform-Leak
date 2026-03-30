import React from 'react';
import { Box, Card, CardContent, Chip, IconButton, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  getMaterial3ModeTokens,
  material3Radii,
} from '../../ui/material3/material3Tokens';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';

const SidebarClosedIcon = createMaterialSymbolIcon('dock_to_right');
const SidebarOpenIcon = createMaterialSymbolIcon('close');

interface PopupHeaderCardProps {
  isConnected: boolean;
  isChecking: boolean;
  showSidebarToggle?: boolean;
  isSidebarOpen?: boolean;
  isSidebarToggleBusy?: boolean;
  onSidebarToggle?: () => void;
}

const PopupHeaderCard: React.FC<PopupHeaderCardProps> = ({
  isConnected,
  isChecking,
  showSidebarToggle = false,
  isSidebarOpen = false,
  isSidebarToggleBusy = false,
  onSidebarToggle,
}) => {
  const theme = useTheme();
  const tokens = getMaterial3ModeTokens(theme.palette.mode === 'dark' ? 'dark' : 'light');
  const statusLabel = isChecking
    ? 'Checking connection'
    : isConnected
      ? 'Connected'
      : 'Not connected';
  const SidebarToggleIcon = isSidebarOpen ? SidebarOpenIcon : SidebarClosedIcon;
  const sidebarToggleLabel = isSidebarOpen ? 'Close sidebar' : 'Open sidebar';

  return (
    <Card
      elevation={0}
      sx={{
        overflow: 'hidden',
        borderRadius: material3Radii.large,
        background: `linear-gradient(145deg, ${tokens.primaryContainer} 0%, ${tokens.surfaceContainer} 100%)`,
        borderColor: tokens.outlineVariant,
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
          <Box
            component='img'
            src='icons/icon48.png'
            alt='PowerPlatform-Leak logo'
            sx={{
              width: 38,
              height: 38,
              borderRadius: material3Radii.small,
              flexShrink: 0,
              boxShadow: `0 10px 20px ${tokens.shadow}`,
            }}
          />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Chip
              size='small'
              label={statusLabel}
              sx={{
                mb: 1,
                backgroundColor: isConnected ? tokens.primary : tokens.surfaceVariant,
                color: isConnected ? tokens.onPrimary : tokens.onSurface,
              }}
            />
            <Typography variant='h6' sx={{ color: tokens.onPrimaryContainer }}>
              PowerPlatform-Leak
            </Typography>
            <Typography variant='body2' sx={{ color: tokens.onSurfaceVariant, mt: 0.25 }}>
              Material 3 baseline launcher for Dynamics 365 and Power Apps by SatrioTsubasa
            </Typography>
          </Box>
          {showSidebarToggle && onSidebarToggle && (
            <Tooltip title={sidebarToggleLabel}>
              <IconButton
                aria-label={sidebarToggleLabel}
                disabled={isSidebarToggleBusy}
                onClick={onSidebarToggle}
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: material3Radii.medium,
                  backgroundColor: isConnected ? tokens.primary : tokens.surfaceVariant,
                  color: isConnected ? tokens.onPrimary : tokens.onSurfaceVariant,
                  border: '1px solid',
                  borderColor: isConnected ? 'transparent' : tokens.outlineVariant,
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: isConnected
                      ? tokens.primary
                      : tokens.surfaceVariant,
                    boxShadow: `0 10px 18px ${tokens.shadow}`,
                  },
                }}
              >
                <SidebarToggleIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default PopupHeaderCard;
