/** @jest-environment jsdom */

import fs from 'fs';
import path from 'path';
import { DiagnosticsActions } from '../../src/content/modules/diagnostics-actions';
import { WebApiClient } from '../../src/content/modules/webapi-client';

jest.mock('dynamics-web-api', () => ({
  DynamicsWebApi: class DynamicsWebApi {},
}));

const repoRoot = path.resolve(__dirname, '..', '..');

describe('diagnostics data mapping', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('maps plug-in trace logs, environment config, flow runs, and exact count results into stable diagnostics payloads', async () => {
    const fakeClient = {
      getEnvironmentVariableDefinitions: jest.fn().mockResolvedValue([
        {
          environmentvariabledefinitionid: 'def-1',
          displayname: 'API Base Url',
          schemaname: 'contoso_ApiBaseUrl',
          type: 100000000,
          'type@OData.Community.Display.V1.FormattedValue': 'Text',
          defaultvalue: 'https://api.contoso.test',
        },
      ]),
      getEnvironmentVariableValues: jest
        .fn()
        .mockResolvedValue([
          { _environmentvariabledefinitionid_value: 'def-1', value: 'https://api.prod.test' },
        ]),
      getConnectionReferences: jest.fn().mockResolvedValue([
        {
          connectionreferenceid: 'conn-1',
          connectionreferencedisplayname: 'Outlook',
          connectionreferencelogicalname: 'contoso_Outlook',
          connectorid: '/providers/Microsoft.PowerApps/apis/shared_office365',
          connectionid: 'connection-1',
        },
      ]),
      getFlowRuns: jest.fn().mockResolvedValue([
        {
          flowrunid: 'run-1',
          name: 'Notify Customers',
          status: 'Failed',
          starttime: '2026-03-30T03:15:00Z',
          duration: '00:00:09',
          errormessage: 'Bad Gateway',
        },
      ]),
      getViewDefinition: jest.fn().mockResolvedValue({
        entitySetName: 'savedqueries',
        record: {
          fetchxml: "<fetch><entity name='account'><attribute name='name' /></entity></fetch>",
        },
      }),
      retrieveEntityDefinition: jest.fn().mockResolvedValue({
        PrimaryIdAttribute: 'accountid',
        EntitySetName: 'accounts',
      }),
      executeFetchXmlCount: jest
        .fn()
        .mockResolvedValueOnce({
          levelup_exactcount: '6210',
        }),
      getTotalRecordCountSnapshot: jest.fn().mockResolvedValue(7544),
      countFetchXmlRows: jest.fn(),
    };

    jest.spyOn(WebApiClient, 'getInstance').mockReturnValue(fakeClient as unknown as WebApiClient);

    const diagnosticsActions = new DiagnosticsActions();

    const tracePayload = await diagnosticsActions.execute('view-plugin-trace-logs', {
      pageContext: {
        entityName: 'account',
        clientUrl: 'https://contoso.crm.dynamics.com',
      },
    });
    const envPayload = await diagnosticsActions.execute('view-environment-config', {
      pageContext: {},
    });
    const flowPayload = await diagnosticsActions.execute('view-flow-runs', {
      pageContext: {},
    });
    const countPayload = await diagnosticsActions.execute('view-true-record-count', {
      pageContext: {
        entityName: 'account',
        viewId: 'saved-view-id',
        viewType: 'savedquery',
      },
    });

    expect(tracePayload.actions?.[0]).toEqual({
      type: 'open',
      label: 'Open Plug-in Trace Logs',
      url: 'https://contoso.crm.dynamics.com/main.aspx?forceUCI=1&pagetype=entitylist&etn=plugintracelog',
    });
    expect(envPayload.sections).toHaveLength(2);
    expect(envPayload.sections[0].rows?.[0].values.currentValue).toBe('https://api.prod.test');
    expect(flowPayload.sections[0].rows?.[0].values.error).toBe('Bad Gateway');
    const countDetails = countPayload.sections[0].details ?? [];
    expect(countDetails.find(item => item.label === 'Current View Count')?.value).toBe('6,210');
    expect(countDetails.find(item => item.label === 'All Table Records (Snapshot)')?.value).toBe(
      '7,544'
    );
    expect(fakeClient.executeFetchXmlCount).toHaveBeenCalledTimes(1);
    expect(fakeClient.executeFetchXmlCount).toHaveBeenNthCalledWith(
      1,
      'accounts',
      expect.stringContaining('levelup_exactcount')
    );
    expect(fakeClient.getTotalRecordCountSnapshot).toHaveBeenCalledWith('account');
    expect(fakeClient.countFetchXmlRows).not.toHaveBeenCalled();
  });

  it('falls back to pageable current-view counting and a slower exact whole-table count when the snapshot path fails', async () => {
    const fakeClient = {
      getViewDefinition: jest.fn().mockResolvedValue({
        entitySetName: 'savedqueries',
        record: {
          fetchxml:
            "<fetch><entity name='account'><attribute name='name' /><filter><condition attribute='statecode' operator='eq' value='0' /></filter></entity></fetch>",
        },
      }),
      retrieveEntityDefinition: jest.fn().mockResolvedValue({
        PrimaryIdAttribute: 'accountid',
        EntitySetName: 'accounts',
      }),
      executeFetchXmlCount: jest.fn().mockRejectedValue(new Error('HTTP 400:')),
      getTotalRecordCountSnapshot: jest.fn().mockRejectedValue(new Error('HTTP 503:')),
      countFetchXmlRows: jest.fn().mockResolvedValueOnce(6210).mockResolvedValueOnce(7544),
    };

    jest.spyOn(WebApiClient, 'getInstance').mockReturnValue(fakeClient as unknown as WebApiClient);

    const diagnosticsActions = new DiagnosticsActions();

    const countPayload = await diagnosticsActions.execute('view-true-record-count', {
      pageContext: {
        entityName: 'account',
        viewId: 'saved-view-id',
        viewType: 'savedquery',
      },
    });

    const details = countPayload.sections[0].details ?? [];

    expect(details.find(item => item.label === 'Current View Count')?.value).toBe('6,210');
    expect(details.find(item => item.label === 'All Table Records (Exact Fallback)')?.value).toBe(
      '7,544'
    );
    expect(countPayload.warning).toContain('snapshot');
    expect(fakeClient.countFetchXmlRows).toHaveBeenCalledTimes(2);
    expect(fakeClient.countFetchXmlRows).toHaveBeenNthCalledWith(
      1,
      'account',
      expect.stringContaining('statecode'),
      'accounts'
    );
    expect(fakeClient.countFetchXmlRows).toHaveBeenNthCalledWith(
      2,
      'account',
      expect.not.stringContaining('statecode'),
      'accounts'
    );
  });

  it('wires the diagnostics action namespace into the background action registry', () => {
    const registrySource = fs.readFileSync(
      path.join(repoRoot, 'src/services/ActionHandlerRegistry.ts'),
      'utf8'
    );

    expect(registrySource).toContain('registerDiagnosticsHandlers');
    expect(registrySource).toContain('diagnosticsActions.map');
  });
});
