import React, { useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Collapse,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { DynamicsAction } from '#types/global';
import StandardActionButton, { StandardActionGrid } from '#components/StandardActionButton';
import { FeaturedActionTone } from '#config/featuredActionTheme';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import { material3Radii, material3Tokens } from '../../ui/material3/material3Tokens';

const ExpandMoreIcon = createMaterialSymbolIcon('expand_more');
const SearchIcon = createMaterialSymbolIcon('search');
const GridViewIcon = createMaterialSymbolIcon('grid_view');
const ListViewIcon = createMaterialSymbolIcon('view_list');
const ClearIcon = createMaterialSymbolIcon('close');

interface ActionButton {
  id: DynamicsAction;
  label: string;
  icon: React.ComponentType<any>;
  tooltip?: string;
  disabled?: boolean;
  category?: 'common' | 'advanced';
  priority?: number;
  featuredTone?: FeaturedActionTone;
}

interface ActionSectionProps {
  title: string;
  buttons: ActionButton[];
  onActionClick: (id: DynamicsAction) => void;
  onFavoriteToggle: (id: DynamicsAction) => void;
  favoriteIds: DynamicsAction[];
  showFavoriteButtons?: boolean;
  sectionColor?: 'form' | 'navigation' | 'debugging';
}

const SECTION_COPY: Record<string, string> = {
  Form: 'Inspect the current record, fields, and form behavior.',
  Navigation: 'Jump to frequently used apps, views, and admin destinations.',
  Debugging: 'Run diagnostics and recover the current page safely.',
  'Diagnostics & ALM': 'Inspect runtime health, ALM configuration, solution layers, and exact counts.',
};

const SECTION_TINTS: Record<
  NonNullable<ActionSectionProps['sectionColor']>,
  { soft: string; strong: string; pill: string }
> = {
  form: {
    soft: 'rgba(122, 31, 43, 0.08)',
    strong: 'rgba(122, 31, 43, 0.14)',
    pill: '#8f2333',
  },
  navigation: {
    soft: 'rgba(73, 94, 126, 0.08)',
    strong: 'rgba(73, 94, 126, 0.14)',
    pill: '#495e7e',
  },
  debugging: {
    soft: 'rgba(186, 104, 55, 0.08)',
    strong: 'rgba(186, 104, 55, 0.14)',
    pill: '#ba6837',
  },
};

const ActionSectionComponent: React.FC<ActionSectionProps> = ({
  title,
  buttons,
  onActionClick,
  onFavoriteToggle,
  favoriteIds,
  showFavoriteButtons = true,
  sectionColor = 'form',
}) => {
  const [expanded, setExpanded] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const sectionContentId = `${title.toLowerCase().replace(/\s+/g, '-')}-section-content`;

  const filteredButtons = useMemo(() => {
    if (!searchTerm.trim()) {
      return buttons;
    }

    const query = searchTerm.toLowerCase().trim();
    return buttons.filter(
      button =>
        button.label.toLowerCase().includes(query) || button.tooltip?.toLowerCase().includes(query)
    );
  }, [buttons, searchTerm]);

  if (buttons.length === 0) {
    return null;
  }

  const sectionTint = SECTION_TINTS[sectionColor];
  const filteredCount = filteredButtons.length;

  return (
    <Card
      variant='outlined'
      sx={{
        mb: 1.25,
        borderRadius: material3Radii.large,
        borderColor: 'divider',
        overflow: 'hidden',
        backgroundColor: theme =>
          theme.palette.mode === 'dark' ? 'rgba(30, 19, 23, 0.92)' : 'rgba(255, 255, 255, 0.92)',
        boxShadow: theme =>
          theme.palette.mode === 'dark'
            ? '0 14px 28px rgba(0, 0, 0, 0.2)'
            : '0 12px 24px rgba(122, 31, 43, 0.06)',
      }}
    >
      <Box
        sx={{
          backgroundColor: sectionTint.soft,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <CardHeader
          sx={{
            px: 2.25,
            py: 1.8,
            '& .MuiCardHeader-content': {
              minWidth: 0,
            },
          }}
          title={
            <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
              <Typography variant='h6' sx={{ fontSize: '0.95rem', fontWeight: 700 }}>
                {title}
              </Typography>
              <Chip
                label={filteredCount}
                size='small'
                sx={{
                  height: 22,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: '999px',
                  backgroundColor: sectionTint.pill,
                  color: '#ffffff',
                }}
              />
              {searchTerm && (
                <Chip
                  label={`"${searchTerm}"`}
                  size='small'
                  onDelete={event => {
                    event.stopPropagation();
                    setSearchTerm('');
                  }}
                  sx={{
                    height: 22,
                    fontSize: '0.72rem',
                    borderRadius: '999px',
                    backgroundColor: sectionTint.strong,
                    color: 'text.primary',
                  }}
                />
              )}
            </Stack>
          }
          subheader={
            <Typography
              component='span'
              sx={{
                display: 'block',
                mt: 0.35,
                fontSize: '0.76rem',
                lineHeight: 1.4,
                color: 'text.secondary',
              }}
            >
              {SECTION_COPY[title] || 'Browse actions, search the section, and pin favorites.'}
            </Typography>
          }
          action={
            <IconButton
              size='small'
              aria-label={`${expanded ? 'Collapse' : 'Expand'} ${title} section`}
              aria-expanded={expanded}
              aria-controls={sectionContentId}
              onClick={() => setExpanded(prev => !prev)}
              sx={{
                mt: 0.25,
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease-in-out',
                color: 'text.secondary',
              }}
            >
              <ExpandMoreIcon fontSize='small' />
            </IconButton>
          }
        />
      </Box>

      <Collapse id={sectionContentId} in={expanded} timeout='auto'>
        <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            sx={{ mb: 2 }}
          >
            <TextField
              size='small'
              placeholder={`Search ${title.toLowerCase()} actions`}
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <SearchIcon fontSize='small' sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position='end'>
                    <IconButton size='small' onClick={() => setSearchTerm('')}>
                      <ClearIcon fontSize='small' />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{
                flex: 1,
                '& .MuiOutlinedInput-root': {
                  borderRadius: material3Radii.medium,
                  backgroundColor: theme =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.04)'
                      : 'rgba(255,255,255,0.86)',
                },
              }}
            />

            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, nextMode: 'grid' | 'list' | null) => {
                if (nextMode) {
                  setViewMode(nextMode);
                }
              }}
              size='small'
              sx={{
                alignSelf: { xs: 'flex-end', sm: 'center' },
                '& .MuiToggleButton-root': {
                  borderRadius: '14px !important',
                  borderColor: 'divider',
                  px: 1.1,
                  color: 'text.secondary',
                  '&.Mui-selected': {
                    backgroundColor: sectionTint.pill,
                    color: '#ffffff',
                    '&:hover': {
                      backgroundColor: sectionTint.pill,
                    },
                  },
                },
              }}
            >
              <ToggleButton value='grid' aria-label='grid view'>
                <GridViewIcon fontSize='small' />
              </ToggleButton>
              <ToggleButton value='list' aria-label='list view'>
                <ListViewIcon fontSize='small' />
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          {filteredButtons.length > 0 ? (
            viewMode === 'grid' ? (
              <StandardActionGrid compactColumns='repeat(3, minmax(0, 1fr))'>
                {filteredButtons.map(button => (
                  <StandardActionButton
                    key={button.id}
                    id={button.id}
                    label={button.label}
                    icon={button.icon}
                    tooltip={button.tooltip}
                    disabled={button.disabled}
                        featuredTone={button.featuredTone}
                        onClick={() => onActionClick(button.id)}
                        isFavorite={favoriteIds.includes(button.id)}
                        onFavoriteToggle={() => onFavoriteToggle(button.id)}
                        showFavorite={showFavoriteButtons}
                        showLabel={true}
                      />
                    ))}
              </StandardActionGrid>
            ) : (
              <Stack spacing={1}>
                {filteredButtons.map(button => (
                  <StandardActionButton
                    key={button.id}
                    id={button.id}
                    label={button.label}
                    icon={button.icon}
                    tooltip={button.tooltip}
                    disabled={button.disabled}
                        featuredTone={button.featuredTone}
                        onClick={() => onActionClick(button.id)}
                        isFavorite={favoriteIds.includes(button.id)}
                        onFavoriteToggle={() => onFavoriteToggle(button.id)}
                        showFavorite={showFavoriteButtons}
                        showLabel={true}
                        layout='list'
                        supportingText={button.tooltip}
                  />
                ))}
              </Stack>
            )
          ) : (
            <Box
              sx={{
                borderRadius: material3Radii.medium,
                border: '1px dashed',
                borderColor: 'divider',
                backgroundColor: sectionTint.soft,
                px: 2,
                py: 2.5,
                textAlign: 'center',
              }}
            >
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: 'text.primary' }}>
                No actions found for "{searchTerm}"
              </Typography>
              <Typography sx={{ mt: 0.5, fontSize: '0.75rem', color: 'text.secondary' }}>
                Clear the filter to bring the full section back into view.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Collapse>
    </Card>
  );
};

const ActionSection = React.memo(ActionSectionComponent);

export default ActionSection;
