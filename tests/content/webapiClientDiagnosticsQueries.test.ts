/** @jest-environment jsdom */

import { WebApiClient } from '../../src/content/modules/webapi-client';

jest.mock('dynamics-web-api', () => ({
  DynamicsWebApi: class DynamicsWebApi {},
}));

describe('WebApiClient diagnostics queries', () => {
  beforeEach(() => {
    (WebApiClient as any).instance = undefined;
    (globalThis as any).Xrm = {
      Utility: {
        getGlobalContext: () => ({
          getClientUrl: () => 'https://contoso.crm.dynamics.com',
        }),
      },
      WebApi: {
        online: {
          retrieveMultipleRecords: jest.fn(),
        },
      },
    };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ value: [] }),
    }) as jest.Mock;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses only the fields surfaced by the diagnostics UI for trace, config, and flow queries', async () => {
    const client = WebApiClient.getInstance();

    await client.getPluginTraceLogs({ entityName: 'account' });
    await client.getEnvironmentVariableDefinitions();
    await client.getConnectionReferences();
    await client.getFlowRuns();

    const requestedUrls = (global.fetch as jest.Mock).mock.calls.map(([url]) => String(url));

    expect(requestedUrls[0]).toContain(
      'plugintracelogs?$select=plugintracelogid,createdon,typename,messagename,primaryentity,depth,correlationid'
    );
    expect(requestedUrls[0]).not.toContain('pluginstepid');
    expect(requestedUrls[0]).not.toContain('secureconfiguration');

    expect(requestedUrls[1]).toContain(
      'environmentvariabledefinitions?$select=environmentvariabledefinitionid,displayname,schemaname,type,defaultvalue'
    );
    expect(requestedUrls[1]).not.toContain('connectionreferenceid');
    expect(requestedUrls[1]).not.toContain('apiid');

    expect(requestedUrls[2]).toContain(
      'connectionreferences?$select=connectionreferenceid,connectionreferencedisplayname,connectionreferencelogicalname,connectorid,connectionid'
    );
    expect(requestedUrls[2]).not.toContain('customconnectorid');
    expect(requestedUrls[2]).not.toContain('description');

    expect(requestedUrls[3]).toContain(
      'flowruns?$select=flowrunid,name,status,starttime,duration,errorcode,errormessage'
    );
    expect(requestedUrls[3]).not.toContain('workflowid');
    expect(requestedUrls[3]).not.toContain('resourceid');
  });

  it('counts FetchXML rows by following Dataverse next links', async () => {
    delete (globalThis as any).Xrm.WebApi;

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          value: [{ accountid: '1' }, { accountid: '2' }],
          '@odata.nextLink':
            'https://contoso.crm.dynamics.com/api/data/v9.0/accounts?$skiptoken=abc',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          value: [{ accountid: '3' }],
        }),
      });

    const client = WebApiClient.getInstance();
    const count = await client.countFetchXmlRows(
      'accounts',
      "<fetch><entity name='account'><attribute name='accountid' /></entity></fetch>"
    );

    expect(count).toBe(3);
    expect((global.fetch as jest.Mock).mock.calls[0]?.[0]).toContain('accounts?fetchXml=');
    expect((global.fetch as jest.Mock).mock.calls[1]?.[0]).toBe(
      'https://contoso.crm.dynamics.com/api/data/v9.0/accounts?$skiptoken=abc'
    );
  });

  it('counts FetchXML rows beyond 5000 by following Dataverse fetch paging cookies', async () => {
    const retrieveMultipleRecords = (globalThis as any).Xrm.WebApi.online
      .retrieveMultipleRecords as jest.Mock;
    retrieveMultipleRecords
      .mockResolvedValueOnce({
        entities: new Array(5000).fill(null).map((_, index) => ({ accountid: `first-${index}` })),
        fetchXmlPagingCookie:
          '<cookie pagenumber="2" pagingcookie="%253ccookie%2520page%253d%25221%2522%253e%253caccountid%2520last%253d%2522%257bFIRST%257d%2522%2520first%253d%2522%257bFIRSTSTART%257d%2522%2520%252f%253e%253c%252fcookie%253e" istracking="False" />',
      })
      .mockResolvedValueOnce({
        entities: new Array(5000).fill(null).map((_, index) => ({ accountid: `second-${index}` })),
        fetchXmlPagingCookie:
          '<cookie pagenumber="3" pagingcookie="%253ccookie%2520page%253d%25222%2522%253e%253caccountid%2520last%253d%2522%257bSECOND%257d%2522%2520first%253d%2522%257bSECONDSTART%257d%2522%2520%252f%253e%253c%252fcookie%253e" istracking="False" />',
      })
      .mockResolvedValueOnce({
        entities: new Array(1203).fill(null).map((_, index) => ({ accountid: `third-${index}` })),
      });

    const client = WebApiClient.getInstance();
    const count = await client.countFetchXmlRows(
      'account',
      "<fetch><entity name='account'><attribute name='accountid' /></entity></fetch>",
      'accounts'
    );

    expect(count).toBe(11203);
    expect(retrieveMultipleRecords).toHaveBeenCalledTimes(3);
    const firstCall = retrieveMultipleRecords.mock.calls[0];
    const secondCall = retrieveMultipleRecords.mock.calls[1];
    const thirdCall = retrieveMultipleRecords.mock.calls[2];

    expect(firstCall?.[0]).toBe('account');
    expect(String(firstCall?.[1])).toContain('page="1"');
    expect(String(firstCall?.[1])).toContain('count="5000"');
    expect(firstCall?.[2]).toBe(5000);

    expect(secondCall?.[0]).toBe('account');
    expect(String(secondCall?.[1])).toContain('paging-cookie="&lt;cookie page=&quot;1&quot;&gt;');
    expect(secondCall?.[2]).toBe(5000);

    expect(thirdCall?.[0]).toBe('account');
    expect(String(thirdCall?.[1])).toContain('paging-cookie="&lt;cookie page=&quot;2&quot;&gt;');
    expect(thirdCall?.[2]).toBe(5000);
  });

  it('retrieves a fast whole-table snapshot count using RetrieveTotalRecordCount', async () => {
    const client = WebApiClient.getInstance();

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        EntityRecordCountCollection: {
          Keys: ['account'],
          Values: [60321],
        },
      }),
    });

    const total = await client.getTotalRecordCountSnapshot('account');

    expect(total).toBe(60321);
    expect((global.fetch as jest.Mock).mock.calls[0]?.[0]).toContain(
      'RetrieveTotalRecordCount(EntityNames=@p1)?@p1=%5B%22account%22%5D'
    );
  });
});
