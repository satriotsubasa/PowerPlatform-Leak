import { ActivePageContext } from '#types/global';

const encode = (value: string) => encodeURIComponent(value);

export const buildLiveMonitorUrl = (pageContext: ActivePageContext): string | null => {
  if (!pageContext.clientUrl) {
    return null;
  }

  if (pageContext.appUrl) {
    const appUrl = new URL(pageContext.appUrl, pageContext.clientUrl);
    appUrl.searchParams.set('monitor', 'true');
    return appUrl.toString();
  }

  if (pageContext.appId) {
    const clientUrl = new URL(pageContext.clientUrl);
    clientUrl.pathname = '/main.aspx';
    clientUrl.searchParams.set('appid', pageContext.appId);
    clientUrl.searchParams.set('monitor', 'true');
    return clientUrl.toString();
  }

  return null;
};

export const buildSolutionLayersUrl = (pageContext: ActivePageContext): string | null => {
  if (!pageContext.environmentId) {
    return null;
  }

  const base = `https://make.powerapps.com/environments/${encode(pageContext.environmentId)}/solutions`;

  if (pageContext.formId) {
    return `${base}?componentType=systemform&componentId=${encode(pageContext.formId)}`;
  }

  if (pageContext.viewId) {
    const componentType = pageContext.viewType === 'userquery' ? 'userquery' : 'savedquery';
    return `${base}?componentType=${componentType}&componentId=${encode(pageContext.viewId)}`;
  }

  if (pageContext.entityName) {
    return `${base}?entity=${encode(pageContext.entityName)}`;
  }

  return base;
};

export const buildPluginTraceLogUrl = (pageContext: ActivePageContext): string | null => {
  if (!pageContext.clientUrl) {
    return null;
  }

  const clientUrl = new URL(pageContext.clientUrl);
  clientUrl.pathname = '/main.aspx';
  clientUrl.search = '';
  clientUrl.searchParams.set('forceUCI', '1');
  clientUrl.searchParams.set('pagetype', 'entitylist');
  clientUrl.searchParams.set('etn', 'plugintracelog');
  return clientUrl.toString();
};
