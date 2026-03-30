import { DiagnosticsResultPayload } from '#types/diagnostics';
import { ActivePageContext, DiagnosticsActionName } from '#types/global';
import {
  buildLiveMonitorUrl,
  buildPluginTraceLogUrl,
  buildSolutionLayersUrl,
} from './diagnostics-links';
import { WebApiClient } from './webapi-client';
import { buildActivePageContext } from './diagnostics-context';
import {
  buildAllRecordsCountFetchXml,
  getAggregateCountFromFetchXmlResult,
  isDistinctFetchXml,
  toAggregateCountFetchXml,
  toPageableCountFetchXml,
} from './diagnostics-fetchxml';

interface DiagnosticsActionData {
  pageContext?: ActivePageContext;
}

const toDisplay = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  return String(value);
};

const toLocalDateTime = (value: unknown): string => {
  if (typeof value !== 'string' || !value) {
    return '—';
  }

  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? value : date.toLocaleString();
};

export class DiagnosticsActions {
  private readonly webApiClient = WebApiClient.getInstance();

  private async resolvePageContext(data?: unknown): Promise<ActivePageContext> {
    const pageContext = (data as DiagnosticsActionData | undefined)?.pageContext;
    return pageContext && Object.keys(pageContext).length > 0
      ? pageContext
      : await buildActivePageContext();
  }

  async execute(
    actionName: DiagnosticsActionName,
    data?: unknown
  ): Promise<DiagnosticsResultPayload> {
    switch (actionName) {
      case 'view-plugin-trace-logs':
        return await this.viewPluginTraceLogs(data);
      case 'view-environment-config':
        return await this.viewEnvironmentConfig();
      case 'launch-live-monitor':
        return await this.launchLiveMonitor(data);
      case 'view-solution-layers':
        return await this.viewSolutionLayers(data);
      case 'view-flow-runs':
        return await this.viewFlowRuns();
      case 'view-true-record-count':
        return await this.viewTrueRecordCount(data);
      default:
        throw new Error(`Unsupported diagnostics action: ${actionName}`);
    }
  }

  private async viewPluginTraceLogs(data?: unknown): Promise<DiagnosticsResultPayload> {
    const pageContext = await this.resolvePageContext(data);
    const traceLogUrl = buildPluginTraceLogUrl(pageContext);
    if (!traceLogUrl) {
      throw new Error(
        'Plug-in Trace Logs are only available when the current Dataverse environment URL can be resolved.'
      );
    }

    return {
      action: 'diagnostics:view-plugin-trace-logs',
      title: 'Plug-in Trace Logs',
      subtitle: 'Open the native Dataverse Plug-in Trace Log grid for the current environment.',
      scopeLabel: 'Environment',
      summary:
        'The native grid is the best surface for large volumes, deeper columns, filtering, and paging.',
      actions: [
        {
          type: 'open',
          label: 'Open Plug-in Trace Logs',
          url: traceLogUrl,
        },
        {
          type: 'copy',
          label: 'Copy Plug-in Trace Log URL',
          value: traceLogUrl,
        },
      ],
      sections: [
        {
          id: 'plugin-trace-context',
          label: 'Launch Context',
          kind: 'details',
          details: [
            { label: 'Client URL', value: toDisplay(pageContext.clientUrl) },
            { label: 'Current Entity', value: toDisplay(pageContext.entityName) },
            { label: 'App ID', value: toDisplay(pageContext.appId) },
          ],
        },
      ],
    };
  }

  private async viewEnvironmentConfig(): Promise<DiagnosticsResultPayload> {
    const [definitions, values, connectionReferences] = await Promise.all([
      this.webApiClient.getEnvironmentVariableDefinitions(),
      this.webApiClient.getEnvironmentVariableValues(),
      this.webApiClient.getConnectionReferences(),
    ]);

    const valueLookup = values.reduce<Map<string, any>>((lookup, value) => {
      const definitionId = value._environmentvariabledefinitionid_value;
      if (definitionId && !lookup.has(definitionId)) {
        lookup.set(definitionId, value);
      }

      return lookup;
    }, new Map<string, any>());

    return {
      action: 'diagnostics:view-environment-config',
      title: 'Environment Config',
      subtitle: 'Environment variables and connection references in one ALM-focused view.',
      scopeLabel: 'Solution / ALM',
      summary:
        'Secret-backed values are intentionally masked; missing state highlights likely ALM gaps.',
      sections: [
        {
          id: 'environment-variables',
          label: 'Environment Variables',
          kind: 'table',
          columns: [
            { key: 'displayName', label: 'Display Name' },
            { key: 'schemaName', label: 'Schema Name' },
            { key: 'type', label: 'Type' },
            { key: 'currentValue', label: 'Current Value' },
            { key: 'defaultValue', label: 'Default Value' },
            { key: 'state', label: 'State' },
          ],
          rows: definitions.map(definition => {
            const value = valueLookup.get(definition.environmentvariabledefinitionid);
            const typeLabel =
              definition['type@OData.Community.Display.V1.FormattedValue'] ?? definition.type;
            const isSecret = String(typeLabel).toLowerCase() === 'secret';
            const currentValue = isSecret ? '[masked]' : (value?.value ?? '—');
            const hasValue = Boolean(value?.value);
            const hasDefault = Boolean(definition.defaultvalue);
            return {
              id: definition.environmentvariabledefinitionid,
              values: {
                displayName: toDisplay(definition.displayname),
                schemaName: toDisplay(definition.schemaname),
                type: toDisplay(typeLabel),
                currentValue: toDisplay(currentValue),
                defaultValue: toDisplay(definition.defaultvalue),
                state: hasValue || hasDefault ? 'Configured' : 'Missing',
              },
            };
          }),
        },
        {
          id: 'connection-references',
          label: 'Connection References',
          kind: 'table',
          columns: [
            { key: 'displayName', label: 'Display Name' },
            { key: 'logicalName', label: 'Logical Name' },
            { key: 'connectorId', label: 'Connector ID' },
            { key: 'connectionId', label: 'Connection ID' },
            { key: 'state', label: 'State' },
          ],
          rows: connectionReferences.map(reference => ({
            id: reference.connectionreferenceid,
            values: {
              displayName: toDisplay(reference.connectionreferencedisplayname),
              logicalName: toDisplay(reference.connectionreferencelogicalname),
              connectorId: toDisplay(reference.connectorid),
              connectionId: toDisplay(reference.connectionid),
              state: reference.connectionid ? 'Connected' : 'Missing',
            },
          })),
        },
      ],
    };
  }

