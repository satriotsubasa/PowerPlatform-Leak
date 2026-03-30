export type Material3Mode = 'light' | 'dark';

interface Material3ModeTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceVariant: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  success: string;
  warning: string;
  error: string;
  disabled: string;
  shadow: string;
}

export const material3Tokens = {
  light: {
    primary: '#8f2333',
    onPrimary: '#ffffff',
    primaryContainer: '#ffd9dd',
    onPrimaryContainer: '#3d0611',
    secondary: '#78565c',
    onSecondary: '#ffffff',
    surface: '#fff8f8',
    surfaceContainer: '#f8ebed',
    surfaceContainerHigh: '#f1e3e6',
    surfaceVariant: '#f2dde0',
    onSurface: '#24181a',
    onSurfaceVariant: '#544347',
    outline: '#8b6f74',
    outlineVariant: '#d7c0c4',
    success: '#2d7d46',
    warning: '#a86200',
    error: '#ba1a1a',
    disabled: 'rgba(36, 24, 26, 0.38)',
    shadow: 'rgba(61, 6, 17, 0.16)',
  },
  dark: {
    primary: '#d8a0aa',
    onPrimary: '#56111f',
    primaryContainer: '#73303f',
    onPrimaryContainer: '#ffd9dd',
    secondary: '#e7bdc4',
    onSecondary: '#44292f',
    surface: '#181013',
    surfaceContainer: '#21181b',
    surfaceContainerHigh: '#2c2225',
    surfaceVariant: '#544347',
    onSurface: '#f7ebed',
    onSurfaceVariant: '#d9c2c6',
    outline: '#a48b90',
    outlineVariant: '#544347',
    success: '#96d5a5',
    warning: '#ffb95d',
    error: '#ffb4ab',
    disabled: 'rgba(247, 235, 237, 0.38)',
    shadow: 'rgba(0, 0, 0, 0.42)',
  },
  shape: {
    small: 10,
    medium: 12,
    large: 16,
    pill: 999,
  },
  spacing: {
    shell: 16,
    sectionGap: 16,
    itemGap: 12,
    compactGap: 8,
  },
} as const satisfies {
  light: Material3ModeTokens;
  dark: Material3ModeTokens;
  shape: Record<'small' | 'medium' | 'large' | 'pill', number>;
  spacing: Record<'shell' | 'sectionGap' | 'itemGap' | 'compactGap', number>;
};

export const material3Radii = {
  small: `${material3Tokens.shape.small}px`,
  medium: `${material3Tokens.shape.medium}px`,
  large: `${material3Tokens.shape.large}px`,
  pill: '999px',
} as const;

export const getMaterial3ModeTokens = (mode: Material3Mode): Material3ModeTokens =>
  material3Tokens[mode];
