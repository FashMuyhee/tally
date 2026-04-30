/**
 * Formats a number as a currency string.
 * Example: 1500 -> ₦1,500
 */
export function formatAmount(amount: number, symbol = '₦'): string {
  return `${symbol}${amount.toLocaleString('en-NG')}`;
}

/**
 * Formats a number into a shorter currency representation (k/M).
 * Example: 1500000 -> ₦1.5M
 */
export function formatAmountShort(amount: number, symbol = '₦'): string {
  if (amount >= 1_000_000) return `${symbol}${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `${symbol}${(amount / 1_000).toFixed(2)}k`;
  return `${symbol}${amount.toFixed(2)}`;
}

/**
 * Formats a raw numeric string from the amount input into a locale display string.
 * Returns '0' for empty / non-numeric input.
 * Example: "1500.5" → "1,500.5"
 */
export function formatDisplayAmount(raw: string): string {
  const num = parseFloat(raw);
  if (!raw || isNaN(num)) return '0';
  return num.toLocaleString('en-NG', { maximumFractionDigits: 2 });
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

  return date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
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
  return date.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
}
