/** @jest-environment jsdom */

import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import PopupApp from '../../src/popup/popup';
import { ThemeProvider } from '../../src/sidebar/contexts/ThemeContext';
import { ExtensionConfigService } from '../../src/services/ExtensionConfigService';
import { checkDynamicsViaXrm } from '#utils/dynamicsDetection';

jest.mock('#utils/dynamicsDetection', () => ({
  __esModule: true,
  checkDynamicsViaXrm: jest.fn().mockResolvedValue(true),
  getEnvironmentUrlFromXrm: jest.fn().mockResolvedValue('https://contoso.crm.dynamics.com'),
}));

jest.mock('#utils/activePageContext', () => ({
  __esModule: true,
  fetchActiveTabPageContext: jest.fn().mockResolvedValue({
    pageType: 'entityrecord',
    entityName: 'account',
    entityId: 'account-id',
  }),
}));

jest.mock('#components/Impersonation', () => {
  const React = require('react');

  return {
    __esModule: true,
    default: () =>
      React.createElement('div', { 'data-testid': 'popup-impersonation-stub' }, 'Impersonation'),
  };
});

const flushPromises = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

const findButtonByLabel = (container: HTMLElement, label: string): HTMLButtonElement | null => {
  const buttons = Array.from(container.querySelectorAll('button'));
  return (
    buttons.find(
      button =>
        button.textContent?.replace(/\s+/g, ' ').trim().includes(label) ||
        button.getAttribute('aria-label')?.includes(label)
    ) ?? null
  );
};

