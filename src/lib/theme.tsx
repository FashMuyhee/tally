import React, { createContext, useContext } from 'react';
import { View, useColorScheme } from 'react-native';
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
 * Wraps children with `className="dark"` when dark mode is active so NativeWind's CSS
 * variable context propagates the `.dark` overrides from global.css to all descendants.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const theme = useAppStore((s) => s.theme);

  const isDark = theme === 'dark' ? true : theme === 'light' ? false : systemScheme === 'dark';
  const tk = isDark ? DARK : LIGHT;

  return (
    <ThemeContext.Provider value={{ tk, isDark }}>
      <View style={{ flex: 1 }} className={`${isDark ? 'dark' : ''} will-change-variable`}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
