import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import DiagnosticsState from './DiagnosticsState';
import DiagnosticsTable from './DiagnosticsTable';
import { DiagnosticsLauncherState } from './useDiagnosticsLauncher';

interface DiagnosticsDialogProps {
  launcherState: DiagnosticsLauncherState;
  onClose: () => void;
}

const DiagnosticsDialog: React.FC<DiagnosticsDialogProps> = ({ launcherState, onClose }) => {
  const [activeSection, setActiveSection] = useState(0);
  const sections = launcherState.result?.sections ?? [];

  const visibleSection = useMemo(() => sections[activeSection] ?? sections[0], [sections, activeSection]);

  const copyAction = launcherState.result?.actions?.find(action => action.type === 'copy');
  const openAction = launcherState.result?.actions?.find(action => action.type === 'open');

  const handleCopy = async () => {
    if (!copyAction || copyAction.type !== 'copy') {
      return;
    }

    await navigator.clipboard.writeText(copyAction.value);
  };

  return (
    <Dialog open={launcherState.open} onClose={onClose} fullWidth maxWidth='md'>
      <DialogTitle>
        <Stack spacing={1}>
          <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
            <Typography variant='h6'>{launcherState.result?.title || 'Diagnostics & ALM'}</Typography>
            {launcherState.result?.scopeLabel && (
              <Chip size='small' label={launcherState.result.scopeLabel} />
            )}
          </Stack>
          {launcherState.result?.subtitle && (
            <Typography variant='body2' color='text.secondary'>
              {launcherState.result.subtitle}
            </Typography>
          )}
        </Stack>
      </DialogTitle>
      <DialogContent dividers sx={{ minHeight: 360 }}>
        {launcherState.loading || launcherState.error || !launcherState.result ? (
          <DiagnosticsState
            loading={launcherState.loading}
            error={launcherState.error}
            emptyLabel='No diagnostics data is available for this tool yet.'
          />
        ) : (
          <Stack spacing={2}>
            {launcherState.result.summary && (
              <Typography variant='body2' color='text.secondary'>
                {launcherState.result.summary}
              </Typography>
            )}
            {launcherState.result.warning && (
              <Chip color='warning' variant='outlined' label={launcherState.result.warning} sx={{ alignSelf: 'flex-start' }} />
            )}
            {sections.length > 1 && (
              <Tabs
                value={activeSection}
                onChange={(_, value: number) => setActiveSection(value)}
                variant='scrollable'
                scrollButtons='auto'
              >
                {sections.map((section, index) => (
                  <Tab key={section.id} label={section.label} id={`diagnostics-tab-${index}`} />
                ))}
              </Tabs>
            )}
            {visibleSection && (
              <Box>
                {visibleSection.description && (
                  <Typography variant='body2' color='text.secondary' sx={{ mb: 1.25 }}>
                    {visibleSection.description}
                  </Typography>
                )}
                {visibleSection.kind === 'table' ? (
                  <DiagnosticsTable section={visibleSection} />
                ) : (
                  <Stack spacing={1.25}>
                    {(visibleSection.details ?? []).map(item => (
                      <Box
                        key={`${visibleSection.id}-${item.label}`}
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 2,
                          p: 1.25,
                        }}
                      >
                        <Typography variant='caption' color='text.secondary'>
                          {item.label}
                        </Typography>
                        <Typography variant='body2'>{item.value}</Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        {copyAction && copyAction.type === 'copy' && <Button onClick={handleCopy}>{copyAction.label}</Button>}
        {openAction && openAction.type === 'open' && (
          <Button href={openAction.url} target='_blank' rel='noreferrer'>
            {openAction.label}
          </Button>
        )}
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default DiagnosticsDialog;