  private async launchLiveMonitor(data?: unknown): Promise<DiagnosticsResultPayload> {
    const pageContext = await this.resolvePageContext(data);
    const liveMonitorUrl = buildLiveMonitorUrl(pageContext);

    if (!liveMonitorUrl) {
      throw new Error(
        'Live Monitor is only available when the current app/session context can be resolved.'
      );
    }

    return {
      action: 'diagnostics:launch-live-monitor',
      title: 'Live Monitor',
      subtitle: 'Microsoft Live Monitor launch context for the current app session.',
      scopeLabel: 'Current app',
      summary:
        'This tool opens the Microsoft-native monitoring experience rather than reproducing it inside the extension.',
      actions: [
        {
          type: 'open',
          label: 'Open Live Monitor',
          url: liveMonitorUrl,
        },
        {
          type: 'copy',
          label: 'Copy Monitor URL',
          value: liveMonitorUrl,
        },
      ],
      sections: [
        {
          id: 'live-monitor-details',
          label: 'Launch Context',
          kind: 'details',
          details: [
            { label: 'App Name', value: toDisplay(pageContext.appName) },
            { label: 'App ID', value: toDisplay(pageContext.appId) },
            { label: 'Environment ID', value: toDisplay(pageContext.environmentId) },
            { label: 'Client URL', value: toDisplay(pageContext.clientUrl) },
          ],
        },
      ],
    };
  }

  private async viewSolutionLayers(data?: unknown): Promise<DiagnosticsResultPayload> {
    const pageContext = await this.resolvePageContext(data);
    const solutionLayersUrl = buildSolutionLayersUrl(pageContext);

    return {
      action: 'diagnostics:view-solution-layers',
      title: 'Solution Layers',
      subtitle: 'Resolved component context and the safest available solution-layer route.',
      scopeLabel:
        pageContext.diagnostics?.solutionLayers === 'exact-component'
          ? 'Current component'
          : 'Entity fallback',
      summary:
        pageContext.componentHint?.resolution === 'entity-fallback'
          ? 'Exact component resolution was not available, so this tool fell back to the current table/entity.'
          : 'Current form or view component resolved successfully.',
      actions: solutionLayersUrl
        ? [
            {
              type: 'open',
              label: 'Open Solution Layers',
              url: solutionLayersUrl,
            },
          ]
        : undefined,
      sections: [
        {
          id: 'solution-layer-details',
          label: 'Resolved Context',
          kind: 'details',
          details: [
            { label: 'Component Kind', value: toDisplay(pageContext.componentHint?.kind) },
            { label: 'Component ID', value: toDisplay(pageContext.componentHint?.id) },
            { label: 'Entity Name', value: toDisplay(pageContext.componentHint?.entityName) },
            { label: 'Resolution', value: toDisplay(pageContext.componentHint?.resolution) },
            { label: 'Reason', value: toDisplay(pageContext.componentHint?.reason) },
          ],
        },
      ],
    };
  }

  private async viewFlowRuns(): Promise<DiagnosticsResultPayload> {
    const rows = await this.webApiClient.getFlowRuns({ top: 25 });
    const filteredRows = rows.filter(
      row => row.errormessage || row.errorcode || String(row.status).toLowerCase().includes('fail')
    );

    return {
      action: 'diagnostics:view-flow-runs',
      title: 'Flow Runs',
      subtitle: 'Recent flow failures and run metadata for the current environment.',
      scopeLabel: 'Environment',
      summary:
        'Dataverse flow-run data can lag behind the Power Automate portal, so use the portal as the authoritative fallback for missing runs.',
      sections: [
        {
          id: 'flow-runs',
          label: 'Recent Failures',
          kind: 'table',
          columns: [
            { key: 'name', label: 'Flow' },
            { key: 'status', label: 'Status' },
            { key: 'startedOn', label: 'Started On' },
            { key: 'duration', label: 'Duration' },
            { key: 'error', label: 'Error' },
          ],
          rows: filteredRows.map(row => ({
            id: row.flowrunid,
            values: {
              name: toDisplay(row.name || row.workflow),
              status: toDisplay(row.status),
              startedOn: toLocalDateTime(row.starttime),
              duration: toDisplay(row.duration),
              error: toDisplay(row.errormessage || row.errorcode),
            },
          })),
        },
      ],
    };
  }

