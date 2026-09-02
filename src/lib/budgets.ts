import type { BudgetDoc, TransactionDoc } from '@/db/schema';
import { TransactionType } from './enums';
import { previousMonthKey } from './recurrence';

/**
 * How far back a rollover chain is followed.
 *
 * Rollover compounds — three quiet months in a row should hand you all three
 * months' leftovers — but the chain has to stop somewhere, and a year of
 * carry-forward is already well past what anyone reasons about.
 */
const MAX_ROLLOVER_DEPTH = 12;

function key(categoryId: string | null, month: string) {
  return `${categoryId ?? ''}:${month}`;
}

export interface EffectiveBudget {
  /** The amount the user actually set for this month. */
  base: number;
  /** Unspent budget carried in from previous months. Never negative. */
  rollover: number;
  /** What the month is really allowed to spend — `base + rollover`. */
  total: number;
}

/**
 * One pass over the account's data, then O(1) lookups.
 *
 * Every screen that shows budget progress needs the same two things — spend per
 * category per month, and the rollover chain behind a budget. Computing them
 * per budget meant re-scanning every transaction a dozen times per render.
 */
export function createBudgetResolver(budgets: BudgetDoc[], transactions: TransactionDoc[]) {
  const budgetIndex = new Map(budgets.map((b) => [key(b.categoryId, b.month), b]));

  // Income never consumes a budget, so it is left out of the tally entirely.
  const spendIndex = new Map<string, number>();
  for (const t of transactions) {
    if (t.type === TransactionType.Income) continue;
    if (!t.date) continue;
    const k = key(t.categoryId, t.date.slice(0, 7));
    spendIndex.set(k, (spendIndex.get(k) ?? 0) + (t.amount ?? 0));
  }

  function spendFor(categoryId: string | null, month: string): number {
    return spendIndex.get(key(categoryId, month)) ?? 0;
  }

  /**
   * The spendable amount for a budget, including anything rolled over.
   *
   * Rollover is derived rather than stored: editing a transaction in a past
   * month has to change what carries forward, and a stored figure would go
   * stale the moment it did.
   *
   * Only leftovers carry — an overspend does not become next month's debt. The
   * toggle promises to "carry unspent amount", and quietly shrinking a budget
   * the user never touched is not what it says.
   */
  function effective(budget: BudgetDoc): EffectiveBudget {
    const base = budget.amount;
    if (!budget.rollOver) return { base, rollover: 0, total: base };

    // Walk back to the start of the chain, collecting oldest-first. The walk
    // stops at a month that does not itself roll over, because nothing carries
    // into that one — it is where the accumulation begins.
    const chain: BudgetDoc[] = [];
    let month = previousMonthKey(budget.month);

    for (let depth = 0; depth < MAX_ROLLOVER_DEPTH; depth++) {
      const previous = budgetIndex.get(key(budget.categoryId, month));
      if (!previous) break;

      chain.unshift(previous);
      if (!previous.rollOver) break;
      month = previousMonthKey(month);
    }

    // Then forward through it, so each month's leftover is carried into the
    // next. Accumulating during the backwards walk would add a later month's
    // leftover to an earlier month's budget.
    let carried = 0;
    for (const b of chain) {
      carried = Math.max(0, b.amount + carried - spendFor(b.categoryId, b.month));
    }

    return { base, rollover: carried, total: base + carried };
  }

  return { effective, spendFor };
}

/** Single-budget convenience wrapper. Prefer the resolver when looping. */
export function effectiveBudget(
  budget: BudgetDoc,
  budgets: BudgetDoc[],
  transactions: TransactionDoc[],
): EffectiveBudget {
  return createBudgetResolver(budgets, transactions).effective(budget);
}

export type BudgetAlertLevel = 'warning' | 'over';

export interface BudgetAlert {
  level: BudgetAlertLevel;
  categoryName: string;
  spent: number;
  limit: number;
  /** How far past the limit this transaction pushed the category. */
  overBy: number;
  remaining: number;
  pct: number;
}

/**
 * Whether a just-saved expense pushes its category to or past its alert
 * threshold.
 *
 * `excludeTransactionId` is always the saved transaction's own id. The snapshot
 * listener may or may not have delivered it by the time this runs, so it is
 * taken out of the tally either way and `amount` is added on top exactly once.
 * Returns null when there is nothing worth interrupting for.
 */
export function budgetAlertFor(args: {
  budgets: BudgetDoc[];
  transactions: TransactionDoc[];
  categoryName: string;
  categoryId: string | null;
  /** Date of the saved transaction, `yyyy-MM-dd`. */
  date: string;
  amount: number;
  type: string;
  excludeTransactionId: string;
}): BudgetAlert | null {
  const { budgets, transactions, categoryId, categoryName, date, amount, type } = args;

  if (type === TransactionType.Income) return null;

  const month = date.slice(0, 7);
  const budget = budgets.find((b) => b.categoryId === categoryId && b.month === month);
  if (!budget) return null;

  const others = transactions.filter((t) => t.id !== args.excludeTransactionId);
  const resolver = createBudgetResolver(budgets, others);

  const { total: limit } = resolver.effective(budget);
  if (limit <= 0) return null;

  const spent = resolver.spendFor(categoryId, month) + amount;
  const pct = spent / limit;
  const threshold = budget.alertThreshold ?? 0.8;

  if (spent > limit) {
    return { level: 'over', categoryName, spent, limit, overBy: spent - limit, remaining: 0, pct };
  }

  if (pct >= threshold) {
    return {
      level: 'warning',
      categoryName,
      spent,
      limit,
      overBy: 0,
      remaining: limit - spent,
      pct,
    };
  }

  return null;
}
