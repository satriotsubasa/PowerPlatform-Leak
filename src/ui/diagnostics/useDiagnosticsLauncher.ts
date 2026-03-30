import { useCallback, useMemo, useState } from 'react';
import { DynamicsAction } from '#types/global';
import { DiagnosticsResultPayload } from '#types/diagnostics';

interface LaunchDiagnosticsOptions {
  action: DynamicsAction;
  execute: () => Promise<DiagnosticsResultPayload>;
}

export interface DiagnosticsLauncherState {
  open: boolean;
  loading: boolean;
  action: DynamicsAction | null;
  result: DiagnosticsResultPayload | null;
  error: string | null;
}

export const useDiagnosticsLauncher = () => {
  const [state, setState] = useState<DiagnosticsLauncherState>({
    open: false,
    loading: false,
    action: null,
    result: null,
    error: null,
  });

  const openDiagnostics = useCallback(async ({ action, execute }: LaunchDiagnosticsOptions) => {
    setState({
      open: true,
      loading: true,
      action,
      result: null,
      error: null,
    });

    try {
      const result = await execute();
      setState({
        open: true,
        loading: false,
        action,
        result,
        error: null,
      });
    } catch (error) {
      setState({
        open: true,
        loading: false,
        action,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown diagnostics error',
      });
    }
  }, []);

  const closeDiagnostics = useCallback(() => {
    setState(current => ({
      ...current,
      open: false,
    }));
  }, []);

  const clearDiagnostics = useCallback(() => {
    setState({
      open: false,
      loading: false,
      action: null,
      result: null,
      error: null,
    });
  }, []);

  return useMemo(
    () => ({
      state,
      openDiagnostics,
      closeDiagnostics,
      clearDiagnostics,
    }),
    [state, openDiagnostics, closeDiagnostics, clearDiagnostics]
  );
};
