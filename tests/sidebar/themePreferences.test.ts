import {
  DEFAULT_THEME_MODE,
  resolveThemeModePreference,
  sanitizeThemeMode,
} from '#contexts/themePreferences';
import fs from 'fs';
import path from 'path';

const repoRoot = path.resolve(__dirname, '..', '..');

const readRepoFile = (relativePath: string): string =>
  fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');

describe('themePreferences', () => {
  test('returns light when no saved preference exists', () => {
    expect(resolveThemeModePreference(null)).toBe(DEFAULT_THEME_MODE);
  });

  test('returns the saved dark preference when it is valid', () => {
    expect(resolveThemeModePreference('dark')).toBe('dark');
  });

  test('returns the saved light preference when it is valid', () => {
    expect(resolveThemeModePreference('light')).toBe('light');
  });

  test('falls back to light for an invalid saved preference', () => {
    expect(resolveThemeModePreference('system')).toBe(DEFAULT_THEME_MODE);
  });

  test('sanitizeThemeMode rejects unknown values', () => {
    expect(sanitizeThemeMode('unexpected')).toBeUndefined();
  });

  test('uses a shared Material 3 maroon theme foundation', () => {
    const tokensSource = readRepoFile('src/ui/material3/material3Tokens.ts');
    const themeSource = readRepoFile('src/ui/material3/material3Theme.ts');
    const themeContextSource = readRepoFile('src/sidebar/contexts/ThemeContext.tsx');

    expect(tokensSource).toContain("primary: '#8f2333'");
    expect(tokensSource).toContain('surfaceContainer');
    expect(tokensSource).toContain('small: 10');
    expect(tokensSource).toContain('medium: 12');
    expect(tokensSource).toContain('large: 16');
    expect(tokensSource).toContain('export const material3Radii');
    expect(themeSource).toContain('createTheme');
    expect(themeSource).toContain('material3Tokens');
    expect(themeContextSource).toContain('createMaterial3Theme');
  });
});
