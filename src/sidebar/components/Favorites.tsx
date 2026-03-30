import React from 'react';
import { Card, CardContent, Typography, Box, IconButton, Collapse, Chip } from '@mui/material';
import { DynamicsAction } from '#types/global';
import StandardActionButton, { StandardActionGrid } from '#components/StandardActionButton';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import { material3Radii } from '../../ui/material3/material3Tokens';

const HeartIcon = createMaterialSymbolIcon('favorite');
const ExpandMoreIcon = createMaterialSymbolIcon('expand_more');
const CloseIcon = createMaterialSymbolIcon('close');

interface ActionButton {
  id: DynamicsAction;
  label: string;
  icon: React.ComponentType<any>;
  tooltip?: string;
}

interface FavoritesProps {
  favoriteButtons: ActionButton[];
  onActionClick: (id: DynamicsAction) => void;
  onFavoriteToggle: (id: DynamicsAction) => void;
}

// (no badge styles needed here)

const FavoritesComponent: React.FC<FavoritesProps> = ({
  favoriteButtons,
  onActionClick,
  onFavoriteToggle,
}) => {
  const [expanded, setExpanded] = React.useState(true);

  const handleExpandClick = () => setExpanded(!expanded);

  return (
    <Card
      sx={{
        mb: 1.25,
        scrollMarginBottom: 'calc(var(--sidebar-bottom-rail-height) + 24px)',
        borderRadius: material3Radii.large,
        border: 1,
        borderColor: 'divider',
        backgroundColor: theme =>
          theme.palette.mode === 'dark' ? 'rgba(30, 19, 23, 0.92)' : 'rgba(255, 255, 255, 0.92)',
        boxShadow: theme =>
          theme.palette.mode === 'dark'
            ? '0 14px 28px rgba(0, 0, 0, 0.2)'
            : '0 12px 24px rgba(122, 31, 43, 0.06)',
      }}
    >
      <CardContent sx={{ py: 0, px: 0, '&:last-child': { pb: 0 } }}>
        <Box
          onClick={handleExpandClick}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.25,
            py: 1.75,
            cursor: 'pointer',
            backgroundColor: theme =>
              theme.palette.mode === 'dark' ? 'rgba(143, 35, 51, 0.18)' : 'rgba(122, 31, 43, 0.08)',
            borderRadius: `${material3Radii.large} ${material3Radii.large} 0 0`,
            borderBottom: 1,
            borderColor: 'divider',
            transition: 'background-color 0.2s ease-in-out',
            '&:hover': {
              backgroundColor: theme =>
                theme.palette.mode === 'dark'
                  ? 'rgba(143, 35, 51, 0.24)'
                  : 'rgba(122, 31, 43, 0.12)',
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <HeartIcon
              sx={{
                fontSize: '1.1rem',
                color: 'error.main',
                backgroundColor: 'background.paper',
                borderRadius: material3Radii.small,
                padding: '6px',
              }}
            />
            <Typography
              variant='h6'
              sx={{
                fontSize: '0.95rem',
                fontWeight: 600,
                color: 'text.primary',
                userSelect: 'none',
              }}
            >
              Favorites
            </Typography>
            <Chip
              label={favoriteButtons.length}
              size='small'
              sx={{
                height: 20,
                fontSize: '0.7rem',
                fontWeight: 600,
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                '& .MuiChip-label': {
                  px: 1,
                },
              }}
            />
          </Box>

          <IconButton
            size='small'
            sx={{
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease-in-out',
              color: 'text.secondary',
            }}
          >
            <ExpandMoreIcon fontSize='small' />
          </IconButton>
        </Box>

        <Collapse in={expanded} timeout='auto' unmountOnExit>
          <Box sx={{ p: 2.25, pt: 1.75 }}>
            <StandardActionGrid minColumnWidth={80}>
              {favoriteButtons.map(button => (
                <StandardActionButton
                  key={button.id}
                  id={button.id}
                  label={button.label}
                  icon={button.icon}
                  tooltip={button.tooltip}
                  onClick={() => onActionClick(button.id)}
                  isFavorite={true}
                  onFavoriteToggle={() => onFavoriteToggle(button.id)}
                  showFavorite={true}
                  showLabel={true}
                  favoriteVariant='subtle'
                  favoriteIcon={CloseIcon}
                />
              ))}
            </StandardActionGrid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default React.memo(FavoritesComponent);
