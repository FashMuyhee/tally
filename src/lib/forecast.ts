import {
  addDays,
  addMonths,
  differenceInCalendarMonths,
  differenceInCalendarDays,
  endOfMonth,
  format,
  parseISO,
} from 'date-fns';
import { occurrenceId } from '@/db/queries';
import type { TransactionDoc } from '@/db/schema';
import { occurrenceBudgetMonth, transactionBudgetMonth } from './budget-month';
import { TransactionType } from './enums';
import {
  addPeriod,
  anchorDayOf,
  DATE_KEY,
  dueOccurrences,
  isRecurringPeriod,
  MAX_CATCH_UP,
  RecurringPeriod,
} from './recurrence';

/** How far ahead the dashboard looks. A month is what people budget in. */
export const FORECAST_DAYS = 30;

export interface UpcomingItem {
  /** The id the materialiser will write when this date arrives. */
  id: string;
  /** The template this occurrence comes from. */
  sourceId: string;
  merchant: string;
  amount: number;
  type: string;
  categoryId: string | null;
  date: string;
  budgetMonth?: string | null;
  period: RecurringPeriod;
  /** Whole days from now — 0 is today, 1 tomorrow. */
  inDays: number;
}

export interface Forecast {
  items: UpcomingItem[];
  /** Expenses falling due inside the window. */
  committed: number;
  /** Income expected inside the window. */
  expected: number;
  /** Expenses still to come before this month ends. */
  committedThisMonth: number;
}

const EMPTY: Forecast = { items: [], committed: 0, expected: 0, committedThisMonth: 0 };

function isTemplate(t: TransactionDoc): boolean {
  return !!t.isRecurring && isRecurringPeriod(t.recurringPeriod);
}

/**
 * What the account has already committed to, without writing anything.
 *
 * The recurring machinery already knows when the next occurrence falls; this
 * runs the same walk forward instead of backward, so the dashboard can say what
 * is owed before it happens. Nothing here touches Firestore — an occurrence
 * becomes a real transaction only when `materialiseRecurringTransactions` says
 * its date has arrived.
 */
export function forecastUpcoming(
  transactions: TransactionDoc[],
  days: number = FORECAST_DAYS,
  from: Date = new Date(),
): Forecast {
  const today = format(from, DATE_KEY);
  const horizon = format(addDays(from, days), DATE_KEY);
  const monthEnd = format(endOfMonth(from), DATE_KEY);

  const items: UpcomingItem[] = [];
  const existingIds = new Set(transactions.map((t) => t.id));

  for (const template of transactions.filter(isTemplate)) {
    const period = template.recurringPeriod as RecurringPeriod;
    const anchorDay = anchorDayOf(template.date);

    // Mirrors the materialiser: a series that has never run starts at the
    // occurrence after the original, because the original is the first one.
    let cursor = template.recurringNextDate ?? addPeriod(template.date, period, anchorDay);

    // A dormant series has a next date well in the past — the materialiser
    // catches those up in bounded batches. Step over them rather than letting
    // them fill the window with dates that have already gone.
    for (let i = 0; cursor < today && i < MAX_CATCH_UP; i++) {
      cursor = addPeriod(cursor, period, anchorDay);
    }
    if (cursor < today) continue;

    const { due } = dueOccurrences(cursor, period, horizon, anchorDay);

    for (const date of due) {
      const id = occurrenceId(template.id, date);
      if (existingIds.has(id)) continue;
      items.push({
        id,
        sourceId: template.id,
        merchant: template.merchant,
        amount: template.amount ?? 0,
        type: template.type,
        categoryId: template.categoryId,
        date,
        budgetMonth: occurrenceBudgetMonth(template, date),
        period,
        inDays: differenceInCalendarDays(parseISO(date), from),
      });
    }
  }

  if (items.length === 0) return EMPTY;

  items.sort((a, b) => a.date.localeCompare(b.date));

  let committed = 0;
  let expected = 0;
  let committedThisMonth = 0;

  for (const item of items) {
    if (item.type === TransactionType.Income) {
      expected += item.amount;
      continue;
    }
    committed += item.amount;
    if (transactionBudgetMonth(item) === monthEnd.slice(0, 7)) committedThisMonth += item.amount;
  }

  return { items, committed, expected, committedThisMonth };
}

export function forecastBudgetExpenses(
  transactions: TransactionDoc[],
  month: string,
  from: Date = new Date(),
): UpcomingItem[] {
  const monthStart = parseISO(`${month}-01`);
  let horizon = Math.max(0, differenceInCalendarDays(endOfMonth(monthStart), from));
  for (const template of transactions.filter(isTemplate)) {
    const offset = differenceInCalendarMonths(
      parseISO(`${transactionBudgetMonth(template)}-01`),
      parseISO(`${template.date.slice(0, 7)}-01`),
    );
    horizon = Math.max(
      horizon,
      differenceInCalendarDays(endOfMonth(addMonths(monthStart, -offset)), from),
    );
  }
  return forecastUpcoming(transactions, horizon, from).items.filter(
    (item) => item.type !== TransactionType.Income && transactionBudgetMonth(item) === month,
  );
}
