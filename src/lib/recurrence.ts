import { addMonths, addWeeks, addYears, format, getDaysInMonth, parseISO, setDate } from 'date-fns';

/** How often a recurring transaction repeats. */
export enum RecurringPeriod {
  Weekly = 'weekly',
  Biweekly = 'biweekly',
  Monthly = 'monthly',
  Yearly = 'yearly',
}

export const RECURRING_PERIOD_LABELS: Record<RecurringPeriod, string> = {
  [RecurringPeriod.Weekly]: 'Weekly',
  [RecurringPeriod.Biweekly]: 'Every 2 weeks',
  [RecurringPeriod.Monthly]: 'Monthly',
  [RecurringPeriod.Yearly]: 'Yearly',
};

/** Short forms for chips and detail rows, where the full label is too wide. */
export const RECURRING_PERIOD_SHORT: Record<RecurringPeriod, string> = {
  [RecurringPeriod.Weekly]: 'Weekly',
  [RecurringPeriod.Biweekly]: '2 weeks',
  [RecurringPeriod.Monthly]: 'Monthly',
  [RecurringPeriod.Yearly]: 'Yearly',
};

export const RECURRING_PERIODS = Object.values(RecurringPeriod);

export function isRecurringPeriod(value: string | null | undefined): value is RecurringPeriod {
  return !!value && (RECURRING_PERIODS as string[]).includes(value);
}

export const DATE_KEY = 'yyyy-MM-dd';
export const MONTH_KEY = 'yyyy-MM';

export function todayKey(): string {
  return format(new Date(), DATE_KEY);
}

export function monthKey(date: Date = new Date()): string {
  return format(date, MONTH_KEY);
}

/** "2026-09" → "2026-10". Month keys sort lexicographically, so `>` works on them. */
export function nextMonthKey(month: string): string {
  return format(addMonths(parseISO(`${month}-01`), 1), MONTH_KEY);
}

export function previousMonthKey(month: string): string {
  return format(addMonths(parseISO(`${month}-01`), -1), MONTH_KEY);
}

/**
 * Advances one date by one period.
 *
 * `anchorDay` is the day-of-month the series started on. Without it a monthly
 * series that starts on the 31st lands on the 28th in February and then stays
 * there for the rest of the year; re-anchoring each month pulls it back to the
 * 31st (or that month's last day) as the user intended.
 */
export function addPeriod(dateKey: string, period: RecurringPeriod, anchorDay?: number): string {
  const date = parseISO(dateKey);

  switch (period) {
    case RecurringPeriod.Weekly:
      return format(addWeeks(date, 1), DATE_KEY);
    case RecurringPeriod.Biweekly:
      return format(addWeeks(date, 2), DATE_KEY);
    case RecurringPeriod.Yearly:
      return format(addYears(date, 1), DATE_KEY);
    case RecurringPeriod.Monthly: {
      const moved = addMonths(date, 1);
      if (!anchorDay) return format(moved, DATE_KEY);
      return format(setDate(moved, Math.min(anchorDay, getDaysInMonth(moved))), DATE_KEY);
    }
  }
}

/**
 * A recurring series that has been dormant for a long time should not write
 * hundreds of documents in one go. Whatever is left over is picked up on the
 * next run, so nothing is lost — it just arrives in batches.
 */
export const MAX_CATCH_UP = 60;

/**
 * Every occurrence from `startKey` up to and including `untilKey`.
 *
 * `startKey` is the first date that has not been created yet, so it is
 * included. Returns the dates plus the next one still in the future, which is
 * what gets stored back on the template.
 */
export function dueOccurrences(
  startKey: string,
  period: RecurringPeriod,
  untilKey: string,
  anchorDay?: number,
): { due: string[]; nextDate: string } {
  const due: string[] = [];
  let cursor = startKey;

  while (cursor <= untilKey && due.length < MAX_CATCH_UP) {
    due.push(cursor);
    cursor = addPeriod(cursor, period, anchorDay);
  }

  return { due, nextDate: cursor };
}

/** Day-of-month a series is anchored to, from its original date. */
export function anchorDayOf(dateKey: string): number {
  return parseISO(dateKey).getDate();
}
