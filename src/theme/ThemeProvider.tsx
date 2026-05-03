import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { getStoredThemeMode, saveStoredThemeMode } from '../storage/settingsStorage';
import {
  AppThemeColors,
  darkThemeColors,
  lightThemeColors,
  ResolvedThemeMode,
  ThemeMode,
} from './colors';

type AppThemeContextValue = {
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  colors: AppThemeColors;
  setMode: (mode: ThemeMode) => Promise<void>;
  isLoadingTheme: boolean;
};

export const AppThemeContext = createContext<AppThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('auto');
  const [isLoadingTheme, setIsLoadingTheme] = useState(true);

  useEffect(() => {
    async function loadThemeMode() {
      const storedMode = await getStoredThemeMode();
      if (storedMode) {
        setModeState(storedMode);
      }
      setIsLoadingTheme(false);
    }

    void loadThemeMode();
  }, []);

  const setMode = useCallback(async (nextMode: ThemeMode) => {
    setModeState(nextMode);
    await saveStoredThemeMode(nextMode);
  }, []);

  const resolvedMode: ResolvedThemeMode =
    mode === 'auto' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : mode;

  const colors = resolvedMode === 'dark' ? darkThemeColors : lightThemeColors;

  const value = useMemo(
    () => ({
      mode,
      resolvedMode,
      colors,
      setMode,
      isLoadingTheme,
    }),
    [colors, isLoadingTheme, mode, resolvedMode, setMode],
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
}
