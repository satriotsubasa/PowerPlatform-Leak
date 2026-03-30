import { MessageService } from '../../src/services/MessageService';

describe('MessageService unsolicited response toasts', () => {
  afterEach(() => {
    MessageService.getInstance().clearPendingRequests();
    jest.restoreAllMocks();
  });

  it('does not toast request-scoped errors that already belong to a handled request', () => {
    const service = MessageService.getInstance() as any;
    const toastSpy = jest.spyOn(service, 'showToastNotification');

    service.handleResponseMessage({
      type: 'LEVELUP_RESPONSE',
      requestId: 'req-42',
      success: false,
      error: 'HTTP 400:',
    });

    expect(toastSpy).not.toHaveBeenCalled();

    service.handleResponseMessage({
      type: 'LEVELUP_RESPONSE',
      success: false,
      error: 'Unsolicited failure',
    });

    expect(toastSpy).toHaveBeenCalledWith('Unsolicited failure', 'error');
  });
});
