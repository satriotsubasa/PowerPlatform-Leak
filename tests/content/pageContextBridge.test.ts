import {
  requestInjectedPageContext,
  type PageContextBridgeWindow,
} from '#content/page-context-bridge';

interface MessageListener {
  (event: { source: unknown; data: unknown }): void;
}

class FakeBridgeWindow implements PageContextBridgeWindow {
  public postedMessages: Array<{ message: unknown; targetOrigin: string }> = [];
  private listeners = new Set<MessageListener>();

  postMessage(message: unknown, targetOrigin: string): void {
    this.postedMessages.push({ message, targetOrigin });
  }

  addEventListener(type: 'message', listener: MessageListener): void {
    if (type === 'message') {
      this.listeners.add(listener);
    }
  }

  removeEventListener(type: 'message', listener: MessageListener): void {
    if (type === 'message') {
      this.listeners.delete(listener);
    }
  }

  emit(event: { source: unknown; data: unknown }): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }
}

describe('requestInjectedPageContext', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('posts a page-context request and resolves the matching response', async () => {
    const fakeWindow = new FakeBridgeWindow();
    const promise = requestInjectedPageContext(
      fakeWindow,
      fakeWindow,
      'https://org.crm.dynamics.com',
      'req-1',
      250
    );

    expect(fakeWindow.postedMessages).toEqual([
      {
        message: { type: 'GET_PAGE_CONTEXT_REQUEST', requestId: 'req-1' },
        targetOrigin: 'https://org.crm.dynamics.com',
      },
    ]);

    fakeWindow.emit({
      source: fakeWindow,
      data: {
        type: 'GET_PAGE_CONTEXT_RESPONSE',
        requestId: 'req-1',
        pageContext: { pageType: 'entityrecord', entityName: 'account' },
      },
    });

    await expect(promise).resolves.toEqual({
      success: true,
      pageContext: { pageType: 'entityrecord', entityName: 'account' },
    });
  });

  it('ignores unrelated responses until the matching request id arrives', async () => {
    const fakeWindow = new FakeBridgeWindow();
    let resolved = false;
    const promise = requestInjectedPageContext(
      fakeWindow,
      fakeWindow,
      'https://org.crm.dynamics.com',
      'req-2',
      250
    ).then(result => {
      resolved = true;
      return result;
    });

    fakeWindow.emit({
      source: fakeWindow,
      data: {
        type: 'GET_PAGE_CONTEXT_RESPONSE',
        requestId: 'other-request',
        pageContext: { pageType: 'entitylist' },
      },
    });

    await Promise.resolve();
    expect(resolved).toBe(false);

    fakeWindow.emit({
      source: fakeWindow,
      data: {
        type: 'GET_PAGE_CONTEXT_RESPONSE',
        requestId: 'req-2',
        pageContext: { pageType: 'entitylist' },
      },
    });

    await expect(promise).resolves.toEqual({
      success: true,
      pageContext: { pageType: 'entitylist' },
    });
  });

  it('falls back to a null page context when the injected script does not respond', async () => {
    const fakeWindow = new FakeBridgeWindow();
    const promise = requestInjectedPageContext(
      fakeWindow,
      fakeWindow,
      'https://org.crm.dynamics.com',
      'req-3',
      250
    );

    await jest.advanceTimersByTimeAsync(250);

    await expect(promise).resolves.toEqual({
      success: true,
      pageContext: null,
    });
  });
});
