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

const repoRoot = path.resolve(__dirname, '..', '..');

const readRepoFile = (relativePath: string): string =>
  fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

const flushPromises = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

const findButtonByLabel = (container: HTMLElement, label: string): HTMLButtonElement | null => {
  const buttons = Array.from(container.querySelectorAll('button'));
  return buttons.find(button =>
    button.textContent?.replace(/\s+/g, ' ').trim().includes(label) ||
    button.getAttribute('aria-label')?.includes(label)
  ) ?? null;
};

describe('popup shell layout', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    (chrome.tabs.query as jest.Mock).mockResolvedValue([{ id: 41 }]);
    (chrome.sidePanel.getOptions as jest.Mock).mockResolvedValue({ enabled: false, path: 'sidebar.html' });
    (chrome.sidePanel.open as jest.Mock).mockResolvedValue(undefined);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('keeps the popup shell under the browser height cap and hides page-level scrolling', () => {
    const popupHtml = readRepoFile('src/popup.html');

    expect(popupHtml).toContain('height: 600px;');
    expect(popupHtml).toContain('min-height: 600px;');
    expect(popupHtml).toContain('max-height: 600px;');
    expect(popupHtml).toContain('overflow: hidden;');
    expect(popupHtml).not.toContain('overflow-y: auto;');
  });

  it('uses dedicated popup presentation components and keeps a single scrolling content pane', () => {
    const popupTsx = readRepoFile('src/popup/popup.tsx');
    const popupHeaderCardTsx = readRepoFile('src/popup/components/PopupHeaderCard.tsx');

    expect(popupTsx).toContain('PopupHeaderCard');
    expect(popupTsx).toContain('PopupActionSection');
    expect(popupTsx).toContain("overflowY: 'auto'");
    expect(popupTsx).not.toContain('PopupSidebarModes');
    expect(popupHeaderCardTsx).toContain('onSidebarToggle');
    expect(popupHeaderCardTsx).toContain(
      'Material 3 baseline launcher for Dynamics 365 and Power Apps by SatrioTsubasa'
    );
    expect(popupHeaderCardTsx).not.toContain('Full popup inventory preserved in a single-scroll shell.');
    expect(popupHeaderCardTsx).toContain("label={statusLabel}");
    expect(popupHeaderCardTsx).toContain("mb: 1");
  });

  it('keeps Form Actions, Navigation, and Diagnostics & ALM visible while moving sidebar access into the header toggle', async () => {
    await act(async () => {
      root.render(React.createElement(ThemeProvider, null, React.createElement(PopupApp, null)));
    });

    await flushPromises();
    await flushPromises();

    expect(container.textContent).toContain('Form Actions');
    expect(container.textContent).toContain('Navigation');
    expect(container.textContent).toContain('Diagnostics & ALM');
    expect(findButtonByLabel(container, 'Logical Names')).not.toBeNull();
    expect(findButtonByLabel(container, 'Show All Fields')).not.toBeNull();
    expect(findButtonByLabel(container, 'God Mode')).not.toBeNull();
    expect(findButtonByLabel(container, 'Delete Record')).not.toBeNull();
    expect(findButtonByLabel(container, 'Plug-in Trace Logs')).not.toBeNull();
    expect(findButtonByLabel(container, 'Open sidebar')).not.toBeNull();
    expect(container.textContent).not.toContain('Sidebar Modes');
  });

  it('reuses the sidebar action button layout for popup action cards', () => {
    const popupSectionTsx = readRepoFile('src/popup/components/PopupActionSection.tsx');

    expect(popupSectionTsx).toContain('StandardActionButton');
    expect(popupSectionTsx).toContain('StandardActionGrid');
    expect(popupSectionTsx).toContain("compactColumns='repeat(3, minmax(0, 1fr))'");
    expect(popupSectionTsx).toContain("layout='grid'");
    expect(popupSectionTsx).not.toContain('const renderActionButton =');
  });

  it('uses a three-column popup action grid with the same centered card treatment as the sidebar', () => {
    const popupSectionTsx = readRepoFile('src/popup/components/PopupActionSection.tsx');
    const standardActionButtonTsx = readRepoFile('src/sidebar/components/StandardActionButton.tsx');

    expect(popupSectionTsx).toContain("compactColumns='repeat(3, minmax(0, 1fr))'");
    expect(standardActionButtonTsx).toContain("alignItems: isListLayout ? 'center' : 'stretch'");
    expect(standardActionButtonTsx).toContain("justifyContent: isListLayout ? 'flex-start' : 'center'");
    expect(standardActionButtonTsx).toContain("flexDirection: isListLayout ? 'row' : 'column'");
    expect(standardActionButtonTsx).toContain("alignItems: isListLayout ? 'flex-start' : 'center'");
    expect(standardActionButtonTsx).toContain("justifyContent: 'center'");
  });
});
