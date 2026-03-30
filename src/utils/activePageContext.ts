import { ActivePageContext, DiagnosticsViewType } from '#types/global';

interface PageContextResponse {
  success?: boolean;
  pageContext?: unknown;
}

const normalizeViewType = (value: unknown): DiagnosticsViewType => {
  if (value === 'savedquery' || value === 'userquery' || value === 'unknown') {
    return value;
  }

  return 'unknown';
};

export const normalizeActivePageContext = (pageContext: unknown): ActivePageContext => {
  if (!pageContext || typeof pageContext !== 'object') {
    return {};
  }

  const raw = pageContext as Record<string, unknown>;
  const diagnostics =
    raw.diagnostics && typeof raw.diagnostics === 'object'
      ? (raw.diagnostics as Record<string, unknown>)
      : undefined;
  const componentHint =
    raw.componentHint && typeof raw.componentHint === 'object'
      ? (raw.componentHint as Record<string, unknown>)
      : undefined;
  const list =
    raw.list && typeof raw.list === 'object' ? (raw.list as Record<string, unknown>) : undefined;
  const record =
    raw.record && typeof raw.record === 'object'
      ? (raw.record as Record<string, unknown>)
      : undefined;

  return {
    capturedAt: typeof raw.capturedAt === 'string' ? raw.capturedAt : undefined,
    pageType: typeof raw.pageType === 'string' ? raw.pageType : undefined,
    entityName: typeof raw.entityName === 'string' ? raw.entityName : undefined,
    entityId: typeof raw.entityId === 'string' ? raw.entityId : undefined,
    formId: typeof raw.formId === 'string' ? raw.formId : undefined,
    viewId: typeof raw.viewId === 'string' ? raw.viewId : undefined,
    viewType: normalizeViewType(raw.viewType),
    url: typeof raw.url === 'string' ? raw.url : undefined,
    clientUrl: typeof raw.clientUrl === 'string' ? raw.clientUrl : undefined,
    environmentId: typeof raw.environmentId === 'string' ? raw.environmentId : undefined,
    organizationId: typeof raw.organizationId === 'string' ? raw.organizationId : undefined,
    uniqueName: typeof raw.uniqueName === 'string' ? raw.uniqueName : undefined,
    appId: typeof raw.appId === 'string' ? raw.appId : undefined,
    appName: typeof raw.appName === 'string' ? raw.appName : undefined,
    appUrl: typeof raw.appUrl === 'string' ? raw.appUrl : undefined,
    source:
      raw.source === 'xrm' ||
      raw.source === 'url' ||
      raw.source === 'mixed' ||
      raw.source === 'none'
        ? raw.source
        : undefined,
    record: record
      ? {
          entityName: typeof record.entityName === 'string' ? record.entityName : undefined,
          entityId: typeof record.entityId === 'string' ? record.entityId : undefined,
          formId: typeof record.formId === 'string' ? record.formId : undefined,
          resolution:
            record.resolution === 'exact' ||
            record.resolution === 'derived' ||
            record.resolution === 'fallback' ||
            record.resolution === 'unresolved'
              ? record.resolution
              : undefined,
        }
      : undefined,
    list: list
      ? {
          entityName: typeof list.entityName === 'string' ? list.entityName : undefined,
          viewId: typeof list.viewId === 'string' ? list.viewId : undefined,
          viewType: normalizeViewType(list.viewType),
          resolution:
            list.resolution === 'exact' ||
            list.resolution === 'derived' ||
            list.resolution === 'fallback' ||
            list.resolution === 'unresolved'
              ? list.resolution
              : undefined,
        }
      : undefined,
    componentHint: componentHint
      ? {
          kind:
            componentHint.kind === 'systemform' ||
            componentHint.kind === 'savedquery' ||
            componentHint.kind === 'userquery' ||
            componentHint.kind === 'entity'
              ? componentHint.kind
              : undefined,
          id: typeof componentHint.id === 'string' ? componentHint.id : undefined,
          entityName:
            typeof componentHint.entityName === 'string' ? componentHint.entityName : undefined,
          resolution:
            componentHint.resolution === 'exact' ||
            componentHint.resolution === 'entity-fallback' ||
            componentHint.resolution === 'unresolved'
              ? componentHint.resolution
              : undefined,
          reason: typeof componentHint.reason === 'string' ? componentHint.reason : undefined,
        }
      : undefined,
    diagnostics: diagnostics
      ? {
          liveMonitor:
            diagnostics.liveMonitor === 'ready' || diagnostics.liveMonitor === 'unsupported'
              ? diagnostics.liveMonitor
              : undefined,
          solutionLayers:
            diagnostics.solutionLayers === 'exact-component' ||
            diagnostics.solutionLayers === 'entity-fallback' ||
            diagnostics.solutionLayers === 'unsupported'
              ? diagnostics.solutionLayers
              : undefined,
          trueViewRecordCount:
            diagnostics.trueViewRecordCount === 'ready' ||
            diagnostics.trueViewRecordCount === 'unsupported'
              ? diagnostics.trueViewRecordCount
              : undefined,
        }
      : undefined,
    warnings: Array.isArray(raw.warnings)
      ? raw.warnings.filter((warning): warning is string => typeof warning === 'string')
      : undefined,
  };
};

export const fetchActiveTabPageContext = async (): Promise<ActivePageContext> => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab?.id) {
    return {};
  }

  return await new Promise(resolve => {
    chrome.tabs.sendMessage(
      tab.id!,
      { type: 'GET_PAGE_CONTEXT' },
      (response?: PageContextResponse) => {
        if (chrome.runtime.lastError || !response?.success) {
          resolve({});
          return;
        }

        resolve(normalizeActivePageContext(response.pageContext));
      }
    );
  });
};
