import React, { createContext, useContext } from 'react';
import { Appearance, View, useColorScheme } from 'react-native';
import { vars } from 'nativewind';
import { DARK, LIGHT, ThemeTokens } from './tokens';
import { useAppStore } from '@/stores';
import { StatusBar } from 'expo-status-bar';

interface ThemeContextValue {
  tk: ThemeTokens;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  tk: LIGHT,
  isDark: false,
});

/**
 * Maps our token objects to CSS custom properties so NativeWind's
 * `var(--color-*)` references resolve correctly at runtime.
 * The `vars()` call from nativewind injects these into React Context —
 * this is the correct mechanism for runtime theming in NativeWind v5;
 * `Appearance.setColorScheme` alone does not update NativeWind's variable context.
 */
function buildCssVars(tk: ThemeTokens) {
  return vars({
    '--color-bg': tk.bg,
    '--color-surface': tk.surface,
    '--color-surface2': tk.surface2,
    '--color-surface3': tk.surface3,
    '--color-border': tk.border,
    '--color-border2': tk.border2,
    '--color-text': tk.text,
    '--color-text2': tk.text2,
    '--color-text3': tk.text3,
    '--color-accent': tk.accent,
    '--color-accent-soft': tk.accentSoft,
    '--color-accent-text': tk.accentText,
    '--color-pos': tk.pos,
    '--color-pos-soft': tk.posSoft,
    '--color-neg': tk.neg,
    '--color-neg-soft': tk.negSoft,
    '--color-warn': tk.warn,
    '--color-warn-soft': tk.warnSoft,
  });
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const theme = useAppStore((s) => s.theme);

  const isDark = theme === 'dark' ? true : theme === 'light' ? false : systemScheme === 'dark';
  const tk = isDark ? DARK : LIGHT;

  React.useEffect(() => {
    Appearance.setColorScheme(isDark ? 'dark' : 'light');
  }, [isDark, systemScheme]);

  return (
    <ThemeContext.Provider value={{ tk, isDark }}>
      {/*
       * Apply both the `dark` class (for NativeWind's .dark{} selector cascade)
       * and the inline CSS variable map (for runtime token overrides).
       */}
      <View
        style={[{ flex: 1 }, buildCssVars(tk)]}
        className={`will-change-variable ${isDark ? 'dark' : ''}`}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
