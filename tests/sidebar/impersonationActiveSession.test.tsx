/** @jest-environment jsdom */

import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import Impersonation from '../../src/sidebar/components/Impersonation';
import { ThemeProvider } from '../../src/sidebar/contexts/ThemeContext';
import { messageService } from '#services/MessageService';

jest.mock('#services/MessageService', () => ({
  messageService: {
    sendMessage: jest.fn(),
    searchUsers: jest.fn(),
  },
}));

jest.mock('../../src/sidebar/hooks/useFavoriteUsers', () => ({
  useFavoriteUsers: () => ({
    favoriteUsers: [],
    addToFavorites: jest.fn(),
    removeFromFavorites: jest.fn(),
    isFavorite: jest.fn().mockReturnValue(false),
  }),
}));

const flushPromises = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

describe('sidebar impersonation active session recovery', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    (chrome.tabs.query as jest.Mock).mockResolvedValue([
      {
        id: 77,
        active: true,
        url: 'https://contoso.crm.dynamics.com/main.aspx',
      },
    ]);

    (messageService.sendMessage as jest.Mock).mockImplementation((action: string) => {
      if (action === 'admin:check-user-privilege') {
        return Promise.resolve({ success: true, data: false });
      }

      if (action === 'admin:get-impersonation-status') {
        return Promise.resolve({
          success: true,
          data: {
            systemuserid: 'user-id',
            azureactivedirectoryobjectid: 'aad-user-id',
            fullname: 'Megan Bowen',
            internalemailaddress: 'megan@contoso.com',
            domainname: 'CONTOSO\\meganb',
          },
        });
      }

      return Promise.resolve({ success: true, data: null });
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('keeps the active session banner and stop action visible even when the privilege check fails', async () => {
    await act(async () => {
      root.render(
        React.createElement(ThemeProvider, null, React.createElement(Impersonation, null))
      );
    });

    await flushPromises();
    await flushPromises();

    expect(messageService.sendMessage).toHaveBeenCalledWith('admin:get-impersonation-status', {
      tabId: 77,
      tabUrl: 'https://contoso.crm.dynamics.com/main.aspx',
    });
    expect(container.textContent).toContain('Impersonation active');
    expect(container.textContent).toContain('Megan Bowen');
    expect(container.textContent).toContain('Stop session');
    expect(container.textContent).not.toContain('Insufficient privileges');
  });
});
