import React from 'react';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { ExtensionDisplayMode } from '#types/global';

interface PopupSidebarModesProps {
  onSelectMode: (mode: ExtensionDisplayMode) => void;
}

const PopupSidebarModes: React.FC<PopupSidebarModesProps> = ({ onSelectMode }) => (
  <Card elevation={0}>
    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
      <Typography
        variant='subtitle2'
        sx={{ mb: 0.5, textTransform: 'uppercase', color: 'text.secondary' }}
      >
        Sidebar Modes
      </Typography>
      <Typography variant='body2' sx={{ color: 'text.secondary', mb: 1.25 }}>
        Open the side panel in the baseline `Default` or compact `Simple` mode.
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
        <Button variant='contained' onClick={() => onSelectMode('default')}>
          Default
        </Button>
        <Button variant='outlined' onClick={() => onSelectMode('simple')}>
          Simple
        </Button>
      </Box>
    </CardContent>
  </Card>
);

export default PopupSidebarModes;
