import AsyncStorage from '@react-native-async-storage/async-storage';

import { ThemeMode } from '../theme/colors';

const THEME_MODE_KEY = 'weather-coursework:theme-mode';

export async function getStoredThemeMode(): Promise<ThemeMode | null> {
  const rawValue = await AsyncStorage.getItem(THEME_MODE_KEY);

  if (rawValue === 'light' || rawValue === 'dark' || rawValue === 'auto') {
    return rawValue;
  }

  return null;
}

export async function saveStoredThemeMode(themeMode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_MODE_KEY, themeMode);
}