  private async viewTrueRecordCount(data?: unknown): Promise<DiagnosticsResultPayload> {
    const pageContext = await this.resolvePageContext(data);
    if (!pageContext.entityName || !pageContext.viewId) {
      throw new Error(
        'True Record Count is only available when an entity list view and view id can be resolved.'
      );
    }

    const viewDefinition = await this.webApiClient.getViewDefinition(
      pageContext.viewId,
      pageContext.viewType
    );
    if (!viewDefinition?.record?.fetchxml) {
      throw new Error('The current view definition could not be resolved from Dataverse.');
    }

    const entityDefinition = await this.webApiClient.retrieveEntityDefinition(
      pageContext.entityName,
      ['PrimaryIdAttribute', 'EntitySetName']
    );
    const primaryIdAttribute = entityDefinition?.PrimaryIdAttribute;
    const entitySetName = entityDefinition?.EntitySetName;
    if (!primaryIdAttribute) {
      throw new Error('The entity primary id attribute could not be resolved.');
    }
    if (!entitySetName) {
      throw new Error('The entity set name could not be resolved.');
    }

    const aggregateFetchXml = toAggregateCountFetchXml(
      viewDefinition.record.fetchxml,
      primaryIdAttribute,
      isDistinctFetchXml(viewDefinition.record.fetchxml)
    );
    const pageableViewFetchXml = toPageableCountFetchXml(
      viewDefinition.record.fetchxml,
      primaryIdAttribute
    );
    const allRecordsPageableFetchXml = buildAllRecordsCountFetchXml(
      pageContext.entityName,
      primaryIdAttribute
    );

    let usedPagedFallback = false;
    let usedSnapshotFallback = false;
    let allTableCountLabel = 'All Table Records (Snapshot)';

    const resolveExactCount = async (
      aggregateCountFetchXml: string,
      pageableCountFetchXml: string
    ): Promise<number> => {
      try {
        const aggregateResult = await this.webApiClient.executeFetchXmlCount(
          entitySetName,
          aggregateCountFetchXml
        );
        return getAggregateCountFromFetchXmlResult(aggregateResult);
      } catch (error) {
        usedPagedFallback = true;
        return await this.webApiClient.countFetchXmlRows(
          pageContext.entityName!,
          pageableCountFetchXml,
          entitySetName
        );
      }
    };

    const currentViewCount = await resolveExactCount(aggregateFetchXml, pageableViewFetchXml);
    let allTableCount: number;
    try {
      allTableCount = await this.webApiClient.getTotalRecordCountSnapshot(pageContext.entityName);
    } catch {
      usedSnapshotFallback = true;
      allTableCountLabel = 'All Table Records (Exact Fallback)';
      allTableCount = await this.webApiClient.countFetchXmlRows(
        pageContext.entityName,
        allRecordsPageableFetchXml,
        entitySetName
      );
    }

    return {
      action: 'diagnostics:view-true-record-count',
      title: 'True Record Count',
      subtitle: usedSnapshotFallback
        ? 'Exact current-view count plus a slower exact whole-table fallback.'
        : 'Exact current-view count plus a fast Dataverse whole-table snapshot.',
      scopeLabel: usedSnapshotFallback
        ? 'Current view + exact fallback'
        : 'Current view + snapshot',
      summary:
        'This tool resolves the current view exactly and also shows a table-wide total beyond the standard 5000+ UI threshold.',
      warning:
        usedPagedFallback && usedSnapshotFallback
          ? 'Aggregate counting failed for the current view and the Dataverse snapshot was unavailable, so paged fallbacks were used.'
          : usedPagedFallback
            ? 'Aggregate counting failed for the current view, so an exact paged fallback was used.'
            : usedSnapshotFallback
              ? 'The fast Dataverse total-record-count snapshot was unavailable, so an exact whole-table fallback was used.'
              : 'All Table Records uses the Dataverse total-record-count snapshot, which may lag real-time data by up to 24 hours.',
      sections: [
        {
          id: 'record-count-details',
          label: 'Count Summary',
          kind: 'details',
          details: [
            { label: 'Entity Name', value: pageContext.entityName },
            { label: 'View ID', value: pageContext.viewId },
            { label: 'View Type', value: toDisplay(viewDefinition.entitySetName) },
            { label: 'Current View Count', value: currentViewCount.toLocaleString() },
            { label: allTableCountLabel, value: allTableCount.toLocaleString() },
          ],
        },
      ],
    };
  }
}
