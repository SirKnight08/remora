import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from '@/components/useColorScheme';
import { getPreferences, savePreferences } from '@/src/services/preferences';

export type ThemePreference = 'light' | 'dark' | 'system';

export const themePalettes = {
  light: {
    background: '#EEF1FF',
    surface: 'rgba(255,255,255,0.88)',
    surfaceSolid: '#FFFFFF',
    surfaceMuted: '#E9EDFA',
    border: 'rgba(255,255,255,0.96)',
    separator: '#EEF0F7',
    text: '#171827',
    textStrong: '#272938',
    muted: '#626984',
    subtle: '#5D6687',
    accent: '#4B5FC8',
    accentSoft: '#EEF1FF',
    primary: '#171827',
    primaryText: '#FFFFFF',
    warning: '#8A5B20',
    danger: '#A12C43',
  },
  dark: {
    background: '#11131E',
    surface: 'rgba(31,34,52,0.94)',
    surfaceSolid: '#202338',
    surfaceMuted: '#252941',
    border: 'rgba(220,225,255,0.14)',
    separator: 'rgba(220,225,255,0.12)',
    text: '#F5F5FF',
    textStrong: '#E2E4F1',
    muted: '#C1C5D8',
    subtle: '#A6ABC0',
    accent: '#AAB6FF',
    accentSoft: '#292D49',
    primary: '#7888F8',
    primaryText: '#11131E',
    warning: '#F0C989',
    danger: '#FF9EAE',
  },
} as const;

type ThemeContextValue = {
  themePreference: ThemePreference;
  colorScheme: 'light' | 'dark';
  colors: (typeof themePalettes)[keyof typeof themePalettes];
  setThemePreference: (theme: ThemePreference) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system');
  const colorScheme = themePreference === 'system' ? systemColorScheme : themePreference;

  useEffect(() => {
    let mounted = true;
    getPreferences().then((preferences) => {
      if (mounted) setThemePreferenceState(preferences.theme);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const setThemePreference = useCallback(async (theme: ThemePreference) => {
    const preferences = await getPreferences();
    await savePreferences({ ...preferences, theme });
    setThemePreferenceState(theme);
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({
    themePreference,
    colorScheme,
    colors: themePalettes[colorScheme],
    setThemePreference,
  }), [themePreference, colorScheme, setThemePreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useAppTheme must be used inside AppThemeProvider');
  return context;
}
