import { ActivePageContext, DiagnosticsResolution, DiagnosticsViewType } from '#types/global';

const sanitizeGuid = (value?: string | null): string | undefined =>
  value ? value.replace(/[{}]/g, '').toLowerCase() : undefined;

const readUrl = () => {
  try {
    return new URL(window.location.href);
  } catch {
    return null;
  }
};

const readQueryParam = (url: URL | null, key: string): string | undefined =>
  url?.searchParams.get(key) || undefined;

const normalizeViewType = (raw: unknown): DiagnosticsViewType => {
  if (typeof raw === 'string') {
    const normalized = raw.toLowerCase();
    if (normalized.includes('userquery')) {
      return 'userquery';
    }
    if (normalized.includes('savedquery')) {
      return 'savedquery';
    }
  }

  return 'unknown';
};

const derivePageType = (rawPageType: unknown, url: URL | null): string | undefined => {
  if (typeof rawPageType === 'string' && rawPageType) {
    return rawPageType;
  }

  const hasId = Boolean(readQueryParam(url, 'id'));
  const hasEntity = Boolean(readQueryParam(url, 'etn'));
  const hasView = Boolean(readQueryParam(url, 'viewid'));

  if (hasId && hasEntity) {
    return 'entityrecord';
  }

  if (hasView && hasEntity) {
    return 'entitylist';
  }

  return undefined;
};

const deriveResolution = (preferred?: string, fallback?: string): DiagnosticsResolution => {
  if (preferred) {
    return 'exact';
  }

  if (fallback) {
    return 'fallback';
  }

  return 'unresolved';
};

export const buildActivePageContext = async (): Promise<ActivePageContext> => {
  const url = readUrl();
  const warnings: string[] = [];
  const rawPageContext =
    typeof Xrm !== 'undefined' && Xrm.Utility?.getPageContext
      ? ((Xrm.Utility.getPageContext().input ?? {}) as unknown as Record<string, unknown>)
      : {};
  const rawGlobalContext =
    typeof Xrm !== 'undefined' && Xrm.Utility?.getGlobalContext
      ? (Xrm.Utility.getGlobalContext() as Xrm.GlobalContext & Record<string, any>)
      : undefined;

  const pageType = derivePageType(rawPageContext.pageType, url);
  const entityNameFromXrm =
    (typeof rawPageContext.entityName === 'string' && rawPageContext.entityName) ||
    (typeof rawPageContext.etn === 'string' && rawPageContext.etn) ||
    undefined;
  const entityNameFromUrl = readQueryParam(url, 'etn');
  const entityName = entityNameFromXrm || entityNameFromUrl;
  const entityIdFromXrm =
    (typeof rawPageContext.entityId === 'string' && rawPageContext.entityId) || undefined;
  const entityIdFromUrl = readQueryParam(url, 'id');
  const entityId = sanitizeGuid(entityIdFromXrm || entityIdFromUrl);
  const formId =
    sanitizeGuid(
      (typeof rawPageContext.formId === 'string' && rawPageContext.formId) ||
        readQueryParam(url, 'formid') ||
        readQueryParam(url, 'formId')
    ) || undefined;
  const viewId =
    sanitizeGuid(
      (typeof rawPageContext.viewId === 'string' && rawPageContext.viewId) ||
        readQueryParam(url, 'viewid')
    ) || undefined;
  const viewType = normalizeViewType(rawPageContext.viewType || readQueryParam(url, 'viewType'));

  let appId: string | undefined;
  let appName: string | undefined;
  let appUrl: string | undefined;

  try {
    if (rawGlobalContext && typeof rawGlobalContext.getCurrentAppProperties === 'function') {
      const currentApp = await rawGlobalContext.getCurrentAppProperties();
      appId = sanitizeGuid(currentApp?.appId);
      appName = currentApp?.displayName || currentApp?.uniqueName || undefined;
    }
  } catch {
    warnings.push('Current app properties could not be resolved.');
  }

  try {
    if (rawGlobalContext && typeof rawGlobalContext.getCurrentAppUrl === 'function') {
      appUrl = rawGlobalContext.getCurrentAppUrl();
    }
  } catch {
    // ignore
  }

  const clientUrl =
    rawGlobalContext && typeof rawGlobalContext.getClientUrl === 'function'
      ? rawGlobalContext.getClientUrl()
      : undefined;
  const organizationSettings = rawGlobalContext?.organizationSettings as
    | Record<string, unknown>
    | undefined;
  const environmentId =
    (typeof organizationSettings?.bapEnvironmentId === 'string' &&
      organizationSettings.bapEnvironmentId) ||
    undefined;
  const organizationId =
    sanitizeGuid(
      (typeof organizationSettings?.organizationId === 'string' &&
        organizationSettings.organizationId) ||
        undefined
    ) || undefined;
  const uniqueName =
    (typeof organizationSettings?.uniqueName === 'string' && organizationSettings.uniqueName) ||
    undefined;

  const recordResolution = deriveResolution(entityIdFromXrm, entityIdFromUrl);
  const listResolution = deriveResolution(
    typeof rawPageContext.viewId === 'string' ? rawPageContext.viewId : undefined,
    readQueryParam(url, 'viewid')
  );

  if (pageType === 'entitylist' && !viewId) {
    warnings.push('Current entity list view id could not be resolved.');
  }

  if (pageType === 'entityrecord' && !formId) {
    warnings.push(
      'Current form id could not be resolved; solution layers will fall back to entity level.'
    );
  }

  return {
    capturedAt: new Date().toISOString(),
    pageType,
    entityName,
    entityId,
    formId,
    viewId,
    viewType,
    url: window.location.href,
    clientUrl,
    environmentId,
    organizationId,
    uniqueName,
    appId,
    appName,
    appUrl,
    source:
      entityNameFromXrm || entityIdFromXrm || rawPageContext.pageType
        ? entityNameFromUrl || entityIdFromUrl
          ? 'mixed'
          : 'xrm'
        : entityNameFromUrl || entityIdFromUrl
          ? 'url'
          : 'none',
    record: {
      entityName,
      entityId,
      formId,
      resolution: recordResolution,
    },
    list: {
      entityName,
      viewId,
      viewType,
      resolution: listResolution,
    },
    componentHint: formId
      ? {
          kind: 'systemform',
          id: formId,
          entityName,
          resolution: 'exact',
        }
      : viewId
        ? {
            kind: viewType === 'userquery' ? 'userquery' : 'savedquery',
            id: viewId,
            entityName,
            resolution: 'exact',
          }
        : entityName
          ? {
              kind: 'entity',
              entityName,
              resolution: 'entity-fallback',
              reason: 'Exact form/view component was not available for the current page.',
            }
          : {
              resolution: 'unresolved',
              reason: 'No current entity, form, or view context was detected.',
            },
    diagnostics: {
      liveMonitor: clientUrl && (appId || appUrl) ? 'ready' : 'unsupported',
      solutionLayers:
        formId || viewId ? 'exact-component' : entityName ? 'entity-fallback' : 'unsupported',
      trueViewRecordCount:
        pageType === 'entitylist' && entityName && viewId ? 'ready' : 'unsupported',
    },
    warnings,
  };
};
