import { ActionHandlerRegistry } from '../../src/services/ActionHandlerRegistry';

describe('ActionHandlerRegistry diagnostics responses', () => {
  beforeEach(() => {
    (chrome.tabs.query as jest.Mock).mockResolvedValue([{ id: 44 }]);
  });

  it('unwraps successful content-script envelopes and throws nested content errors', async () => {
    (chrome.tabs.sendMessage as jest.Mock)
      .mockResolvedValueOnce({
        success: true,
        data: {
          action: 'diagnostics:view-plugin-trace-logs',
          title: 'Plug-in Trace Logs',
          sections: [],
        },
      })
      .mockResolvedValueOnce({
        success: false,
        error: 'HTTP 400:',
      });

    await expect(
      (ActionHandlerRegistry as any).executeContentScript('diagnostics:view-plugin-trace-logs')
    ).resolves.toEqual({
      action: 'diagnostics:view-plugin-trace-logs',
      title: 'Plug-in Trace Logs',
      sections: [],
    });

    await expect(
      (ActionHandlerRegistry as any).executeContentScript('diagnostics:view-plugin-trace-logs')
    ).rejects.toThrow('HTTP 400:');
  });
});