describe('popup runtime interaction', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    (chrome.tabs.query as jest.Mock).mockResolvedValue([{ id: 77, windowId: 1 }]);
    let sidePanelOpen = false;
    (chrome.runtime.sendMessage as jest.Mock).mockImplementation(message => {
      if (message?.type === 'GET_SIDE_PANEL_STATUS_FOR_TAB') {
        return Promise.resolve({ success: true, isOpen: sidePanelOpen });
      }

      if (message?.type === 'ENABLE_SIDE_PANEL_FOR_TAB') {
        sidePanelOpen = true;
        return Promise.resolve({ success: true, isOpen: true });
      }

      if (message?.type === 'CLOSE_SIDE_PANEL_FOR_TAB') {
        sidePanelOpen = false;
        return Promise.resolve({ success: true, isOpen: false });
      }

      return Promise.resolve({ success: true });
    });
    window.close = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('toggles the sidebar from the popup header and always opens it in default mode', async () => {
    const setDisplayModeSpy = jest
      .spyOn(ExtensionConfigService, 'setDisplayMode')
      .mockResolvedValue(undefined);

    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    const sidebarToggle = findButtonByLabel(container, 'Open sidebar');

    expect(sidebarToggle).not.toBeNull();

    await act(async () => {
      sidebarToggle?.click();
    });
    await flushPromises();

    const closeSidebarToggle = findButtonByLabel(container, 'Close sidebar');
    expect(closeSidebarToggle).not.toBeNull();

    await act(async () => {
      closeSidebarToggle?.click();
    });
    await flushPromises();

    expect(setDisplayModeSpy).toHaveBeenCalledTimes(1);
    expect(setDisplayModeSpy).toHaveBeenCalledWith('default');
    expect(chrome.runtime.sendMessage).toHaveBeenCalledWith({
      type: 'GET_SIDE_PANEL_STATUS_FOR_TAB',
      tabId: 77,
    });
    expect(chrome.sidePanel.setOptions).toHaveBeenCalledWith({
      tabId: 77,
      path: 'sidebar.html',
      enabled: true,
    });
    expect(chrome.sidePanel.open).toHaveBeenCalledWith({ tabId: 77, windowId: 1 });
    expect(chrome.runtime.sendMessage).toHaveBeenCalledWith({
      type: 'ENABLE_SIDE_PANEL_FOR_TAB',
      tabId: 77,
    });
    expect(chrome.runtime.sendMessage).toHaveBeenCalledWith({
      type: 'CLOSE_SIDE_PANEL_FOR_TAB',
      tabId: 77,
    });
    expect(window.close).not.toHaveBeenCalled();
    expect(chrome.sidePanel.open.mock.invocationCallOrder[0]).toBeLessThan(
      setDisplayModeSpy.mock.invocationCallOrder[0]
    );
  });

  it('ignores rapid repeat clicks while the sidebar toggle request is still in flight', async () => {
    const setDisplayModeSpy = jest
      .spyOn(ExtensionConfigService, 'setDisplayMode')
      .mockResolvedValue(undefined);

    let resolveOpen: ((value: unknown) => void) | undefined;
    (chrome.runtime.sendMessage as jest.Mock).mockImplementation(message => {
      if (message?.type === 'GET_SIDE_PANEL_STATUS_FOR_TAB') {
        return Promise.resolve({ success: true, isOpen: false });
      }

      if (message?.type === 'ENABLE_SIDE_PANEL_FOR_TAB') {
        return new Promise(resolve => {
          resolveOpen = resolve;
        });
      }

      return Promise.resolve({ success: true, isOpen: false });
    });

    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    const sidebarToggle = findButtonByLabel(container, 'Open sidebar');
    expect(sidebarToggle).not.toBeNull();

    await act(async () => {
      sidebarToggle?.click();
      sidebarToggle?.click();
    });

    expect(setDisplayModeSpy).toHaveBeenCalledTimes(1);
    expect(
      (chrome.runtime.sendMessage as jest.Mock).mock.calls.filter(
        ([message]) => message?.type === 'ENABLE_SIDE_PANEL_FOR_TAB'
      )
    ).toHaveLength(1);

    await act(async () => {
      resolveOpen?.({ success: true, isOpen: true });
    });
    await flushPromises();
  });

  it('clears a previous sidebar toggle error after a later successful open', async () => {
    const setDisplayModeSpy = jest
      .spyOn(ExtensionConfigService, 'setDisplayMode')
      .mockResolvedValue(undefined);

    (chrome.sidePanel.open as jest.Mock)
      .mockRejectedValueOnce(new Error('gesture lost'))
      .mockResolvedValue(undefined);

    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    const sidebarToggle = findButtonByLabel(container, 'Open sidebar');
    expect(sidebarToggle).not.toBeNull();

    await act(async () => {
      sidebarToggle?.click();
    });
    await flushPromises();

    expect(container.textContent).toContain('Unable to toggle the sidebar right now.');

    await act(async () => {
      sidebarToggle?.click();
    });
    await flushPromises();

    expect(setDisplayModeSpy).toHaveBeenCalledTimes(1);
    expect(container.textContent).not.toContain('Unable to toggle the sidebar right now.');
  });

  it('disables popup actions when the active tab is not a Dynamics page', async () => {
    (checkDynamicsViaXrm as jest.Mock).mockResolvedValueOnce(false);

    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    const logicalNamesButton = findButtonByLabel(container, 'Logical Names');
    const openByIdButton = findButtonByLabel(container, 'Open by ID');
    const deleteRecordButton = findButtonByLabel(container, 'Delete Record');

    expect(logicalNamesButton).not.toBeNull();
    expect(openByIdButton).not.toBeNull();
    expect(deleteRecordButton).not.toBeNull();
    expect(logicalNamesButton?.disabled).toBe(true);
    expect(openByIdButton?.disabled).toBe(true);
    expect(deleteRecordButton?.disabled).toBe(true);

    await act(async () => {
      logicalNamesButton?.click();
    });

    expect(chrome.tabs.sendMessage).not.toHaveBeenCalled();
  });

  it('routes diagnostics actions to the active Dynamics page instead of opening an in-popup dialog', async () => {
    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    (chrome.tabs.sendMessage as jest.Mock).mockImplementation((_tabId, message, callback) => {
      callback?.({ success: true, data: { opened: true } });
    });

    const diagnosticsButton = findButtonByLabel(container, 'Plug-in Trace Logs');
    expect(diagnosticsButton).not.toBeNull();

    await act(async () => {
      diagnosticsButton?.click();
    });

    expect(chrome.tabs.sendMessage).toHaveBeenCalledWith(
      77,
      expect.objectContaining({
        type: 'LEVELUP_REQUEST',
        action: 'diagnostics:view-plugin-trace-logs',
      }),
      expect.any(Function)
    );
    expect(Array.from(document.body.querySelectorAll('[role="dialog"]'))).toHaveLength(0);
    expect(container.textContent).not.toContain('Unable to load diagnostics data.');
  });
});
