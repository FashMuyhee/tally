/**
 * Currency symbols with no glyph in the bundled Geist / Geist Mono faces. iOS
 * still draws a substituted glyph, but lays it out with the missing
 * character's zero advance, so the symbol prints on top of the first digit.
 * A no-break space (which both faces do have) supplies the missing advance.
 *
 * Re-derive by checking the fonts' cmap for the symbol's code point; drop an
 * entry here if a future font ships the glyph.
 */
const SYMBOLS_MISSING_FROM_FONT = new Set(['\u20A6', '\u20B5']);
const NBSP = '\u00A0';

/**
 * The advance a glyphless symbol is missing, for the case `formatMoney` cannot
 * cover: a symbol rendered in its own element beside an amount \u2014 a `TextInput`
 * on the budget forms \u2014 where there is no single string to interpolate into.
 * Append it to the symbol, or the amount's first digit is drawn on top of it.
 */
export function currencySpacer(symbol: string): string {
  return SYMBOLS_MISSING_FROM_FONT.has(symbol) ? NBSP : '';
}

/**
 * Currency string safe to drop into plain text — a toast, an accessibility
 * label, an exported file. Inside a styled `<Text>`, prefer `<Money>`, which
 * defaults the symbol to the signed-in account's.
 *
 * Puts the sign ahead of the symbol (-\u20A6500, not \u20A6-500).
 */
export function formatMoney(value: number, symbol = '\u20A6', short = false): string {
  const spacer = SYMBOLS_MISSING_FROM_FONT.has(symbol) ? NBSP : '';
  const abs = Math.abs(value);
  // Whole amounts stay bare, but one with minor units shows both digits — the
  // locale default printed ₦3,050,070.1 for ten kobo.
  const fractionDigits = Math.round(abs * 100) % 100 === 0 ? 0 : 2;
  const digits = short
    ? formatAmountShort(abs, '')
    : numberFormat(fractionDigits, fractionDigits).format(abs);
  return `${value < 0 ? '-' : ''}${symbol}${spacer}${digits}`;
}

const fractionDigitsByCode = new Map<string, number>();
const formatters = new Map<string, Intl.NumberFormat>();

/**
 * A shared en-NG number formatter. `toLocaleString` with options builds a new
 * formatter on every call, and on Android that is a trip into Java's ICU —
 * about 4ms each. Every transaction row printed its amount twice (once on
 * screen, once in its accessibility label), and a fast scroll through
 * Activity spent most of its time here, scrolling into blank space.
 */
function numberFormat(minDigits: number, maxDigits: number): Intl.NumberFormat {
  const key = `${minDigits}-${maxDigits}`;
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat('en-NG', {
      minimumFractionDigits: minDigits,
      maximumFractionDigits: maxDigits,
    });
    formatters.set(key, fmt);
  }
  return fmt;
}

/**
 * Minor-unit digits for an ISO currency code — 2 for NGN, 0 for JPY. Unknown
 * or missing codes fall back to 2 rather than throwing on a stale profile.
 */
export function currencyFractionDigits(code?: string | null): number {
  if (!code) return 2;
  const cached = fractionDigitsByCode.get(code);
  if (cached !== undefined) return cached;
  let digits = 2;
  try {
    digits =
      new Intl.NumberFormat('en-NG', { style: 'currency', currency: code }).resolvedOptions()
        .maximumFractionDigits ?? 2;
  } catch {
    // An unrecognised code: keep the default.
  }
  fractionDigitsByCode.set(code, digits);
  return digits;
}

export interface MoneyParts {
  negative: boolean;
  /** Grouped whole units, e.g. "45,077". */
  whole: string;
  /** Minor units without the separator, e.g. "00"; empty when `decimals` is 0. */
  fraction: string;
}

/**
 * An amount split into the pieces a display figure styles separately — the
 * whole units large, the fraction small. The symbol is left to the caller:
 * it is per-account, and the app's own setting, not the locale's.
 */
