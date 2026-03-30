/** @jest-environment jsdom */

import { buildActivePageContext } from '../../src/content/modules/diagnostics-context';

describe('diagnostics context', () => {
  beforeEach(() => {
    window.history.replaceState(
      {},
      '',
      '/main.aspx?pagetype=entitylist&etn=account&viewid=%7Bview-123%7D'
    );

    (globalThis as typeof globalThis & { Xrm: any }).Xrm = {
      Utility: {
        getPageContext: () => ({
          input: {
            pageType: 'entitylist',
            entityName: 'account',
            viewId: '{view-123}',
            viewType: 'savedquery',
          },
        }),
        getGlobalContext: () => ({
          getClientUrl: () => 'https://contoso.crm.dynamics.com',
          organizationSettings: {
            bapEnvironmentId: 'env-789',
            organizationId: '{org-321}',
            uniqueName: 'contoso',
          },
          getCurrentAppProperties: async () => ({
            appId: '{app-111}',
            displayName: 'Sales Hub',
          }),
          getCurrentAppUrl: () => 'https://contoso.crm.dynamics.com/main.aspx?appid=app-111',
        }),
      },
    };
  });

  it('builds a neutral active page context with environment, app, and diagnostics hints', async () => {
    const pageContext = await buildActivePageContext();

    expect(pageContext.pageType).toBe('entitylist');
    expect(pageContext.entityName).toBe('account');
    expect(pageContext.viewId).toBe('view-123');
    expect(pageContext.environmentId).toBe('env-789');
    expect(pageContext.appId).toBe('app-111');
    expect(pageContext.diagnostics?.trueViewRecordCount).toBe('ready');
    expect(pageContext.diagnostics?.liveMonitor).toBe('ready');
    expect(pageContext.componentHint?.kind).toBe('savedquery');
  });
});
