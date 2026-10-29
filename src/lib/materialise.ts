import { occurrenceBudgetMonth } from './budget-month';
import type { BudgetDoc, TransactionDoc } from '@/db/schema';
import {
  commitRecurringOccurrences,
  commitRepeatedBudgets,
  occurrenceId,
  repeatedBudgetId,
} from '@/db/queries';
import {
  anchorDayOf,
  addPeriod,
  dueOccurrences,
  isRecurringPeriod,
  monthKey,
  nextMonthKey,
  todayKey,
} from './recurrence';

/**
 * Turning a recurring template into real transactions, and a repeating budget
 * into next month's budget.
 *
 * Both run on launch and on every foreground. Both are idempotent — the ids
 * they write are derived from the template and the date, so running twice, or
 * on two devices at once, produces the same documents rather than duplicates.
 */

/** A template is the transaction the user created; generated rows are not templates. */
function isTemplate(tx: TransactionDoc) {
  return tx.isRecurring && isRecurringPeriod(tx.recurringPeriod) && !tx.recurringSourceId;
}

/**
 * Creates every occurrence a recurring transaction owes up to today.
 *
 * The generated rows are ordinary transactions — `isRecurring` is false on
 * them, so they never spawn series of their own, and deleting one does not stop
 * the series.
 */
export async function materialiseRecurringTransactions(
  uid: string,
  transactions: TransactionDoc[],
): Promise<number> {
  const today = todayKey();
  const existingIds = new Set(transactions.map((t) => t.id));
  let created = 0;

  for (const template of transactions.filter(isTemplate)) {
    const period = template.recurringPeriod as Parameters<typeof addPeriod>[1];
    const anchorDay = anchorDayOf(template.date);

    // A series that has never run starts at the occurrence after the original
    // transaction — the original is itself the first one.
    const start = template.recurringNextDate ?? addPeriod(template.date, period, anchorDay);
    const { due, nextDate } = dueOccurrences(start, period, today, anchorDay);

    if (due.length === 0) {
      // Still worth storing the next date the first time, so later runs do not
      // recompute it from the original date every launch.
      if (!template.recurringNextDate) {
        await commitRecurringOccurrences(uid, template.id, [], nextDate);
      }
      continue;
    }

    const records: TransactionDoc[] = [];
    for (const date of due) {
      const id = occurrenceId(template.id, date);
      if (existingIds.has(id)) continue;

      records.push({
        ...template,
        id,
        date,
        budgetMonth: occurrenceBudgetMonth(template, date),
        isRecurring: false,
        recurringPeriod: null,
        recurringNextDate: null,
        recurringSourceId: template.id,
        // Receipts belong to the original purchase, not to every repeat of it.
        receipts: [],
        createdAt: new Date().toISOString(),
      });
    }

    await commitRecurringOccurrences(uid, template.id, records, nextDate);
    created += records.length;
  }

  return created;
}

/**
 * Rolls a repeating budget forward into every month it has missed, up to the
 * current one.
 *
 * Only the newest budget per category is considered, so editing this month's
 * amount is what next month inherits. The rollover carried on top is derived at
 * read time and deliberately not baked into the amount written here.
 */
export async function materialiseRepeatingBudgets(
  uid: string,
  budgets: BudgetDoc[],
): Promise<number> {
  const current = monthKey();
  const taken = new Set(budgets.map((b) => `${b.categoryId ?? ''}:${b.month}`));

  const newest = new Map<string, BudgetDoc>();
  for (const budget of budgets) {
    const key = budget.categoryId ?? '';
    const seen = newest.get(key);
    if (!seen || budget.month > seen.month) newest.set(key, budget);
  }

  const records: BudgetDoc[] = [];

  for (const budget of newest.values()) {
    if (!budget.repeatMonthly) continue;

    let month = nextMonthKey(budget.month);
    // 24 covers two dormant years; anything older is picked up next launch.
    for (let guard = 0; month <= current && guard < 24; guard++) {
      const key = `${budget.categoryId ?? ''}:${month}`;
      if (!taken.has(key)) {
        taken.add(key);
        records.push({
          ...budget,
          id: repeatedBudgetId(budget.categoryId, month),
          month,
          createdAt: new Date().toISOString(),
        });
      }
      month = nextMonthKey(month);
    }
  }

  if (records.length === 0) return 0;

  await commitRepeatedBudgets(uid, records);
  return records.length;
}
