import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Alert, Box, Card, CardContent, CircularProgress } from '@mui/material';
import { ExtensionConfig, ExtensionConfigService } from '#services/ExtensionConfigService';
import { checkDynamicsViaXrm } from '#utils/dynamicsDetection';
import { fetchActiveTabPageContext } from '#utils/activePageContext';
import { ActivePageContext, DynamicsAction } from '#types/global';
import { ThemeProvider } from '#contexts/ThemeContext';
import { ActionConfig, formActions, navigationActions } from '#config/actions';
import { appendMoreFeaturesToFormActions } from '#config/moreFeatures';
import { resolveDiagnosticsActions } from '#config/diagnostics';
import Impersonation from '#components/Impersonation';
import PopupActionSection from './components/PopupActionSection';
import PopupHeaderCard from './components/PopupHeaderCard';

const PopupApp: React.FC = () => {
  const [extensionConfig, setExtensionConfig] = useState<ExtensionConfig>(
    ExtensionConfigService.getConfig()
  );
  const [pageContext, setPageContext] = useState<ActivePageContext>({});
  const [isConnected, setIsConnected] = useState(true);
  const [isChecking, setIsChecking] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarToggling, setIsSidebarToggling] = useState(false);
  const [activeTabTarget, setActiveTabTarget] = useState<{
    tabId: number | null;
    windowId: number | null;
  }>({ tabId: null, windowId: null });
  const isSidebarTogglingRef = useRef(false);
  const [inlineToast, setInlineToast] = useState<null | {
    message: string;
    severity: 'success' | 'info' | 'warning' | 'error';
  }>(null);

  const isFirefox =
    typeof chrome !== 'undefined' && chrome.runtime && navigator.userAgent.includes('Firefox');
  const popupFormActions = appendMoreFeaturesToFormActions(formActions, pageContext);
  const popupDiagnosticsActions = resolveDiagnosticsActions(pageContext);
  type SidePanelToggleResponse = { success?: boolean; isOpen?: boolean; error?: string };

  const getActiveTabId = async (): Promise<number | null> => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab?.id ?? null;
  };

  const syncActiveTabTarget = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const target = {
      tabId: tab?.id ?? null,
      windowId: tab?.windowId ?? null,
    };

    setActiveTabTarget(target);
    return target;
  };

  const syncSidePanelState = async () => {
    if (isFirefox) {
      setIsSidebarOpen(false);
      return;
    }

    const activeTabId = await getActiveTabId();
    if (!activeTabId) {
      setIsSidebarOpen(false);
      return;
    }

    try {
      const sidePanelState = (await chrome.runtime.sendMessage({
        type: 'GET_SIDE_PANEL_STATUS_FOR_TAB',
        tabId: activeTabId,
      })) as { success?: boolean; isOpen?: boolean } | undefined;

      setIsSidebarOpen(Boolean(sidePanelState?.success && sidePanelState.isOpen));
    } catch (error) {
      setIsSidebarOpen(false);
    }
  };

  useEffect(() => {
    const checkConnection = async () => {
      setIsChecking(true);
      try {
        const connected = await checkDynamicsViaXrm();
        setIsConnected(connected);
        setPageContext(connected ? await fetchActiveTabPageContext() : {});
      } catch (error) {
        setIsConnected(false);
        setPageContext({});
      } finally {
        setIsChecking(false);
      }
    };

    checkConnection();
    syncSidePanelState();
    syncActiveTabTarget();

    const unsubscribe = ExtensionConfigService.subscribe(setExtensionConfig);
    return unsubscribe;
  }, []);

  const showInlineToast = (
    message: string,
    severity: 'success' | 'info' | 'warning' | 'error' = 'error'
  ) => {
    setInlineToast({ message, severity });
    window.setTimeout(() => setInlineToast(null), 4000);
  };

  const handleActionClick = async (actionId: DynamicsAction) => {
    try {
      if (isChecking || !isConnected) {
        showInlineToast(
          'Open the popup on a Dynamics 365 or Power Apps page to use these actions.',
          'warning'
        );
        return;
      }

      let actionData: unknown = undefined;

      if (actionId === 'navigation:open-record-by-id') {
        const recordId = prompt('Enter the record ID (GUID):');
        if (!recordId) return;

        const entityName = prompt(
          'Enter the entity logical name for the record (e.g., account, contact, opportunity):'
        );
        if (!entityName) return;

        actionData = { recordId: recordId.trim(), entityName: entityName.trim().toLowerCase() };
      } else if (actionId === 'navigation:new-record') {
        const entityName = prompt(
          'Enter the entity logical name (e.g., account, contact, opportunity):'
        );
        if (!entityName) return;

        actionData = { entityName: entityName.trim().toLowerCase() };
      } else if (actionId === 'navigation:open-list') {
        const entityName = prompt(
          'Enter the entity logical name (e.g., account, contact, opportunity):'
        );
        if (!entityName) return;

        actionData = { entityName: entityName.trim().toLowerCase() };
      } else if (actionId.startsWith('diagnostics:')) {
        actionData = { pageContext };
      }

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) {
        showInlineToast('No active browser tab was found.', 'error');
        return;
      }

      chrome.tabs.sendMessage(
        tab.id,
        {
          type: 'LEVELUP_REQUEST',
          action: actionId,
          data: actionData,
          requestId: Date.now().toString(),
        },
        response => {
          if (chrome.runtime.lastError) {
            console.error('Message send error:', chrome.runtime.lastError.message);
            showInlineToast(
              'Unable to reach the active Dynamics page. Refresh the tab and try again.',
              'warning'
            );
            return;
          }

          if (response?.success) {
            if (actionId === 'form:delete-current-record' && typeof response.data === 'string') {
              showInlineToast(response.data, 'success');
            }
            return;
          }

          if (response?.error) {
            showInlineToast(response.error, 'error');
          }
        }
      );
    } catch (error) {
      console.error('Error executing action:', error);
    }
  };

  const toggleSidebarFromHeader = async () => {
    if (isSidebarTogglingRef.current) {
      return;
    }

    setInlineToast(null);
    isSidebarTogglingRef.current = true;
    setIsSidebarToggling(true);
    try {
      const currentTarget = activeTabTarget;
      if (!currentTarget.tabId) {
        showInlineToast('No active browser tab was found.', 'warning');
        return;
      }

      if (isSidebarOpen) {
        const response = (await chrome.runtime.sendMessage({
          type: 'CLOSE_SIDE_PANEL_FOR_TAB',
          tabId: currentTarget.tabId,
        })) as SidePanelToggleResponse | undefined;
        if (!response?.success) {
          throw new Error(response?.error || 'Unable to close the sidebar.');
        }
        setIsSidebarOpen(Boolean(response?.success && response.isOpen));
        setInlineToast(null);
        return;
      }

      const sidePanelOptionsPromise = chrome.sidePanel.setOptions({
        tabId: currentTarget.tabId,
        path: 'sidebar.html',
        enabled: true,
      });
      const openSidePanelPromise = chrome.sidePanel.open({
        tabId: currentTarget.tabId,
        ...(currentTarget.windowId !== null ? { windowId: currentTarget.windowId } : {}),
      });
      await Promise.all([sidePanelOptionsPromise, openSidePanelPromise]);
      const setDisplayModePromise = ExtensionConfigService.setDisplayMode('default');
      const response = (await chrome.runtime.sendMessage({
        type: 'ENABLE_SIDE_PANEL_FOR_TAB',
        tabId: currentTarget.tabId,
      })) as SidePanelToggleResponse | undefined;
      if (!response?.success) {
        throw new Error(response?.error || 'Unable to open the sidebar.');
      }
      await setDisplayModePromise;
      setIsSidebarOpen(Boolean(response?.success && response.isOpen));
      setInlineToast(null);
    } catch (error) {
      console.error('Error toggling sidebar from popup header:', error);
      showInlineToast('Unable to toggle the sidebar right now.', 'error');
      await syncSidePanelState();
    } finally {
      isSidebarTogglingRef.current = false;
      setIsSidebarToggling(false);
    }
  };

  return (
    <Box
      sx={{
        width: '356px',
        minWidth: '356px',
        maxWidth: '356px',
        height: '600px',
        maxHeight: '600px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: theme =>
          `linear-gradient(180deg, ${theme.palette.background.default} 0%, ${theme.palette.background.paper} 100%)`,
      }}
    >
      <Box
        sx={{
          flex: 1,
          p: 1.5,
          position: 'relative',
          overflowY: 'auto',
          minHeight: 0,
        }}
      >
        <Box sx={{ display: 'grid', gap: 1.25 }}>
          <PopupHeaderCard
            isConnected={isConnected}
            isChecking={isChecking}
            showSidebarToggle={!isFirefox}
            isSidebarOpen={isSidebarOpen}
            isSidebarToggleBusy={isSidebarToggling}
            onSidebarToggle={toggleSidebarFromHeader}
          />

          {inlineToast && (
            <Alert severity={inlineToast.severity} onClose={() => setInlineToast(null)}>
              {inlineToast.message}
            </Alert>
          )}

          {isChecking && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 0.5 }}>
              <CircularProgress size={18} />
            </Box>
          )}

          {extensionConfig.showFormSection && (
            <PopupActionSection
              title='Form Actions'
              actions={popupFormActions.map((action: ActionConfig) => ({
                ...action,
                disabled: action.disabled || isChecking || !isConnected,
              }))}
              onActionClick={handleActionClick}
              emphasizeFeatured
            />
          )}

          {extensionConfig.showNavigationSection && (
            <PopupActionSection
              title='Navigation'
              actions={navigationActions.map((action: ActionConfig) => ({
                ...action,
                disabled: action.disabled || isChecking || !isConnected,
              }))}
              onActionClick={handleActionClick}
            />
          )}

          {extensionConfig.showActionSections && (
            <PopupActionSection
              title='Diagnostics & ALM'
              actions={popupDiagnosticsActions.map((action: ActionConfig) => ({
                ...action,
                disabled: action.disabled || isChecking || !isConnected,
              }))}
              onActionClick={handleActionClick}
            />
          )}

          {isConnected && extensionConfig.showImpersonation && (
            <Card elevation={0}>
              <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Impersonation compact />
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>
    </Box>
  );
};

const container = document.getElementById('popup-root');
if (container) {
  const root = createRoot(container);
  root.render(
    <ThemeProvider>
      <PopupApp />
    </ThemeProvider>
  );
}

export default PopupApp;
