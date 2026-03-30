import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { getMaterial3ModeTokens, material3Radii } from '../../ui/material3/material3Tokens';

const SidebarHeaderCard: React.FC = () => {
  const theme = useTheme();
  const tokens = getMaterial3ModeTokens(theme.palette.mode === 'dark' ? 'dark' : 'light');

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
            <Typography variant='h6' sx={{ color: tokens.onPrimaryContainer }}>
              PowerPlatform-Leak
            </Typography>
            <Typography variant='body2' sx={{ color: tokens.onSurfaceVariant, mt: 0.25 }}>
              Material 3 baseline launcher for Dynamics 365 and Power Apps by SatrioTsubasa
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SidebarHeaderCard;
