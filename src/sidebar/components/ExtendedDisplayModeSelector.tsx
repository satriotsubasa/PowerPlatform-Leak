import React, { useState } from 'react';
import {
  Button,
  Menu,
  MenuItem,
  ListItemText,
  ListItemIcon,
  Tooltip,
  Typography,
  Divider,
} from '@mui/material';
import { ExtensionDisplayMode } from '#types/global';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import { prepareOverlayAnchor } from '../utils/overlayFocus';

const SettingsIcon = createMaterialSymbolIcon('settings');
const DefaultIcon = createMaterialSymbolIcon('dashboard_customize');
const SimpleIcon = createMaterialSymbolIcon('view_list');
const CheckIcon = createMaterialSymbolIcon('check');
const ExpandMoreIcon = createMaterialSymbolIcon('expand_more');

interface ExtendedDisplayModeSelectorProps {
  currentMode: ExtensionDisplayMode;
  onModeChange: (mode: ExtensionDisplayMode) => void;
}

const DISPLAY_MODE_CONFIG = {
  default: {
    label: 'Default',
    description: 'All features visible',
    icon: DefaultIcon,
  },
  simple: {
    label: 'Simple',
    description: 'Essential features only',
    icon: SimpleIcon,
  },
} as const;

const ExtendedDisplayModeSelector: React.FC<ExtendedDisplayModeSelectorProps> = ({
  currentMode,
  onModeChange,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(prepareOverlayAnchor(event.currentTarget));
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleModeSelect = (
    event: React.MouseEvent<HTMLLIElement>,
    mode: ExtensionDisplayMode
  ) => {
    event.currentTarget.blur();
    onModeChange(mode);
    handleClose();
  };

  return (
    <>
      <Tooltip title='Switch Sidebar Modes'>
        <Button
          onClick={handleClick}
          size='small'
          variant='text'
          aria-label='Switch Sidebar Modes'
          sx={{
            borderRadius: '999px',
            px: 1.25,
            color: 'text.primary',
            backgroundColor: 'action.hover',
            '&:hover': {
              backgroundColor: 'action.selected',
            },
          }}
          startIcon={<SettingsIcon fontSize='small' />}
          endIcon={<ExpandMoreIcon fontSize='small' />}
        >
          {DISPLAY_MODE_CONFIG[currentMode].label}
        </Button>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              minWidth: 240,
              maxWidth: 280,
              borderRadius: '20px',
              mt: 0.75,
              '& .MuiMenuItem-root': {
                py: 1,
              },
            },
          },
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <Typography
          variant='overline'
          sx={{
            px: 2,
            py: 1,
            fontWeight: 600,
            color: 'text.secondary',
            fontSize: '0.7rem',
          }}
        >
          Display Mode
        </Typography>
        <Divider />

        {(
          Object.entries(DISPLAY_MODE_CONFIG) as [
            ExtensionDisplayMode,
            (typeof DISPLAY_MODE_CONFIG)[ExtensionDisplayMode],
          ][]
        ).map(([mode, config]) => {
          const IconComponent = config.icon;
          const isSelected = currentMode === mode;

          return (
            <MenuItem
              key={mode}
              onClick={event => handleModeSelect(event, mode)}
              selected={isSelected}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                  // Ensure text is always readable
                  '& .MuiListItemText-primary': {
                    color: 'primary.contrastText',
                    fontWeight: 600,
                  },
                  '& .MuiListItemText-secondary': {
                    color: 'primary.contrastText',
                    opacity: 0.9,
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: isSelected ? 'primary.contrastText' : 'text.secondary',
                  minWidth: 36,
                }}
              >
                <IconComponent fontSize='small' />
              </ListItemIcon>
              <ListItemText
                primary={config.label}
                secondary={config.description}
                sx={{
                  '& .MuiListItemText-primary': {
                    color: isSelected ? 'inherit' : 'text.primary',
                    fontWeight: isSelected ? 600 : 400,
                  },
                  '& .MuiListItemText-secondary': {
                    color: isSelected ? 'inherit' : 'text.secondary',
                    opacity: isSelected ? 0.9 : 0.7,
                    fontSize: '0.75rem',
                  },
                }}
              />
              {isSelected && (
                <CheckIcon
                  fontSize='small'
                  sx={{
                    color: 'primary.contrastText',
                    ml: 1,
                  }}
                />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};

export default ExtendedDisplayModeSelector;
