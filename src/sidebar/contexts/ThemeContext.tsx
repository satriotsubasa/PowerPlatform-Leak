import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { CssBaseline } from '@mui/material';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { createMaterial3Theme } from '../../ui/material3/material3Theme';
import {
  DEFAULT_THEME_MODE,
  LEGACY_THEME_STORAGE_KEY,
  THEME_STORAGE_KEY,
  ThemeMode,
  sanitizeThemeMode,
} from './themePreferences';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>(DEFAULT_THEME_MODE);

  const saveTheme = async (newMode: ThemeMode) => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        await chrome.storage.local.set({ [THEME_STORAGE_KEY]: newMode });
      }

      localStorage.setItem(THEME_STORAGE_KEY, newMode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  useEffect(() => {
    const loadTheme = async () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
          const result = await chrome.storage.local.get([
            THEME_STORAGE_KEY,
            LEGACY_THEME_STORAGE_KEY,
          ]);
          const savedMode =
            sanitizeThemeMode(result?.[THEME_STORAGE_KEY]) ??
            sanitizeThemeMode(result?.[LEGACY_THEME_STORAGE_KEY]);

          if (savedMode) {
            setMode(savedMode);
            await saveTheme(savedMode);
            return;
          }
        }

        const savedMode =
          sanitizeThemeMode(localStorage.getItem(THEME_STORAGE_KEY)) ??
          sanitizeThemeMode(localStorage.getItem(LEGACY_THEME_STORAGE_KEY));

        if (savedMode) {
          setMode(savedMode);
          await saveTheme(savedMode);
          return;
        }

        setMode(DEFAULT_THEME_MODE);
        await saveTheme(DEFAULT_THEME_MODE);
      } catch (error) {
        console.error('Error loading theme preference:', error);
      }
    };

    loadTheme();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.setAttribute('data-theme-mode', mode);
    document.body?.setAttribute('data-theme-mode', mode);
  }, [mode]);

  const toggleTheme = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    void saveTheme(newMode);
  };

  const contextValue: ThemeContextType = {
    mode,
    toggleTheme,
    isDarkMode: mode === 'dark',
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={createMaterial3Theme(mode)}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};
