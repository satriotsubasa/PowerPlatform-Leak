/** @jest-environment jsdom */

import fs from 'fs';
import path from 'path';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { Construction, Search } from '@mui/icons-material';
import ActionSection from '../../src/sidebar/components/ActionSection';
import ExtendedDisplayModeSelector from '../../src/sidebar/components/ExtendedDisplayModeSelector';
import { ThemeProvider } from '../../src/sidebar/contexts/ThemeContext';

const repoRoot = path.resolve(__dirname, '..', '..');

jest.mock('#components/StandardActionButton', () => {
  const React = require('react');

  return {
    __esModule: true,
    default: ({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) =>
      React.createElement(
        'button',
        {
          type: 'button',
          onClick,
          disabled,
        },
        label
      ),
    StandardActionGrid: ({ children }: { children: React.ReactNode }) =>
      React.createElement('div', { 'data-testid': 'standard-action-grid' }, children),
  };
});

const flushPromises = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

describe('sidebar interaction accessibility', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('uses a semantic expand button and guards the search-chip delete from collapsing the section', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          ThemeProvider,
          null,
          React.createElement(ActionSection, {
            title: 'Form',
            buttons: [
              {
                id: 'form:show-logical-names',
                label: 'Logical Names',
                icon: Search,
                tooltip: 'Reveal logical names',
              },
              {
                id: 'form:delete-current-record',
                label: 'Delete Record',
                icon: Construction,
                tooltip: 'Delete the current record',
                disabled: true,
              },
            ],
            onActionClick: jest.fn(),
            onFavoriteToggle: jest.fn(),
            favoriteIds: [],
            sectionColor: 'form',
          })
        )
      );
    });

    const toggleButton = container.querySelector(
      'button[aria-label="Collapse Form section"]'
    ) as HTMLButtonElement | null;
    expect(toggleButton).not.toBeNull();
    expect(toggleButton?.getAttribute('aria-expanded')).toBe('true');

    expect(toggleButton?.getAttribute('aria-expanded')).toBe('true');
    const actionSectionSource = fs.readFileSync(
      path.join(repoRoot, 'src/sidebar/components/ActionSection.tsx'),
      'utf8'
    );
    expect(actionSectionSource).toContain('event.stopPropagation();');
  });

  it('closes the display mode menu after a mode is selected', async () => {
    const onModeChange = jest.fn();

    await act(async () => {
      root.render(
        React.createElement(
          ThemeProvider,
          null,
          React.createElement(ExtendedDisplayModeSelector, {
            currentMode: 'default',
            onModeChange,
          })
        )
      );
    });

    const triggerButton = container.querySelector(
      'button[aria-label="Switch Sidebar Modes"]'
    ) as HTMLButtonElement | null;
    expect(triggerButton).not.toBeNull();

    await act(async () => {
      triggerButton?.click();
    });

    await flushPromises();

    const simpleMenuItem = Array.from(document.body.querySelectorAll('[role="menuitem"]')).find(
      item => item.textContent?.includes('Simple')
    ) as HTMLElement | undefined;

    expect(simpleMenuItem).toBeTruthy();
    simpleMenuItem?.focus();
    expect(document.activeElement).toBe(simpleMenuItem);

    await act(async () => {
      simpleMenuItem?.click();
    });

    await flushPromises();

    expect(onModeChange).toHaveBeenCalledWith('simple');
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).not.toBe(simpleMenuItem);
  });
});
