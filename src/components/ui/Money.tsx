import React from 'react';
import { Text } from 'react-native';
import { formatAmountShort } from '@/lib';
import { useAppStore } from '@/stores';

interface MoneyProps {
  value: number;
  /** Defaults to the signed-in account's currency symbol. */
  symbol?: string;
  /** Abbreviate thousands/millions (20.00k) instead of printing full digits. */
  short?: boolean;
}

/**
 * Currency symbols with no glyph in the bundled Geist / Geist Mono faces. iOS
 * still draws a substituted glyph, but lays it out with the missing character's
 * zero advance, so the symbol prints on top of the first digit — every naira
 * amount in the app rendered struck through. A no-break space (which both fonts
 * do have) supplies the advance the symbol itself doesn't carry.
 *
 * Re-derive by checking the fonts' cmap for the symbol's code point; drop an
 * entry here if a future font ships the glyph.
 */
const SYMBOLS_MISSING_FROM_FONT = new Set(['₦', '₵']);
const NBSP = ' ';

/**
 * Amount renderer for use inside an already-styled <Text>.
 *
 * Places the sign ahead of the symbol (-₦500, not ₦-500), and falls back to the
 * account's own currency symbol so amounts never hard-code ₦.
 */
export function Money({ value, symbol, short = false }: MoneyProps) {
  const accountSymbol = useAppStore((s) => s.user?.currencySymbol);
  const resolved = symbol ?? accountSymbol ?? '₦';
  const spacer = SYMBOLS_MISSING_FROM_FONT.has(resolved) ? NBSP : '';
  const abs = Math.abs(value);
  const digits = short ? formatAmountShort(abs, '') : abs.toLocaleString('en-NG');

  return (
    <>
      {value < 0 ? '-' : ''}
      {resolved}
      {spacer}
      {digits}
    </>
  );
}
