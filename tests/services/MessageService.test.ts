import { DynamicsAction } from '#types/global';
import { MessageService } from '#services/MessageService';

const OPEN_LIST_ACTION = 'navigation:open-list' as DynamicsAction;

describe('MessageService', () => {
  beforeEach(() => {
    (MessageService as unknown as { instance?: MessageService }).instance = undefined;
  });

  test('processes queued requests when the service becomes ready', async () => {
    const service = MessageService.getInstance();
    const handler = jest.fn().mockResolvedValue({ ok: true });
    const sendResponse = jest.fn();

    service.registerHandler(OPEN_LIST_ACTION, handler);

    (
      service as unknown as {
        pendingIncomingRequests: Array<{
          message: { type: 'LEVELUP_REQUEST'; action: DynamicsAction; requestId: string };
          sender: chrome.runtime.MessageSender;
          sendResponse: (response?: unknown) => void;
        }>;
      }
    ).pendingIncomingRequests = [
      {
        message: {
          type: 'LEVELUP_REQUEST',
          action: OPEN_LIST_ACTION,
          requestId: 'queued-1',
        },
        sender: { tab: { id: 123 } },
        sendResponse,
      },
    ];

    service.setReady();
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(handler).toHaveBeenCalledWith(undefined, { tab: { id: 123 } });
    expect(sendResponse).toHaveBeenCalledWith({
      success: true,
      data: { ok: true },
      requestId: 'queued-1',
    });
  });

  test('warns when it cannot send a queued failure response', () => {
    const service = MessageService.getInstance();
    const sendResponse = jest.fn(() => {
      throw new Error('send failure');
    });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest
      .spyOn(service as unknown as { handleIncomingMessage: () => void }, 'handleIncomingMessage')
      .mockImplementation(() => {
        throw new Error('handler explosion');
      });

    (
      service as unknown as {
        pendingIncomingRequests: Array<{
          message: { type: 'LEVELUP_REQUEST'; action: DynamicsAction; requestId: string };
          sender: chrome.runtime.MessageSender;
          sendResponse: (response?: unknown) => void;
        }>;
      }
    ).pendingIncomingRequests = [
      {
        message: {
          type: 'LEVELUP_REQUEST',
          action: OPEN_LIST_ACTION,
          requestId: 'queued-2',
        },
        sender: {},
        sendResponse,
      },
    ];

    expect(() => service.setReady()).not.toThrow();
    expect(warnSpy).toHaveBeenCalledWith(
      '📨 [MessageService] Failed to send queued error response:',
      expect.any(Error)
    );
  });
});
