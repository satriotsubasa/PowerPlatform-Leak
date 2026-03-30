import {
  buildLiveMonitorUrl,
  buildPluginTraceLogUrl,
  buildSolutionLayersUrl,
} from '../../src/content/modules/diagnostics-links';

describe('diagnostics links', () => {
  it('builds a Live Monitor launch url from the current app context', () => {
    const url = buildLiveMonitorUrl({
      clientUrl: 'https://contoso.crm.dynamics.com',
      appUrl: 'https://contoso.crm.dynamics.com/main.aspx?appid=abc123',
    });

    expect(url).toBe(
      'https://contoso.crm.dynamics.com/main.aspx?appid=abc123&monitor=true'
    );
  });

  it('builds a solution layers url for a resolved current view with entity fallback support', () => {
    const exactUrl = buildSolutionLayersUrl({
      environmentId: 'env-123',
      viewId: 'view-456',
      viewType: 'savedquery',
    });
    const fallbackUrl = buildSolutionLayersUrl({
      environmentId: 'env-123',
      entityName: 'account',
    });

    expect(exactUrl).toContain('componentType=savedquery');
    expect(exactUrl).toContain('componentId=view-456');
    expect(fallbackUrl).toContain('entity=account');
  });

  it('builds a plug-in trace log list url in the current Dataverse environment', () => {
    const url = buildPluginTraceLogUrl({
      clientUrl: 'https://contoso.crm.dynamics.com',
    });

    expect(url).toBe(
      'https://contoso.crm.dynamics.com/main.aspx?forceUCI=1&pagetype=entitylist&etn=plugintracelog'
    );
  });
});
