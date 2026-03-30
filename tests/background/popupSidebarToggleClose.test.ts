import { ActionHandlerRegistry } from '#services/ActionHandlerRegistry';
import { messageService } from '#services/MessageService';
import { impersonationService } from '#services/ImpersonationService';

jest.mock('#services/ActionHandlerRegistry', () => ({
  ActionHandlerRegistry: {
    registerAllHandlers: jest.fn(),
  },
}));

jest.mock('#services/MessageService', () => ({
  messageService: {
    registerHandler: jest.fn(),
    setReady: jest.fn(),
    getStats: jest.fn(() => ({ registeredHandlers: 0 })),
  },
}));

jest.mock('#services/ImpersonationService', () => ({
  impersonationService: {
    initializeOnStartup: jest.fn().mockResolvedValue(undefined),
    handleTabClosed: jest.fn().mockResolvedValue(undefined),
    startImpersonation: jest.fn().mockResolvedValue(undefined),
    stopImpersonation: jest.fn().mockResolvedValue(undefined),
    getImpersonationStatus: jest.fn().mockResolvedValue(null),
    forceCleanup: jest.fn().mockResolvedValue(undefined),
  },
}));

type RuntimeMessageListener = (
  message: unknown,
  sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
) => boolean | void;

const flushPromises = async () => {
  await new Promise(resolve => setTimeout(resolve, 0));
};

describe('popup sidebar toggle close regression', () => {
  const runtimeListeners: RuntimeMessageListener[] = [];

  beforeEach(() => {
    runtimeListeners.length = 0;
    jest.resetModules();

    (chrome.runtime.onMessage.addListener as jest.Mock).mockImplementation(
      (listener: RuntimeMessageListener) => {
        runtimeListeners.push(listener);
      }
    );

    (chrome.tabs.get as jest.Mock).mockResolvedValue({
      id: 77,
      url: 'https://contoso.crm.dynamics.com/main.aspx',
    });
  });

  it('closes and disables the side panel when the popup sends a close request for the active tab', async () => {
    await import('../../src/background/background');

    const backgroundListener = runtimeListeners[0];
    const sendResponse = jest.fn();

    expect(backgroundListener).toBeDefined();

    const handled = backgroundListener(
      {
        type: 'CLOSE_SIDE_PANEL_FOR_TAB',
        tabId: 77,
      },
      {},
      sendResponse
    );

    expect(handled).toBe(true);

    await flushPromises();

    expect(chrome.sidePanel.close).toHaveBeenCalledWith({ tabId: 77 });
    expect(chrome.sidePanel.setOptions).toHaveBeenCalledWith({
      tabId: 77,
      path: 'sidebar.html',
      enabled: false,
    });
    expect(sendResponse).toHaveBeenCalledWith({ success: true, isOpen: false });
  });
});
