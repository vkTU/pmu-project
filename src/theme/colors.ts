export type ThemeMode = 'light' | 'dark' | 'auto';

export type ResolvedThemeMode = 'light' | 'dark';

export type AppThemeColors = {
  backgroundGradient: [string, string, string];
  heroGradient: [string, string, string];
  cardGradient: [string, string];
  text: string;
  textOnHero: string;
  mutedText: string;
  mutedTextOnHero: string;
  card: string;
  cardStrong: string;
  border: string;
  primary: string;
  primaryText: string;
  chip: string;
  chipText: string;
  danger: string;
  shadow: string;
  headerBackground: string;
  headerTint: string;
  glow: string;
};

export const lightThemeColors: AppThemeColors = {
  backgroundGradient: ['#68b7ff', '#a8dcff', '#e9f6ff'],
  heroGradient: ['rgba(15, 98, 195, 0.92)', 'rgba(84, 173, 255, 0.82)', 'rgba(194, 232, 255, 0.75)'],
  cardGradient: ['rgba(255, 255, 255, 0.96)', 'rgba(240, 248, 255, 0.88)'],
  text: '#0f172a',
  textOnHero: '#ffffff',
  mutedText: '#5f6f86',
  mutedTextOnHero: 'rgba(239, 248, 255, 0.88)',
  card: 'rgba(255, 255, 255, 0.76)',
  cardStrong: '#f8fbff',
  border: 'rgba(255, 255, 255, 0.58)',
  primary: '#0f3f8c',
  primaryText: '#ffffff',
  chip: '#e5f2ff',
  chipText: '#1d4ed8',
  danger: '#b91c1c',
  shadow: '#4b82bb',
  headerBackground: '#d7ecff',
  headerTint: '#0f172a',
  glow: 'rgba(255, 255, 255, 0.22)',
};

export const darkThemeColors: AppThemeColors = {
  backgroundGradient: ['#07162e', '#123766', '#1f5b8f'],
  heroGradient: ['rgba(7, 22, 46, 0.96)', 'rgba(20, 65, 118, 0.88)', 'rgba(45, 111, 158, 0.78)'],
  cardGradient: ['rgba(15, 35, 62, 0.92)', 'rgba(28, 67, 105, 0.82)'],
  text: '#eef7ff',
  textOnHero: '#ffffff',
  mutedText: '#bdd4e8',
  mutedTextOnHero: 'rgba(239, 248, 255, 0.86)',
  card: 'rgba(8, 24, 47, 0.72)',
  cardStrong: 'rgba(18, 45, 78, 0.82)',
  border: 'rgba(207, 232, 255, 0.18)',
  primary: '#6bb7ff',
  primaryText: '#06213e',
  chip: 'rgba(125, 190, 255, 0.18)',
  chipText: '#cbe8ff',
  danger: '#fecaca',
  shadow: '#03101f',
  headerBackground: '#08182f',
  headerTint: '#eef7ff',
  glow: 'rgba(125, 190, 255, 0.14)',
};
