import { formActions } from '#config/actions';
import {
  appendMoreFeaturesToFormActions,
  getResolvedMoreFeatureActions,
} from '#config/moreFeatures';
import {
  getFeaturedActionPalette,
  getFeaturedActionTone,
  isFeaturedAction,
} from '#config/featuredActionTheme';
import fs from 'fs';
import path from 'path';

const repoRoot = path.resolve(__dirname, '..', '..');

const readRepoFile = (relativePath: string): string =>
  fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('featured form actions', () => {
  it('keeps show all fields in the top three form actions', () => {
    expect(formActions.slice(0, 3).map(action => action.id)).toEqual([
      'form:show-logical-names',
      'form:all-fields',
      'form:god-mode',
    ]);
    expect(formActions.slice(0, 3).some(action => action.id === 'form:clear-logical-names')).toBe(
      false
    );
  });

  it('uses the same flat red treatment for all featured actions', () => {
    expect(getFeaturedActionTone('form:show-logical-names')).toBe('claret');
    expect(getFeaturedActionTone('form:all-fields')).toBe('claret');
    expect(getFeaturedActionTone('form:god-mode')).toBe('claret');
    expect(isFeaturedAction('form:record-url')).toBe(false);
  });

  it('returns a flat red palette with no shadow for highlighted actions', () => {
    expect(getFeaturedActionPalette('claret', 'light')).toMatchObject({
      background: '#8f2333',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: 'none',
    });
    expect(getFeaturedActionPalette('claret', 'dark')).toMatchObject({
      background: '#8f2333',
      text: '#ffffff',
      icon: '#ffffff',
      shadow: 'none',
    });
  });

  it('keeps form, navigation, and debugging affordances while moving Delete Record into Form', () => {
    const actionSectionTsx = readRepoFile('src/sidebar/components/ActionSection.tsx');
    const standardActionButtonTsx = readRepoFile('src/sidebar/components/StandardActionButton.tsx');
    const sidebarTsx = readRepoFile('src/sidebar/sidebar.tsx');

    expect(actionSectionTsx).toContain('CardHeader');
    expect(actionSectionTsx).toContain('placeholder={`Search ${title.toLowerCase()} actions`}');
    expect(actionSectionTsx).toContain('<ToggleButtonGroup');
    expect(actionSectionTsx).toContain("aria-label='grid view'");
    expect(actionSectionTsx).toContain("aria-label='list view'");
    expect(actionSectionTsx).toContain('favoriteIds.includes(button.id)');
    expect(actionSectionTsx).toContain('showFavoriteButtons = true');
    expect(actionSectionTsx).toContain('showFavorite={showFavoriteButtons}');
    expect(actionSectionTsx).toContain('ExpandMoreIcon');
    expect(actionSectionTsx).toContain('repeat(3, minmax(0, 1fr))');

    expect(standardActionButtonTsx).toContain('ButtonBase');
    expect(standardActionButtonTsx).toContain('aria-disabled={disabled}');
    expect(standardActionButtonTsx).toContain('showFavorite');
    expect(standardActionButtonTsx).toContain('HeartIcon');
    expect(standardActionButtonTsx).toContain('minHeight: isListLayout ? 72 : 80');
    expect(standardActionButtonTsx).toContain('borderRadius: material3Radii.medium');
    expect(standardActionButtonTsx).toContain("mx: 'auto'");

    expect(getResolvedMoreFeatureActions({})[0]).toMatchObject({
      id: 'form:delete-current-record',
      label: 'Delete Record',
      disabled: true,
    });

    expect(appendMoreFeaturesToFormActions([], { pageType: 'entityrecord' }).at(-1)).toMatchObject({
      id: 'form:delete-current-record',
      label: 'Delete Record',
      disabled: false,
    });

    expect(appendMoreFeaturesToFormActions([], { pageType: 'entitylist' }).at(-1)).toMatchObject({
      id: 'form:delete-current-record',
      label: 'Delete Record',
      disabled: true,
    });

    expect(sidebarTsx).toContain('showFavoriteButtons={extensionConfig.showFavorites}');
  });

  it('maps visible action icons to Google Material Symbols instead of the older MUI icon set', () => {
    const actionsTsx = readRepoFile('src/sidebar/config/actions.ts');

    expect(actionsTsx).toContain("createMaterialSymbolIcon('wand_stars')");
    expect(actionsTsx).toContain("createMaterialSymbolIcon('label')");
    expect(actionsTsx).toContain("createMaterialSymbolIcon('table')");
    expect(actionsTsx).not.toContain("from '@mui/icons-material'");
  });
});
