import { DiagnosticsAction } from './global';

export interface DiagnosticsTableColumn {
  key: string;
  label: string;
}

export interface DiagnosticsTableRow {
  id: string;
  values: Record<string, string>;
}

export interface DiagnosticsLinkAction {
  type: 'open';
  label: string;
  url: string;
}

export interface DiagnosticsCopyAction {
  type: 'copy';
  label: string;
  value: string;
}

export type DiagnosticsResultAction = DiagnosticsLinkAction | DiagnosticsCopyAction;

export interface DiagnosticsResultSection {
  id: string;
  label: string;
  description?: string;
  kind: 'table' | 'details';
  columns?: DiagnosticsTableColumn[];
  rows?: DiagnosticsTableRow[];
  details?: Array<{ label: string; value: string }>;
}

export interface DiagnosticsResultPayload {
  action: DiagnosticsAction;
  title: string;
  subtitle?: string;
  scopeLabel?: string;
  summary?: string;
  warning?: string;
  actions?: DiagnosticsResultAction[];
  sections: DiagnosticsResultSection[];
}
