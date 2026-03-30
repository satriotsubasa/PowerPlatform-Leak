import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { Box } from '@mui/material';
import { ActivePageContext, DynamicsAction, ExtensionDisplayMode } from '#types/global';
import { messageService } from '#services/MessageService';
import { ExtensionConfigService, ExtensionConfig } from '#services/ExtensionConfigService';
import { ThemeProvider } from '#contexts/ThemeContext';
import { checkDynamicsViaXrm, getEnvironmentUrlFromXrm } from '#utils/dynamicsDetection';
import { fetchActiveTabPageContext } from '#utils/activePageContext';
import { formActions, navigationActions, debuggingActions } from '#config/actions';
import { appendMoreFeaturesToFormActions } from '#config/moreFeatures';
import { resolveDiagnosticsActions } from '#config/diagnostics';
import ActionSection from '#components/ActionSection';
import Favorites from '#components/Favorites';
import Impersonation from '#components/Impersonation';
import InputDialog from '#components/InputDialog';
import LoadingOverlay from '#components/LoadingOverlay';
import Toast from '#components/Toast';
import InlineAlert from '#components/InlineAlert';
import MyCommands from '#components/MyCommands';
import RecentlyUsed from '#components/RecentlyUsed';
import SidebarHeaderCard from '#components/SidebarHeaderCard';
import SidebarBottomRail from '#components/SidebarBottomRail';
import { material3Radii } from '../ui/material3/material3Tokens';

