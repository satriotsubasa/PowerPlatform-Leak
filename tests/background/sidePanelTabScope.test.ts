import fs from 'fs';
import path from 'path';

const repoRoot = path.resolve(__dirname, '..', '..');

const readRepoFile = (relativePath: string): string =>
  fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('background side panel tab scope', () => {
  it('keeps the extension side panel scoped to tabs explicitly opened by the user', () => {
    const backgroundSource = readRepoFile('src/background/background.ts');

    expect(backgroundSource).toContain('const explicitlyOpenedPanelTabs = new Set<number>();');
    expect(backgroundSource).toContain('enabled: explicitlyOpenedPanelTabs.has(tabId)');
    expect(backgroundSource).toContain("message.type === 'OPEN_SIDE_PANEL_FOR_TAB'");
    expect(backgroundSource).toContain("message.type === 'ENABLE_SIDE_PANEL_FOR_TAB'");
    expect(backgroundSource).toContain("message.type === 'CLOSE_SIDE_PANEL_FOR_TAB'");
    expect(backgroundSource).toContain(
      'async function enableSidePanelForTab(tabId: number, url?: string | null)'
    );
    expect(backgroundSource).toContain(
      'async function disableSidePanelForTab(tabId: number, url?: string | null)'
    );
    expect(backgroundSource).toContain(
      'async function openSidePanelForTab(tabId: number, url?: string | null)'
    );
    expect(backgroundSource).toContain(
      'async function syncOpenSidePanelForTab(tabId: number, url?: string | null)'
    );
    expect(backgroundSource).toContain(
      'async function closeSidePanelForTab(tabId: number, url?: string | null)'
    );
    expect(backgroundSource).toContain('await openSidePanelForTab(message.tabId, tabUrl);');
    expect(backgroundSource).toContain('await syncOpenSidePanelForTab(message.tabId, tabUrl);');
    expect(backgroundSource).toContain('await closeSidePanelForTab(message.tabId, tabUrl);');
    expect(backgroundSource).toContain('await closeVisibleSidePanel(tabId);');
    expect(backgroundSource).not.toContain('{ openIfDynamics: true }');
  });
});
