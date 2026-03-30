import { DiagnosticsResultPayload, DiagnosticsResultSection } from '#types/diagnostics';
import { DynamicsUtils } from './utils';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const toOverviewRows = (payload: DiagnosticsResultPayload): string[][] => {
  const rows: string[][] = [];

  if (payload.scopeLabel) {
    rows.push(['Scope', payload.scopeLabel]);
  }
  if (payload.subtitle) {
    rows.push(['Subtitle', payload.subtitle]);
  }
  if (payload.summary) {
    rows.push(['Summary', payload.summary]);
  }
  if (payload.warning) {
    rows.push(['Warning', payload.warning]);
  }

  return rows;
};

const toActionRows = (payload: DiagnosticsResultPayload): string[][] =>
  (payload.actions || []).map(action => {
    if (action.type === 'open') {
      const safeUrl = escapeHtml(action.url);
      return [
        action.label,
        `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">Open link</a><br/><code>${safeUrl}</code>`,
      ];
    }

    const safeValue = escapeHtml(action.value);
    return [action.label, `<code>${safeValue}</code>`];
  });

const toSectionTable = (section: DiagnosticsResultSection) => {
  if (section.kind === 'details') {
    return {
      title: section.label,
      description: section.description,
      headers: ['Field', 'Value'],
      rows: (section.details || []).map(detail => [detail.label, detail.value]),
    };
  }

  return {
    title: section.label,
    description: section.description,
    headers: (section.columns || []).map(column => column.label),
    rows: (section.rows || []).map(row =>
      (section.columns || []).map(column => row.values[column.key] || '—')
    ),
  };
};

export const showDiagnosticsDialog = (payload: DiagnosticsResultPayload): void => {
  const overviewRows = toOverviewRows(payload);
  const actionRows = toActionRows(payload);

  const tables = [
    overviewRows.length > 0
      ? {
          title: 'Overview',
          headers: ['Field', 'Value'],
          rows: overviewRows,
        }
      : null,
    actionRows.length > 0
      ? {
          title: 'Actions',
          headers: ['Action', 'Value'],
          rows: actionRows,
          allowHtmlInColumns: [1],
        }
      : null,
    ...payload.sections.map(toSectionTable),
  ].filter(Boolean) as Array<{
    title: string;
    headers: string[];
    rows: string[][];
    description?: string;
    allowHtmlInColumns?: number[];
  }>;

  DynamicsUtils.createMuiPopup({
    id: `levelup-${payload.action.replace(/:/g, '-')}`,
    title: payload.title,
    tables,
    layoutMode: tables.length > 1 ? 'dual-pane' : 'standard',
    enableSearch: false,
    itemsPerPage: 10,
    maxWidth: 'min(1320px, 94vw)',
    maxHeight: 'min(84vh, 960px)',
    denseTables: true,
  });
};