const App: React.FC = () => {
  const [loadingOpen, setLoadingOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'info' | 'warning' | 'error'>(
    'success'
  );
  const [inlineAlertOpen, setInlineAlertOpen] = useState(false);
  const [inlineAlertMessage, setInlineAlertMessage] = useState('');
  const [inlineAlertSeverity, setInlineAlertSeverity] = useState<
    'success' | 'info' | 'warning' | 'error'
  >('warning');
  const [inputDialogOpen, setInputDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'open-by-id' | 'new-record' | 'open-list'>(
    'open-by-id'
  );
  const [entityName, setEntityName] = useState('');
  const [recordId, setRecordId] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [extensionConfig, setExtensionConfig] = useState<ExtensionConfig>(
    ExtensionConfigService.getConfig()
  );
  const [favoriteIds, setFavoriteIds] = useState<DynamicsAction[]>([]);
  const [environmentUrl, setEnvironmentUrl] = useState<string>('');
  const [pageContext, setPageContext] = useState<ActivePageContext>({});

  // Function to show inline alert for critical messages
  const showInlineAlert = (
    message: string,
    severity: 'success' | 'info' | 'warning' | 'error' = 'warning'
  ) => {
    setInlineAlertMessage(message);
    setInlineAlertSeverity(severity);
    setInlineAlertOpen(true);
    // Auto-hide after 10 seconds for warnings/errors, 6 seconds for others
    setTimeout(
      () => {
        setInlineAlertOpen(false);
      },
      severity === 'warning' || severity === 'error' ? 10000 : 6000
    );
  };

  // Memoize action arrays for better performance
  const memoizedFormActions = useMemo(
    () => appendMoreFeaturesToFormActions(formActions, pageContext),
    [pageContext]
  );
  const memoizedNavigationActions = useMemo(() => navigationActions, []);
  const memoizedDebuggingActions = useMemo(
    () => (extensionConfig.showDebuggingSection !== false ? debuggingActions : []),
    [extensionConfig.showDebuggingSection]
  );
  const memoizedDiagnosticsActions = useMemo(
    () => resolveDiagnosticsActions(pageContext),
    [pageContext]
  );

  useEffect(() => {
    // Use shared helpers for detection and environment URL extraction

    const updateConnectionState = async (tab: chrome.tabs.Tab) => {
      const connected = await checkDynamicsViaXrm();
      setIsConnected(connected);

      if (connected) {
        const env = await getEnvironmentUrlFromXrm();
        setEnvironmentUrl(env ? new URL(env).hostname : '');
        setPageContext(await fetchActiveTabPageContext());
      } else {
        setEnvironmentUrl('');
        setPageContext({});
      }
    };

    const checkDynamicsConnection = async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
          await updateConnectionState(tab);
        } else {
          setIsConnected(false);
          setEnvironmentUrl('');
        }
      } catch (err) {
        console.error('Error checking connection:', err);
        setIsConnected(false);
        setEnvironmentUrl('');
      } finally {
        setIsChecking(false);
      }
    };

    checkDynamicsConnection();

    const handleTabUpdate = async (
      tabId: number,
      changeInfo: chrome.tabs.TabChangeInfo,
      tab: chrome.tabs.Tab
    ) => {
      if (tab.active && (changeInfo.url || changeInfo.status === 'complete')) {
        await updateConnectionState(tab);
      }
    };

    const handleTabActivated = async (activeInfo: chrome.tabs.TabActiveInfo) => {
      try {
        const tab = await chrome.tabs.get(activeInfo.tabId);
        if (tab) {
          await updateConnectionState(tab);
        }
      } catch (error) {
        console.error('Error handling tab activation:', error);
        setIsConnected(false);
        setEnvironmentUrl('');
      }
    };

    chrome.tabs.onUpdated.addListener(handleTabUpdate);
    chrome.tabs.onActivated.addListener(handleTabActivated);

    return () => {
      chrome.tabs.onUpdated.removeListener(handleTabUpdate);
      chrome.tabs.onActivated.removeListener(handleTabActivated);
    };
  }, []);

  // Load favorites
  useEffect(() => {
    const saved = localStorage.getItem('levelup-favorites');
    if (saved) {
      try {
        setFavoriteIds(JSON.parse(saved));
      } catch {}
    }
  }, []);

  // Listen for unsolicited toast notifications from MessageService
  useEffect(() => {
    const handleToastEvent = (
      event: CustomEvent<{ message: string; severity: 'success' | 'info' | 'warning' | 'error' }>
    ) => {
      setToastMessage(event.detail.message);
      setToastSeverity(event.detail.severity);
      setToastOpen(true);
    };

    window.addEventListener('levelup-toast', handleToastEvent as EventListener);

    return () => {
      window.removeEventListener('levelup-toast', handleToastEvent as EventListener);
    };
  }, []);

  // Initialize extension configuration
  useEffect(() => {
    const initializeConfig = async () => {
      await ExtensionConfigService.initialize();
      setExtensionConfig(ExtensionConfigService.getConfig());
    };

    initializeConfig();

    // Subscribe to config changes
    const unsubscribe = ExtensionConfigService.subscribe(setExtensionConfig);

    return unsubscribe;
  }, []);

  const handleDisplayModeChange = async (mode: ExtensionDisplayMode) => {
    await ExtensionConfigService.setDisplayMode(mode);
  };

  const handleFavoriteToggle = (buttonId: DynamicsAction) => {
    const newFavorites = favoriteIds.includes(buttonId)
      ? favoriteIds.filter(id => id !== buttonId)
      : [...favoriteIds, buttonId];
    setFavoriteIds(newFavorites);
    localStorage.setItem('levelup-favorites', JSON.stringify(newFavorites));
  };

  const favoriteButtons = useMemo(() => {
    const all = [
      ...memoizedFormActions,
      ...memoizedNavigationActions,
      ...memoizedDebuggingActions,
      ...memoizedDiagnosticsActions,
    ];
    return all.filter(a => favoriteIds.includes(a.id));
  }, [
    memoizedFormActions,
    memoizedNavigationActions,
    memoizedDebuggingActions,
    memoizedDiagnosticsActions,
    favoriteIds,
  ]);

  // All actions for recently used component
  const allActions = useMemo(() => {
    return [
      ...memoizedFormActions,
      ...memoizedNavigationActions,
      ...memoizedDebuggingActions,
      ...memoizedDiagnosticsActions,
    ];
  }, [
    memoizedFormActions,
    memoizedNavigationActions,
    memoizedDebuggingActions,
    memoizedDiagnosticsActions,
  ]);

  const filteredFormActions = useMemo(
    () =>
      extensionConfig.showFavorites
        ? memoizedFormActions.filter(a => !favoriteIds.includes(a.id))
        : memoizedFormActions,
    [memoizedFormActions, favoriteIds, extensionConfig.showFavorites]
  );
  const filteredNavigationActions = useMemo(
    () =>
      extensionConfig.showFavorites
        ? memoizedNavigationActions.filter(a => !favoriteIds.includes(a.id))
        : memoizedNavigationActions,
    [memoizedNavigationActions, favoriteIds, extensionConfig.showFavorites]
  );
  const filteredDebuggingActions = useMemo(
    () =>
      extensionConfig.showFavorites
        ? memoizedDebuggingActions.filter(a => !favoriteIds.includes(a.id))
        : memoizedDebuggingActions,
    [memoizedDebuggingActions, favoriteIds, extensionConfig.showFavorites]
  );
  const filteredDiagnosticsActions = useMemo(
    () =>
      extensionConfig.showFavorites
        ? memoizedDiagnosticsActions.filter(a => !favoriteIds.includes(a.id))
        : memoizedDiagnosticsActions,
    [memoizedDiagnosticsActions, favoriteIds, extensionConfig.showFavorites]
  );

  const handleActionClick = async (id: DynamicsAction) => {
    if (!isConnected) {
      setToastMessage('Please navigate to a Dynamics 365/Power Apps page to use this feature');
      setToastSeverity('warning');
      setToastOpen(true);
      return;
    }

    // Dispatch custom event for recently used tracking
    window.dispatchEvent(
      new CustomEvent('levelup-action-used', {
        detail: { actionId: id },
      })
    );

    // Check if this is a form action and do basic validation
    if (id.startsWith('form:')) {
      if (!isConnected) {
        showInlineAlert(
          'Form actions can only be used on Dynamics 365/Power Apps pages.',
          'warning'
        );
        return;
      }
    }

    if (id === 'navigation:open-record-by-id') {
      setDialogType('open-by-id');
      setInputDialogOpen(true);
      return;
    }
    if (id === 'navigation:new-record') {
      setDialogType('new-record');
      setInputDialogOpen(true);
      return;
    }
    if (id === 'navigation:open-list') {
      setDialogType('open-list');
      setInputDialogOpen(true);
      return;
    }

    setLoadingOpen(true);
    try {
      const response = await messageService.sendMessage(
        id,
        id.startsWith('diagnostics:') ? { pageContext } : undefined
      );
      if (!response.success) {
        setToastMessage(`Action failed: ${response.error || 'Unknown error'}`);
        setToastSeverity('error');
        setToastOpen(true);
      }
    } catch (error) {
      setToastMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setLoadingOpen(false);
    }
  };

  const handleDialogSubmit = async () => {
    if (dialogType === 'open-by-id') {
      if (!entityName.trim() || !recordId.trim()) {
        setToastMessage('Entity name and record ID are required');
        setToastSeverity('error');
        setToastOpen(true);
        return;
      }
    } else if (dialogType === 'new-record' || dialogType === 'open-list') {
      if (!entityName.trim()) {
        setToastMessage('Entity name is required');
        setToastSeverity('error');
        setToastOpen(true);
        return;
      }
    }

    setInputDialogOpen(false);
    setLoadingOpen(true);
    try {
      let action = '';
      let data: Record<string, string> = {};
      switch (dialogType) {
        case 'open-by-id':
          action = 'navigation:open-record-by-id';
          data = { entityName: entityName.trim(), recordId: recordId.trim() };
          break;
        case 'new-record':
          action = 'navigation:new-record';
          data = { entityName: entityName.trim() };
          break;
        case 'open-list':
          action = 'navigation:open-list';
          data = { entityName: entityName.trim() };
          break;
      }

      const response = await messageService.sendMessage(action as DynamicsAction, data);
      if (response.success) {
        let successMessage = '';
        switch (dialogType) {
          case 'open-by-id':
            successMessage = `Record opened: ${entityName} (${recordId})`;
            break;
          case 'new-record':
            successMessage = `New ${entityName} record created`;
            break;
          case 'open-list':
            successMessage = `${entityName} list opened`;
            break;
        }
        setToastMessage(successMessage);
        setToastSeverity('success');
        setToastOpen(true);
        setEntityName('');
        setRecordId('');
      } else {
        setToastMessage(`Action failed: ${response.error || 'Unknown error'}`);
        setToastSeverity('error');
        setToastOpen(true);
      }
    } catch (error) {
      setToastMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setLoadingOpen(false);
    }
  };

  const handleDialogCancel = () => {
    setInputDialogOpen(false);
    setEntityName('');
    setRecordId('');
  };

  const openAdminCenter = async () => {
    if (!isConnected) {
      setToastMessage('Please navigate to a Dynamics 365/Power Apps page to use this feature');
      setToastSeverity('warning');
      setToastOpen(true);
      return;
    }

    // Use the same action as the "Open Power Platform Admin Center" button
    await handleActionClick('navigation:open-power-platform-admin');
  };

  const openGitHubIssues = () => {
    chrome.tabs.create({ url: 'https://github.com/satriotsubasa/PowerPlatform-Leak' });
  };

  const openDiscord = () => {
    chrome.tabs.create({ url: 'https://discord.com/invite/MwdEqfeZXD' });
  };

  return (
    <Box
      className='sidebar-shell'
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxSizing: 'border-box',
        background: theme =>
          `linear-gradient(180deg, ${theme.palette.background.default} 0%, ${theme.palette.background.paper} 100%)`,
        color: 'text.primary',
      }}
    >
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <Box className='sidebar-scroll-region' sx={{ height: '100%' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            <SidebarHeaderCard />

            {isConnected && extensionConfig.showImpersonation && (
              <Box
                sx={{
                  borderRadius: material3Radii.large,
                  border: 1,
                  borderColor: 'divider',
                  backgroundColor: theme =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(30, 19, 23, 0.92)'
                      : 'rgba(255, 255, 255, 0.94)',
                  boxShadow: theme =>
                    theme.palette.mode === 'dark'
                      ? '0 14px 28px rgba(0, 0, 0, 0.2)'
                      : '0 10px 24px rgba(122, 31, 43, 0.06)',
                  px: 1.5,
                  py: 1.25,
                }}
              >
                <Impersonation />
              </Box>
            )}

            {isConnected ? (
              <>
                {extensionConfig.showRecentlyUsed && (
                  <RecentlyUsed
                    allActions={allActions}
                    onActionClick={handleActionClick}
                    onActionUsed={() => {}} // This is handled by the custom event
                  />
                )}
                {extensionConfig.showFavorites && favoriteButtons.length > 0 && (
                  <Favorites
                    favoriteButtons={favoriteButtons}
                    onActionClick={handleActionClick}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                )}
                {extensionConfig.showCustomCommands && (
                  <MyCommands
                    onToast={(message, severity) => {
                      setToastMessage(message);
                      setToastSeverity(severity);
                      setToastOpen(true);
                    }}
                  />
                )}
                {extensionConfig.showActionSections && (
                  <>
                    {extensionConfig.showFormSection !== false &&
                      filteredFormActions.length > 0 && (
                        <ActionSection
                          title='Form'
                          buttons={filteredFormActions}
                          onActionClick={handleActionClick}
                          onFavoriteToggle={handleFavoriteToggle}
                          favoriteIds={favoriteIds}
                          showFavoriteButtons={extensionConfig.showFavorites}
                          sectionColor='form'
                        />
                      )}
                    {extensionConfig.showNavigationSection !== false &&
                      filteredNavigationActions.length > 0 && (
                        <ActionSection
                          title='Navigation'
                          buttons={filteredNavigationActions}
                          onActionClick={handleActionClick}
                          onFavoriteToggle={handleFavoriteToggle}
                          favoriteIds={favoriteIds}
                          showFavoriteButtons={extensionConfig.showFavorites}
                          sectionColor='navigation'
                        />
                      )}
                    {filteredDebuggingActions.length > 0 && (
                      <ActionSection
                        title='Debugging'
                        buttons={filteredDebuggingActions}
                        onActionClick={handleActionClick}
                        onFavoriteToggle={handleFavoriteToggle}
                        favoriteIds={favoriteIds}
                        showFavoriteButtons={extensionConfig.showFavorites}
                        sectionColor='debugging'
                      />
                    )}
                    {filteredDiagnosticsActions.length > 0 && (
                      <ActionSection
                        title='Diagnostics & ALM'
                        buttons={filteredDiagnosticsActions}
                        onActionClick={handleActionClick}
                        onFavoriteToggle={handleFavoriteToggle}
                        favoriteIds={favoriteIds}
                        showFavoriteButtons={
                          extensionConfig.showFavorites && extensionConfig.displayMode !== 'simple'
                        }
                        sectionColor='debugging'
                      />
                    )}
                  </>
                )}
              </>
            ) : (
              <Box
                sx={{
                  borderRadius: material3Radii.large,
                  border: 1,
                  borderColor: 'divider',
                  backgroundColor: theme =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(30, 19, 23, 0.92)'
                      : 'rgba(255, 255, 255, 0.94)',
                  padding: '20px 16px',
                  textAlign: 'center',
                  color: 'text.secondary',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1.5,
                  minHeight: 220,
                }}
              >
                <Box component='p' sx={{ margin: 0, fontWeight: 600, color: 'text.primary' }}>
                  PowerPlatform-Leak is available only on Microsoft Dynamics 365 / Power Apps pages.
                </Box>
                <Box component='p' sx={{ fontSize: '0.875rem', margin: 0 }}>
                  Open or switch to a Dynamics 365/Power Apps tab to access actions, tools, and
                  commands.
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <InputDialog
        open={inputDialogOpen}
        onClose={handleDialogCancel}
        onSubmit={handleDialogSubmit}
        title={
          dialogType === 'open-by-id'
            ? 'Open Record by ID'
            : dialogType === 'new-record'
              ? 'Create New Record'
              : dialogType === 'open-list'
                ? 'Open Entity List'
                : ''
        }
        type={dialogType}
        entityName={entityName}
        recordId={recordId}
        onEntityNameChange={setEntityName}
        onRecordIdChange={setRecordId}
      />
      <LoadingOverlay open={loadingOpen} />
      <Toast
        open={toastOpen}
        onClose={() => setToastOpen(false)}
        message={toastMessage}
        severity={toastSeverity}
      />

      <SidebarBottomRail
        loading={isChecking}
        connected={isConnected}
        environmentUrl={environmentUrl}
        currentMode={extensionConfig.displayMode}
        onOpenAdmin={openAdminCenter}
        onOpenDiscord={openDiscord}
        onOpenGitHub={openGitHubIssues}
        onModeChange={handleDisplayModeChange}
      />

      {/* Floating overlay alerts - no layout shift */}
      <InlineAlert
        open={inlineAlertOpen}
        onClose={() => setInlineAlertOpen(false)}
        message={inlineAlertMessage}
        severity={inlineAlertSeverity}
      />
    </Box>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <ThemeProvider>
      <App />
    </ThemeProvider>
  );
}

export default App;
