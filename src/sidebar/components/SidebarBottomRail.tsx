import React from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import { ExtensionDisplayMode } from '#types/global';
import StatusIndicator from '#components/StatusIndicator';
import InformationButton from '#components/InformationButton';
import ExtendedDisplayModeSelector from '#components/ExtendedDisplayModeSelector';
import ThemeSwitchButtons from '#components/ThemeSwitchButtons';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';

const GitHub = createMaterialSymbolIcon('code');
const Forum = createMaterialSymbolIcon('forum');

interface SidebarBottomRailProps {
  loading: boolean;
  connected: boolean;
  environmentUrl?: string;
  currentMode: ExtensionDisplayMode;
  onOpenAdmin: () => void;
  onOpenDiscord: () => void;
  onOpenGitHub: () => void;
  onModeChange: (mode: ExtensionDisplayMode) => void;
}

const railIconButtonSx = {
  width: 34,
  height: 34,
  borderRadius: '12px',
  border: '1px solid',
  borderColor: 'divider',
  color: 'text.secondary',
  backgroundColor: 'background.paper',
  '&:hover': {
    color: 'primary.main',
    borderColor: 'primary.main',
    backgroundColor: 'action.hover',
  },
};

const SidebarBottomRail: React.FC<SidebarBottomRailProps> = ({
  loading,
  connected,
  environmentUrl,
  currentMode,
  onOpenAdmin,
  onOpenDiscord,
  onOpenGitHub,
  onModeChange,
}) => {
  return (
    <Box
      className='sidebar-bottom-rail'
      sx={{
        px: 1.25,
        py: 1.25,
        borderTop: 1,
        borderColor: 'divider',
        backgroundColor: theme =>
          theme.palette.mode === 'dark' ? 'rgba(20, 12, 15, 0.96)' : 'rgba(255, 253, 253, 0.96)',
        backdropFilter: 'blur(18px)',
        boxShadow: theme =>
          theme.palette.mode === 'dark'
            ? '0 -12px 30px rgba(0, 0, 0, 0.28)'
            : '0 -12px 30px rgba(122, 31, 43, 0.08)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, minWidth: 0 }}>
        <StatusIndicator
          loading={loading}
          connected={connected}
          environmentUrl={environmentUrl}
          onOpenAdmin={onOpenAdmin}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
          <Tooltip title='Join Power Platform Discord Community' placement='top'>
            <IconButton size='small' onClick={onOpenDiscord} sx={railIconButtonSx}>
              <Forum fontSize='small' />
            </IconButton>
          </Tooltip>
          <Tooltip title='View upstream project on GitHub' placement='top'>
            <IconButton size='small' onClick={onOpenGitHub} sx={railIconButtonSx}>
              <GitHub fontSize='small' />
            </IconButton>
          </Tooltip>
          <InformationButton />
        </Box>
      </Box>

      <Box
        sx={{
          mt: 1.25,
          pt: 1.25,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        <ExtendedDisplayModeSelector currentMode={currentMode} onModeChange={onModeChange} />
        <ThemeSwitchButtons />
      </Box>
    </Box>
  );
};

export default SidebarBottomRail;
