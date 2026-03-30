import React, { useState } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import InformationDialog from './InformationDialog';
import { prepareOverlayAnchor } from '../utils/overlayFocus';

const InfoIcon = createMaterialSymbolIcon('info');

const InformationButton: React.FC = () => {
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    prepareOverlayAnchor(event.currentTarget);
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
  };

  return (
    <>
      <Tooltip title='Extension information and stats' placement='top'>
        <IconButton
          size='small'
          onClick={handleClick}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              color: 'info.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          <InfoIcon fontSize='small' />
        </IconButton>
      </Tooltip>
      <InformationDialog open={dialogOpen} onClose={handleClose} />
    </>
  );
};

export default InformationButton;
