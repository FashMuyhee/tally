import { DARK, LIGHT, useTheme } from '@/lib';

export type InverseTokens = typeof LIGHT | typeof DARK;

/**
 * The balance card inverts against the app — near-black in light mode, cream
 * in dark — so what is drawn on it takes the other theme's tokens wholesale.
 * `dark:` classes cannot express this: they follow the app, not the card, and
 * do not reach an icon's colour.
 */
export function useInverseTokens(): InverseTokens {
  const { isDark } = useTheme();
  return isDark ? LIGHT : DARK;
}
