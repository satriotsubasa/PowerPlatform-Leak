import { alpha, createTheme } from '@mui/material/styles';
import { getMaterial3ModeTokens, material3Tokens, Material3Mode } from './material3Tokens';

export const createMaterial3Theme = (mode: Material3Mode) => {
  const tokens = getMaterial3ModeTokens(mode);

  return createTheme({
    shape: {
      borderRadius: material3Tokens.shape.medium,
    },
    typography: {
      fontFamily:
        '"Segoe UI", -apple-system, BlinkMacSystemFont, "Roboto", "Helvetica Neue", Arial, sans-serif',
      h6: {
        fontWeight: 700,
        fontSize: '1rem',
      },
      subtitle2: {
        fontWeight: 700,
        fontSize: '0.78rem',
        letterSpacing: '0.04em',
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
      },
      body2: {
        fontSize: '0.8rem',
        lineHeight: 1.5,
      },
      caption: {
        fontSize: '0.72rem',
        lineHeight: 1.4,
      },
    },
    palette: {
      mode,
      primary: {
        main: tokens.primary,
        contrastText: tokens.onPrimary,
        light: tokens.primaryContainer,
        dark: mode === 'light' ? '#6d1424' : '#b57b86',
      },
      secondary: {
        main: tokens.secondary,
        contrastText: tokens.onSecondary,
      },
      success: {
        main: tokens.success,
      },
      warning: {
        main: tokens.warning,
      },
      error: {
        main: tokens.error,
      },
      background: {
        default: tokens.surface,
        paper: tokens.surfaceContainer,
      },
      text: {
        primary: tokens.onSurface,
        secondary: tokens.onSurfaceVariant,
      },
      divider: tokens.outlineVariant,
      action: {
        hover: alpha(tokens.primary, mode === 'light' ? 0.08 : 0.18),
        selected: alpha(tokens.primary, mode === 'light' ? 0.12 : 0.24),
        disabled: tokens.disabled,
        disabledBackground: alpha(tokens.onSurface, mode === 'light' ? 0.08 : 0.12),
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: tokens.surface,
            color: tokens.onSurface,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: tokens.surfaceContainer,
            border: `1px solid ${tokens.outlineVariant}`,
            borderRadius: material3Tokens.shape.large,
            boxShadow: `0 18px 36px ${tokens.shadow}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundColor: tokens.surfaceContainer,
            color: tokens.onSurface,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: material3Tokens.shape.pill,
            paddingInline: 16,
          },
          contained: {
            backgroundColor: tokens.primary,
            color: tokens.onPrimary,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: mode === 'light' ? '#6d1424' : '#e3b2bb',
              boxShadow: 'none',
            },
          },
          outlined: {
            borderColor: tokens.outlineVariant,
            color: tokens.onSurface,
            backgroundColor: alpha(tokens.onSurface, mode === 'light' ? 0.01 : 0.03),
            '&:hover': {
              borderColor: tokens.outline,
              backgroundColor: alpha(tokens.primary, mode === 'light' ? 0.08 : 0.14),
            },
          },
          text: {
            color: tokens.primary,
            '&:hover': {
              backgroundColor: alpha(tokens.primary, mode === 'light' ? 0.08 : 0.14),
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            color: tokens.onSurfaceVariant,
            borderRadius: material3Tokens.shape.small,
            '&:hover': {
              backgroundColor: alpha(tokens.primary, mode === 'light' ? 0.08 : 0.14),
              color: tokens.primary,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: material3Tokens.shape.pill,
            fontWeight: 600,
          },
          filled: {
            backgroundColor: tokens.surfaceVariant,
            color: tokens.onSurface,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: material3Tokens.shape.medium,
            border: `1px solid ${tokens.outlineVariant}`,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: material3Tokens.shape.medium,
              backgroundColor: alpha(tokens.onSurface, mode === 'light' ? 0.02 : 0.04),
              '& fieldset': {
                borderColor: tokens.outlineVariant,
              },
              '&:hover fieldset': {
                borderColor: tokens.outline,
              },
              '&.Mui-focused fieldset': {
                borderColor: tokens.primary,
              },
            },
          },
        },
      },
    },
  });
};
