export interface PageContextBridgeEvent {
  source: unknown;
  data: unknown;
}

export interface PageContextBridgeWindow {
  postMessage(message: unknown, targetOrigin: string): void;
  addEventListener(type: 'message', listener: (event: PageContextBridgeEvent) => void): void;
  removeEventListener(type: 'message', listener: (event: PageContextBridgeEvent) => void): void;
}

interface PageContextBridgeResponse {
  success: true;
  pageContext: unknown | null;
}

export const requestInjectedPageContext = (
  targetWindow: PageContextBridgeWindow,
  messageSource: unknown,
  targetOrigin: string,
  requestId: string = Date.now().toString(),
  timeoutMs: number = 1000
): Promise<PageContextBridgeResponse> =>
  new Promise(resolve => {
    let settled = false;

    const finish = (pageContext: unknown | null) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeoutHandle);
      targetWindow.removeEventListener('message', handleResponse);
      resolve({ success: true, pageContext });
    };

    const handleResponse = (event: PageContextBridgeEvent) => {
      if (event.source !== messageSource || !event.data || typeof event.data !== 'object') {
        return;
      }

      const response = event.data as Record<string, unknown>;

      if (response.type === 'GET_PAGE_CONTEXT_RESPONSE' && response.requestId === requestId) {
        finish('pageContext' in response ? (response.pageContext ?? null) : null);
      }
    };

    const timeoutHandle = setTimeout(() => {
      finish(null);
    }, timeoutMs);

    targetWindow.addEventListener('message', handleResponse);
    targetWindow.postMessage(
      {
        type: 'GET_PAGE_CONTEXT_REQUEST',
        requestId,
      },
      targetOrigin
    );
  });
