import { ActivePageContext, DiagnosticsAction } from '#types/global';
import { createMaterialSymbolIcon } from '#utils/materialSymbolIcon';
import type { ActionConfig } from './actions';

const TraceIcon = createMaterialSymbolIcon('receipt_long');
const SettingsIcon = createMaterialSymbolIcon('tune');
const MonitorIcon = createMaterialSymbolIcon('monitoring');
const LayersIcon = createMaterialSymbolIcon('layers');
const FlowIcon = createMaterialSymbolIcon('flowchart');
const CountIcon = createMaterialSymbolIcon('format_list_numbered');

export interface DiagnosticsActionConfig extends ActionConfig {
  description: string;
  defaultScope: 'environment' | 'solution' | 'current-app' | 'current-component' | 'current-view';
}

const DIAGNOSTICS_ACTIONS: DiagnosticsActionConfig[] = [
  {
    id: 'diagnostics:view-plugin-trace-logs',
    label: 'Plug-in Trace Logs',
    shortLabel: 'Trace Logs',
    icon: TraceIcon,
    tooltip: 'Inspect recent Dataverse plug-in trace logs with useful failure-first filters.',
    description: 'Inspect recent Dataverse plug-in trace logs with useful failure-first filters.',
    defaultScope: 'environment',
  },
  {
    id: 'diagnostics:view-environment-config',
    label: 'Environment Config',
    shortLabel: 'Env Config',
    icon: SettingsIcon,
    tooltip: 'Review environment variables and connection references in one ALM-focused view.',
    description: 'Review environment variables and connection references in one ALM-focused view.',
    defaultScope: 'solution',
  },
  {
    id: 'diagnostics:launch-live-monitor',
    label: 'Live Monitor',
    shortLabel: 'Monitor',
    icon: MonitorIcon,
    tooltip: 'Launch Microsoft Live Monitor for the current model-driven app session.',
    description: 'Launch Microsoft Live Monitor for the current model-driven app session.',
    defaultScope: 'current-app',
  },
  {
    id: 'diagnostics:view-solution-layers',
    label: 'Solution Layers',
    shortLabel: 'Layers',
    icon: LayersIcon,
    tooltip: 'Resolve the current form, view, or table context and open solution layers safely.',
    description:
      'Resolve the current form, view, or table context and open solution layers safely.',
    defaultScope: 'current-component',
  },
  {
    id: 'diagnostics:view-flow-runs',
    label: 'Flow Runs',
    shortLabel: 'Flow Runs',
    icon: FlowIcon,
    tooltip: 'Inspect recent cloud flow runs and failures for the current environment.',
    description: 'Inspect recent cloud flow runs and failures for the current environment.',
    defaultScope: 'environment',
  },
  {
    id: 'diagnostics:view-true-record-count',
    label: 'True Record Count',
    shortLabel: 'True Count',
    icon: CountIcon,
    tooltip: 'Calculate the exact current-view record count even when the app shows 5000+.',
    description: 'Calculate the exact current-view record count even when the app shows 5000+.',
    defaultScope: 'current-view',
  },
];

export const diagnosticsActions = DIAGNOSTICS_ACTIONS;

const isSupported = (value: string | undefined) =>
  value === 'ready' || value === 'exact-component' || value === 'entity-fallback';

export const resolveDiagnosticsActions = (
  pageContext: ActivePageContext
): DiagnosticsActionConfig[] =>
  DIAGNOSTICS_ACTIONS.map(action => {
    let disabled = false;

    if (action.id === 'diagnostics:launch-live-monitor') {
      disabled = !isSupported(pageContext.diagnostics?.liveMonitor);
    }

    if (action.id === 'diagnostics:view-solution-layers') {
      disabled = !isSupported(pageContext.diagnostics?.solutionLayers);
    }

    if (action.id === 'diagnostics:view-true-record-count') {
      disabled = !isSupported(pageContext.diagnostics?.trueViewRecordCount);
    }

    return {
      ...action,
      disabled,
    };
  });

export const isDiagnosticsAction = (actionId: DiagnosticsAction): boolean =>
  DIAGNOSTICS_ACTIONS.some(action => action.id === actionId);
