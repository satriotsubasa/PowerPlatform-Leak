import fs from 'fs';
import path from 'path';
import { resolveDiagnosticsActions } from '../../src/sidebar/config/diagnostics';

const repoRoot = path.resolve(__dirname, '..', '..');

const readRepoFile = (relativePath: string): string =>
  fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('sidebar diagnostics section', () => {
  it('keeps the Diagnostics & ALM section visible in the sidebar with the same six tools', () => {
    const sidebarTsx = readRepoFile('src/sidebar/sidebar.tsx');

    expect(sidebarTsx).toContain("title='Diagnostics & ALM'");
    expect(readRepoFile('src/sidebar/config/diagnostics.ts')).toContain(
      "label: 'Plug-in Trace Logs'"
    );
    expect(readRepoFile('src/sidebar/config/diagnostics.ts')).toContain(
      "label: 'Environment Config'"
    );
    expect(readRepoFile('src/sidebar/config/diagnostics.ts')).toContain("label: 'Live Monitor'");
    expect(readRepoFile('src/sidebar/config/diagnostics.ts')).toContain("label: 'Solution Layers'");
    expect(readRepoFile('src/sidebar/config/diagnostics.ts')).toContain("label: 'Flow Runs'");
    expect(readRepoFile('src/sidebar/config/diagnostics.ts')).toContain(
      "label: 'True Record Count'"
    );
  });

  it('disables the page-specific diagnostics tools when the current page context cannot support them', () => {
    const actions = resolveDiagnosticsActions({
      diagnostics: {
        liveMonitor: 'unsupported',
        solutionLayers: 'entity-fallback',
        trueViewRecordCount: 'unsupported',
      },
    });

    expect(actions.find(action => action.id === 'diagnostics:launch-live-monitor')?.disabled).toBe(
      true
    );
    expect(actions.find(action => action.id === 'diagnostics:view-solution-layers')?.disabled).toBe(
      false
    );
    expect(
      actions.find(action => action.id === 'diagnostics:view-true-record-count')?.disabled
    ).toBe(true);
  });

  it('does not keep a local React diagnostics dialog mounted in the sidebar shell', () => {
    const sidebarTsx = readRepoFile('src/sidebar/sidebar.tsx');

    expect(sidebarTsx).not.toContain('<DiagnosticsDialog');
  });
});
