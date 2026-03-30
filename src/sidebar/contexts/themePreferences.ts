export type ThemeMode = 'light' | 'dark';

export const DEFAULT_THEME_MODE: ThemeMode = 'light';
export const THEME_STORAGE_KEY = 'powerplatform-leak-theme-mode';
export const LEGACY_THEME_STORAGE_KEY = 'levelup-theme-mode';

export function sanitizeThemeMode(value: unknown): ThemeMode | undefined {
  return value === 'light' || value === 'dark' ? value : undefined;
}

export function resolveThemeModePreference(savedValue: unknown): ThemeMode {
  return sanitizeThemeMode(savedValue) ?? DEFAULT_THEME_MODE;
}
