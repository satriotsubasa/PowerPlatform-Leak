import React from 'react';
import {
  Box,
  ButtonBase,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { FeaturedActionTone, getFeaturedActionPalette } from '#config/featuredActionTheme';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import { material3Radii, material3Tokens } from '../../ui/material3/material3Tokens';

const HeartIcon = createMaterialSymbolIcon('favorite');

export interface StandardActionButtonProps {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  tooltip?: string;
  disabled?: boolean;
  onClick: () => void;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  showFavorite?: boolean;
  additionalInfo?: string;
  showLabel?: boolean;
  favoriteVariant?: 'default' | 'subtle';
  favoriteIcon?: React.ComponentType<any>;
  featuredTone?: FeaturedActionTone;
  layout?: 'grid' | 'list';
  supportingText?: string;
}

const StandardActionButton: React.FC<StandardActionButtonProps> = ({
  id,
  label,
  icon: IconComponent,
  tooltip,
  disabled = false,
  onClick,
  isFavorite = false,
  onFavoriteToggle,
  showFavorite = false,
  additionalInfo,
  showLabel = true,
  favoriteVariant = 'default',
  favoriteIcon,
  featuredTone,
  layout = 'grid',
  supportingText,
}) => {
  const theme = useTheme();
  const featuredPalette = featuredTone
    ? getFeaturedActionPalette(featuredTone, theme.palette.mode === 'dark' ? 'dark' : 'light')
    : null;
  const isListLayout = layout === 'list';
  const FavoriteIcon = favoriteIcon || HeartIcon;

  const tooltipContent = additionalInfo ? (
    <Box>
      <Typography variant='caption' sx={{ fontWeight: 700 }}>
        {tooltip || label}
      </Typography>
      <Typography variant='caption' sx={{ display: 'block', opacity: 0.82 }}>
        {additionalInfo}
      </Typography>
    </Box>
  ) : (
    tooltip || label
  );

  const detailText = supportingText || (isListLayout ? tooltip : additionalInfo);

  return (
    <Box
      key={id}
      sx={{
        position: 'relative',
        minWidth: 0,
        width: '100%',
      }}
    >
      <Tooltip title={tooltipContent} arrow placement='top'>
        <Box sx={{ width: '100%' }}>
          <ButtonBase
            onClick={event => {
              if (disabled) {
                return;
              }

              event.currentTarget.blur();
              onClick();
            }}
            disabled={disabled}
            aria-disabled={disabled}
            sx={{
              width: '100%',
              minHeight: isListLayout ? 72 : 80,
              borderRadius: material3Radii.medium,
              border: '1px solid',
              borderColor: featuredPalette ? featuredPalette.border : 'divider',
              backgroundColor: featuredPalette
                ? featuredPalette.background
                : theme.palette.mode === 'dark'
                  ? 'rgba(255,255,255,0.04)'
                  : 'rgba(255,255,255,0.88)',
              boxShadow: featuredPalette
                ? featuredPalette.shadow
                : theme.palette.mode === 'dark'
                  ? '0 10px 18px rgba(0, 0, 0, 0.16)'
                  : '0 10px 20px rgba(122, 31, 43, 0.06)',
              color: disabled
                ? 'text.disabled'
                : featuredPalette
                  ? featuredPalette.text
                  : 'text.primary',
              opacity: disabled ? 0.52 : 1,
              cursor: disabled ? 'not-allowed' : 'pointer',
              px: isListLayout ? 1.05 : 0.9,
              py: isListLayout ? 0.95 : 0.85,
              display: 'flex',
              alignItems: isListLayout ? 'center' : 'stretch',
              justifyContent: isListLayout ? 'flex-start' : 'center',
              flexDirection: isListLayout ? 'row' : 'column',
              gap: isListLayout ? 0.9 : 0.65,
              textAlign: isListLayout ? 'left' : 'center',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
              '&:hover': {
                backgroundColor: disabled
                  ? featuredPalette
                    ? featuredPalette.background
                    : theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.04)'
                      : 'rgba(255,255,255,0.88)'
                  : featuredPalette
                    ? featuredPalette.hoverBackground
                    : theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(122, 31, 43, 0.08)',
                borderColor: featuredPalette ? featuredPalette.border : 'primary.main',
                boxShadow: disabled
                  ? 'none'
                  : featuredPalette
                    ? featuredPalette.shadow
                    : theme.palette.mode === 'dark'
                      ? '0 14px 28px rgba(0, 0, 0, 0.2)'
                      : '0 16px 30px rgba(122, 31, 43, 0.1)',
                transform: disabled ? 'none' : 'translateY(-1px)',
              },
              '&.Mui-disabled': {
                color: theme.palette.text.disabled,
                borderColor: theme.palette.divider,
              },
            }}
          >
            <Box
              sx={{
                width: isListLayout ? 36 : 32,
                height: isListLayout ? 36 : 32,
                borderRadius: material3Radii.small,
                backgroundColor: featuredPalette
                  ? 'rgba(255,255,255,0.18)'
                  : theme.palette.mode === 'dark'
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(122, 31, 43, 0.08)',
                color: featuredPalette ? featuredPalette.icon : 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mx: 'auto',
              }}
            >
              <IconComponent sx={{ fontSize: isListLayout ? '1.05rem' : '1rem' }} />
            </Box>

            <Box
              sx={{
                minWidth: 0,
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: isListLayout ? 'flex-start' : 'center',
                justifyContent: 'center',
                pr: isListLayout && showFavorite ? 4.5 : 0,
              }}
            >
              {showLabel && (
                <Typography
                  variant='body2'
                  sx={{
                    fontWeight: 700,
                    fontSize: isListLayout ? '0.86rem' : '0.76rem',
                    lineHeight: 1.15,
                    color: 'inherit',
                    maxWidth: '100%',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: isListLayout ? 1 : 2,
                    WebkitBoxOrient: 'vertical',
                    wordBreak: 'break-word',
                  }}
                >
                  {label}
                </Typography>
              )}

              {detailText && (
                <Typography
                  variant='caption'
                  sx={{
                    mt: showLabel ? 0.45 : 0,
                    fontSize: isListLayout ? '0.72rem' : '0.68rem',
                    lineHeight: 1.15,
                    color: featuredPalette ? 'rgba(255,255,255,0.82)' : 'text.secondary',
                    textAlign: isListLayout ? 'left' : 'center',
                    maxWidth: '100%',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: isListLayout ? 2 : 1,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {detailText}
                </Typography>
              )}
            </Box>
          </ButtonBase>
        </Box>
      </Tooltip>

      {showFavorite && onFavoriteToggle && (
        <Tooltip title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
          <IconButton
            size='small'
            onClick={e => {
              e.stopPropagation();
              onFavoriteToggle();
            }}
            sx={{
              position: 'absolute',
              top: isListLayout ? '50%' : -6,
              right: isListLayout ? 10 : -6,
              transform: isListLayout ? 'translateY(-50%)' : 'none',
              width: isListLayout ? 28 : 24,
              height: isListLayout ? 28 : 24,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              color:
                favoriteVariant === 'subtle'
                  ? 'text.disabled'
                  : isFavorite
                    ? 'error.main'
                    : 'text.disabled',
              opacity: favoriteVariant === 'subtle' ? 0.9 : isFavorite ? 1 : 0.72,
              borderRadius: '50%',
              boxShadow:
                theme.palette.mode === 'dark'
                  ? '0 6px 12px rgba(0,0,0,0.25)'
                  : '0 6px 14px rgba(0,0,0,0.12)',
              '&:hover': {
                backgroundColor: 'error.light',
                color: 'error.main',
                opacity: 1,
              },
            }}
          >
            <FavoriteIcon sx={{ fontSize: isListLayout ? '0.9rem' : '0.8rem' }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export const StandardActionGrid: React.FC<{
  children: React.ReactNode;
  minColumnWidth?: number;
  compactColumns?: string;
}> = ({ children, minColumnWidth = 96, compactColumns = 'repeat(3, minmax(0, 1fr))' }) => {
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: isCompact
          ? compactColumns
          : `repeat(auto-fit, minmax(${minColumnWidth}px, 1fr))`,
        gap: 0.9,
        alignItems: 'stretch',
      }}
    >
      {children}
    </Box>
  );
};

export default StandardActionButton;
