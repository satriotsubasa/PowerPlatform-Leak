import React from 'react';
import { useTheme } from '#contexts/ThemeContext';
import { Button, ButtonGroup, Tooltip } from '@mui/material';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';

const LightMode = createMaterialSymbolIcon('light_mode');
const DarkMode = createMaterialSymbolIcon('dark_mode');

const ThemeSwitchButtons: React.FC = () => {
  const { mode, toggleTheme } = useTheme();
  return (
    <ButtonGroup
      variant='contained'
      size='small'
      sx={{
        borderRadius: '999px',
        backgroundColor: theme =>
          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(122, 31, 43, 0.06)',
        boxShadow: 'none',
        p: 0.25,
        '& .MuiButton-root': {
          minWidth: 42,
          paddingInline: 1.1,
          color: 'text.primary',
          border: 'none',
          boxShadow: 'none',
        },
        '& .MuiButton-contained': {
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          boxShadow: 'none',
          '&:hover': {
            bgcolor: 'primary.dark',
          },
        },
        '& .MuiButton-text': {
          color: 'text.secondary',
          '&:hover': {
            bgcolor: 'action.hover',
          },
        },
      }}
    >
      <Tooltip title='Switch to light mode' arrow placement='top'>
        <Button
          onClick={() => mode !== 'light' && toggleTheme()}
          variant={mode === 'light' ? 'contained' : 'text'}
          sx={{ borderRadius: '999px' }}
          aria-label='Switch to light mode'
        >
          <LightMode fontSize='small' />
        </Button>
      </Tooltip>
      <Tooltip title='Switch to dark mode' arrow placement='top'>
        <Button
          onClick={() => mode !== 'dark' && toggleTheme()}
          variant={mode === 'dark' ? 'contained' : 'text'}
          sx={{ borderRadius: '999px' }}
          aria-label='Switch to dark mode'
        >
          <DarkMode fontSize='small' />
        </Button>
      </Tooltip>
    </ButtonGroup>
  );
};

export default ThemeSwitchButtons;
