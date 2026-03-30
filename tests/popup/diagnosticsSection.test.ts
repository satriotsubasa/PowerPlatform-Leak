/** @jest-environment jsdom */

import fs from 'fs';
import path from 'path';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import PopupApp from '../../src/popup/popup';
import { ThemeProvider } from '../../src/sidebar/contexts/ThemeContext';

jest.mock('#utils/dynamicsDetection', () => ({
  __esModule: true,
  checkDynamicsViaXrm: jest.fn().mockResolvedValue(true),
  getEnvironmentUrlFromXrm: jest.fn().mockResolvedValue('https://contoso.crm.dynamics.com'),
}));

jest.mock('#utils/activePageContext', () => ({
  __esModule: true,
  fetchActiveTabPageContext: jest.fn().mockResolvedValue({
    pageType: 'entitylist',
    entityName: 'account',
    entityId: 'account-id',
    viewId: 'savedquery-id',
    diagnostics: {
      liveMonitor: 'ready',
      solutionLayers: 'exact-component',
      trueViewRecordCount: 'ready',
    },
  }),
}));

jest.mock('#components/Impersonation', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { 'data-testid': 'popup-impersonation-stub' }),
  };
});

const flushPromises = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

describe('popup diagnostics section', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    (chrome.tabs.query as jest.Mock).mockResolvedValue([{ id: 41 }]);
    (chrome.runtime.sendMessage as jest.Mock).mockImplementation(message => {
      if (message?.type === 'GET_SIDE_PANEL_STATUS_FOR_TAB') {
        return Promise.resolve({ success: true, isOpen: false });
      }

      return Promise.resolve({ success: true });
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders Diagnostics & ALM with the six approved tools in the popup', async () => {
    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    expect(container.textContent).toContain('Diagnostics & ALM');
    expect(container.textContent).toContain('Plug-in Trace Logs');
    expect(container.textContent).toContain('Environment Config');
    expect(container.textContent).toContain('Live Monitor');
    expect(container.textContent).toContain('Solution Layers');
    expect(container.textContent).toContain('Flow Runs');
    expect(container.textContent).toContain('True Record Count');
  });

  it('does not keep a local React diagnostics dialog mounted in the popup shell', () => {
    const popupSource = fs.readFileSync(
      path.join(__dirname, '..', '..', 'src', 'popup', 'popup.tsx'),
      'utf8'
    );

    expect(popupSource).not.toContain('<DiagnosticsDialog');
    expect(popupSource).not.toContain('useDiagnosticsLauncher');
  });
});
