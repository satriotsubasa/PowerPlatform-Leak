import fs from 'fs';
import path from 'path';

const repoRoot = path.resolve(__dirname, '..', '..');

const readRepoFile = (relativePath: string): string =>
  fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

const repoFileExists = (relativePath: string): boolean =>
  fs.existsSync(path.join(repoRoot, relativePath));

describe('sidebar Material shell layout', () => {
  it('keeps header, impersonation, action surfaces, and bottom rail controls in the sidebar shell', () => {
    expect(repoFileExists('src/sidebar/components/SidebarHeaderCard.tsx')).toBe(true);
    expect(repoFileExists('src/sidebar/components/SidebarBottomRail.tsx')).toBe(true);

    const sidebarTsx = readRepoFile('src/sidebar/sidebar.tsx');
    const headerCardTsx = readRepoFile('src/sidebar/components/SidebarHeaderCard.tsx');
    const bottomRailTsx = readRepoFile('src/sidebar/components/SidebarBottomRail.tsx');

    expect(sidebarTsx).toContain("import SidebarHeaderCard from '#components/SidebarHeaderCard';");
    expect(sidebarTsx).toContain("import SidebarBottomRail from '#components/SidebarBottomRail';");
    expect(sidebarTsx).toContain('<SidebarHeaderCard />');
    expect(sidebarTsx).toContain('<Impersonation />');
    expect(sidebarTsx).toContain('<RecentlyUsed');
    expect(sidebarTsx).toContain('<Favorites');
    expect(sidebarTsx).toContain('<MyCommands');
    expect(sidebarTsx).toContain("title='Form'");
    expect(sidebarTsx).toContain("title='Navigation'");
    expect(sidebarTsx).toContain("title='Debugging'");
    expect(sidebarTsx).toContain("title='Diagnostics & ALM'");
    expect(sidebarTsx).toContain('<SidebarBottomRail');

    expect(sidebarTsx.indexOf('<SidebarHeaderCard />')).toBeLessThan(
      sidebarTsx.indexOf('<Impersonation />')
    );
    expect(sidebarTsx.indexOf('<RecentlyUsed')).toBeLessThan(sidebarTsx.indexOf('<Favorites'));
    expect(sidebarTsx.indexOf('<Favorites')).toBeLessThan(sidebarTsx.indexOf('<MyCommands'));
    expect(sidebarTsx.indexOf("title='Form'")).toBeLessThan(
      sidebarTsx.indexOf("title='Navigation'")
    );
    expect(sidebarTsx.indexOf("title='Navigation'")).toBeLessThan(
      sidebarTsx.indexOf("title='Debugging'")
    );
    expect(sidebarTsx.indexOf("title='Debugging'")).toBeLessThan(
      sidebarTsx.indexOf("title='Diagnostics & ALM'")
    );
    expect(sidebarTsx.indexOf('<SidebarBottomRail')).toBeGreaterThan(
      sidebarTsx.indexOf("title='Diagnostics & ALM'")
    );

    expect(headerCardTsx).toContain('PowerPlatform-Leak');
    expect(headerCardTsx).toContain(
      'Material 3 baseline launcher for Dynamics 365 and Power Apps by SatrioTsubasa'
    );
    expect(headerCardTsx).not.toContain("label='Sidebar'");
    expect(headerCardTsx).not.toContain('Offline-ready Dynamics 365 and Power Apps toolkit.');
    expect(headerCardTsx).toContain('linear-gradient(145deg');

    expect(bottomRailTsx).toContain('<StatusIndicator');
    expect(bottomRailTsx).toContain('<Forum');
    expect(bottomRailTsx).toContain('<GitHub');
    expect(bottomRailTsx).toContain('<InformationButton');
    expect(bottomRailTsx).toContain('<ExtendedDisplayModeSelector');
    expect(bottomRailTsx).toContain('<ThemeSwitchButtons');
  });

  it('keeps long-scroll sidebar content readable above the sticky bottom rail', () => {
    const sidebarCss = readRepoFile('src/sidebar/sidebar.css');
    const sidebarTsx = readRepoFile('src/sidebar/sidebar.tsx');
    const recentlyUsedTsx = readRepoFile('src/sidebar/components/RecentlyUsed.tsx');
    const favoritesTsx = readRepoFile('src/sidebar/components/Favorites.tsx');
    const myCommandsTsx = readRepoFile('src/sidebar/components/MyCommands.tsx');

    expect(sidebarTsx).toContain("className='sidebar-scroll-region'");
    expect(sidebarCss).toContain('--sidebar-bottom-rail-height');
    expect(sidebarCss).toContain('.sidebar-scroll-region');
    expect(sidebarCss).toContain('padding-bottom: calc(var(--sidebar-bottom-rail-height) + 24px);');
    expect(sidebarCss).toContain('.sidebar-bottom-rail');
    expect(sidebarCss).toContain('position: sticky;');

    expect(recentlyUsedTsx).toContain(
      "scrollMarginBottom: 'calc(var(--sidebar-bottom-rail-height) + 24px)'"
    );
    expect(favoritesTsx).toContain(
      "scrollMarginBottom: 'calc(var(--sidebar-bottom-rail-height) + 24px)'"
    );
    expect(myCommandsTsx).toContain(
      "scrollMarginBottom: 'calc(var(--sidebar-bottom-rail-height) + 24px)'"
    );
  });

  it('hides Diagnostics & ALM from the disconnected sidebar state', () => {
    const sidebarTsx = readRepoFile('src/sidebar/sidebar.tsx');

    expect(sidebarTsx).not.toContain('buttons={filteredDiagnosticsActions.map(action => ({');
  });
});
