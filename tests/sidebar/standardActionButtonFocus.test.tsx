/** @jest-environment jsdom */

import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import StandardActionButton from '../../src/sidebar/components/StandardActionButton';
import { ThemeProvider } from '../../src/sidebar/contexts/ThemeContext';

const StubIcon = () => React.createElement('span', null, 'icon');

describe('StandardActionButton overlay focus safety', () => {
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

  it('blurs the clicked action trigger before invoking the handler', async () => {
    const handleClick = jest.fn();

    await act(async () => {
      root.render(
        React.createElement(
          ThemeProvider,
          null,
          React.createElement(StandardActionButton, {
            id: 'diagnostics:view-plugin-trace-logs',
            label: 'Plug-in Trace Logs',
            icon: StubIcon,
            onClick: handleClick,
          })
        )
      );
    });

    const button = container.querySelector('button') as HTMLButtonElement | null;
    expect(button).not.toBeNull();

    const blurSpy = jest.fn();
    if (button) {
      button.blur = blurSpy;
    }

    await act(async () => {
      button?.click();
    });

    expect(blurSpy).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
