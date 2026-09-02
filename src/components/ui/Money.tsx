import React from 'react';
import { formatMoney } from '@/lib';
import { useAppStore } from '@/stores';

interface MoneyProps {
  value: number;
  /** Defaults to the signed-in account's currency symbol. */
  symbol?: string;
  /** Abbreviate thousands/millions (20.00k) instead of printing full digits. */
  short?: boolean;
}

/**
 * Amount renderer for use inside an already-styled <Text>.
 *
 * Falls back to the account's own currency symbol so amounts never hard-code ₦.
 * The glyph handling lives in `formatMoney` — see the note there on why ₦ and ₵
 * need a no-break space inserted after them.
 */
export function Money({ value, symbol, short = false }: MoneyProps) {
  const accountSymbol = useAppStore((s) => s.user?.currencySymbol);
  return <>{formatMoney(value, symbol ?? accountSymbol ?? '₦', short)}</>;
}
