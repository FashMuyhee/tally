import React, { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { DARK, LIGHT, ThemeTokens } from './tokens';
import { useAppStore } from '@/stores';

interface ThemeContextValue {
  tk: ThemeTokens;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  tk: LIGHT,
  isDark: false,
});

/**
 * Resolves active theme: user store pref takes priority, falls back to OS color scheme.
 * `tk` exposes the resolved token map; `isDark` is exposed for icon/SVG color logic.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const theme = useAppStore((s) => s.theme);

  const isDark =
    theme === 'dark' ? true : theme === 'light' ? false : systemScheme === 'dark';
  const tk = isDark ? DARK : LIGHT;

  return (
    <ThemeContext.Provider value={{ tk, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
