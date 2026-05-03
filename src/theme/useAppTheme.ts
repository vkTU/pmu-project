import { useContext } from 'react';

import { AppThemeContext } from './ThemeProvider';

export function useAppTheme() {
  const context = useContext(AppThemeContext);

  if (!context) {
    throw new Error('useAppTheme must be used inside ThemeProvider.');
  }

  return context;
}
