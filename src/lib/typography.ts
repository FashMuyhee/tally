import type { TextStyle } from 'react-native';

/**
 * Tabular figures, so a column of amounts lines up digit for digit without
 * reaching for Geist Mono. Geist ships the `tnum` feature. A style rather than
 * a class: NativeWind drops `font-variant-numeric`, so `tabular-nums` never
 * reaches the native text view.
 */
export const TABULAR: TextStyle = { fontVariant: ['tabular-nums'] };