export function moneyParts(value: number, decimals = 2): MoneyParts {
  const formatted = numberFormat(decimals, decimals).format(Math.abs(value));
  const [whole, fraction = ''] = formatted.split('.');
  // -0.001 rounds to "0.00", which must not print with a minus in front of it.
  const negative = value < 0 && /[1-9]/.test(formatted);
  return { negative, whole, fraction };
}

/**
 * Formats a number as a currency string.
 * Example: 1500 -> ₦1,500
 */
export function formatAmount(amount: number, symbol = '₦'): string {
  return `${symbol}${numberFormat(0, 3).format(amount)}`;
}

/**
 * Formats a number into a shorter currency representation (k/M).
 *
 * Trailing zeros are dropped — `20.00k` is two characters of nothing, and the
 * budget preset chips are narrow enough that it pushed them onto two lines.
 * Example: 1500000 -> ₦1.5M, 20000 -> ₦20k, 500 -> ₦500
 */
function trimZeros(value: number): string {
  // toFixed then back through Number: 20.0 -> "20", 1.50 -> "1.5", 248.5 -> "248.5".
  return String(Number(value.toFixed(1)));
}

export function formatAmountShort(amount: number, symbol = '₦'): string {
  if (amount >= 1_000_000) return `${symbol}${trimZeros(amount / 1_000_000)}M`;
  if (amount >= 1_000) return `${symbol}${trimZeros(amount / 1_000)}k`;
  return `${symbol}${trimZeros(amount)}`;
}

/**
 * Formats a raw numeric string from the amount input into a locale display string.
 * Returns '0' for empty / non-numeric input.
 * Example: "1500.5" → "1,500.5"
 */
export function formatDisplayAmount(raw: string): string {
  const num = parseFloat(raw);
  if (!raw || isNaN(num)) return '0';
  return numberFormat(0, 2).format(num);
}

/**
 * Returns a time-appropriate greeting string.
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Formats a date string into "Today", "Yesterday", or a short date.
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const d = date.toDateString();
  if (d === today.toDateString()) return 'Today';
  if (d === yesterday.toDateString()) return 'Yesterday';

  return DAY_MONTH.format(date);
}

// Built once, like the number formatters: a per-call toLocaleDateString with
// options is the same trip into ICU, and every Activity day header made one.
const DAY_MONTH = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short' });
const DAY_MONTH_YEAR = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const MONTH_YEAR = new Intl.DateTimeFormat('en-NG', { month: 'long', year: 'numeric' });

/**
 * A date with its year, for records that outlive the current one — when a debt
 * was taken on or cleared. Takes a `yyyy-MM-dd` key or a full ISO timestamp;
 * a bare key is read as a local date, not as UTC midnight.
 */
export function formatLongDate(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)))
    : new Date(value);
  return DAY_MONTH_YEAR.format(date);
}

/**
 * How far off a due date is, phrased forwards — the counterpart to
 * `formatDate`, which only ever looks back.
 *
 * Days are counted in calendar days, so something due at 1am tomorrow reads as
 * "Tomorrow" rather than "in 0 days". Past the coming week the relative phrasing
 * stops helping and the date itself is more use.
 */
export function formatDueIn(inDays: number, dateStr: string): string {
  if (inDays <= 0) return 'Today';
  if (inDays === 1) return 'Tomorrow';
  if (inDays <= 6) return `in ${inDays} days`;
  return DAY_MONTH.format(new Date(dateStr));
}

/**
 * Formats a HH:mm time string into a 12-hour AM/PM format.
 */
export function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, '0')} ${suffix}`;
}

/**
 * Formats a YYYY-MM string into a full Month Year string.
 */
export function formatMonthYear(monthStr: string): string {
  const [year, month] = monthStr.split('-').map(Number);
  const date = new Date(year, month - 1);
  return MONTH_YEAR.format(date);
}
