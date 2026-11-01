import type { BudgetDoc, TransactionDoc } from '@/db/schema';
import { transactionBudgetMonth, transactionsForBudgetMonth } from './budget-month';
import { TransactionType } from './enums';
import { previousMonthKey } from './recurrence';
import { flowTotals } from './totals';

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
    const k = key(t.categoryId, transactionBudgetMonth(t));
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

/**
 * What earlier months overspent their own income by, as a figure ≤ 0.
 *
 * A month that spends past its income is paid for out of the next month's
 * money, so leaving the shortfall behind overstates what is left. Only
 * shortfalls carry — a surplus may already be saved or spent off the books —
 * and they compound until a later month's net absorbs them. The chain starts
 * at the first month with any income, so months logged before income was
 * tracked cannot invent a deficit, and stops at the same depth as rollover.
 */
export function carriedShortfall(transactions: TransactionDoc[], month: string): number {
  const months: string[] = [];
  let cursor = month;
  for (let depth = 0; depth < MAX_ROLLOVER_DEPTH; depth++) {
    cursor = previousMonthKey(cursor);
    months.unshift(cursor);
  }

  const byMonth = new Map<string, TransactionDoc[]>();
  for (const t of transactions) {
    const assigned = transactionBudgetMonth(t);
    if (assigned < months[0] || assigned >= month) continue;
    byMonth.set(assigned, [...(byMonth.get(assigned) ?? []), t]);
  }

  let carried = 0;
  let started = false;
  for (const m of months) {
    const flow = flowTotals(byMonth.get(m) ?? []);
    started ||= flow.received > 0;
    if (!started) continue;
    carried = Math.min(0, Math.round((carried + flow.net) * 100) / 100);
  }
  return carried;
}

export function budgetMonthSummary(
  budgets: BudgetDoc[],
  transactions: TransactionDoc[],
  month: string,
) {
  const assigned = transactionsForBudgetMonth(transactions, month);
  const monthBudgets = budgets.filter((b) => b.month === month);
  const budgetedCategories = new Set(monthBudgets.map((b) => b.categoryId));
  const resolver = createBudgetResolver(budgets, transactions);
  const totalBudget = monthBudgets.reduce((sum, b) => sum + resolver.effective(b).total, 0);
  const flow = flowTotals(assigned);
  const earlyFlow = flowTotals(assigned.filter((t) => t.date.slice(0, 7) < month));
  const unbudgetedSpent = flowTotals(
    assigned.filter((t) => !budgetedCategories.has(t.categoryId)),
  ).spent;
  const carried = carriedShortfall(transactions, month);

  return {
    flow,
    earlyFlow,
    carried,
    /** Assigned income less spending, after any shortfall carried in. */
    moneyLeft: Math.round((flow.net + carried) * 100) / 100,
    resolver,
    totalBudget,
    unbudgetedSpent,
    budgetRemaining: totalBudget - flow.spent,
    budgetUsed: totalBudget > 0 ? flow.spent / totalBudget : 0,
  };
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
  budgetMonth?: string | null;
  amount: number;
  type: string;
  excludeTransactionId: string;
}): BudgetAlert | null {
  const { budgets, transactions, categoryId, categoryName, date, amount, type } = args;

  if (type === TransactionType.Income) return null;

  const month = transactionBudgetMonth({ date, budgetMonth: args.budgetMonth });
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

export interface BudgetProjection {
  /** Actually spent so far this month. */
  spent: number;
  /** Recurring expenses in this category still due before the month ends. */
  committed: number;
  /** Ordinary day-to-day spend expected across the days still to come. */
  runRate: number;
  /** `spent + committed + runRate`. */
  projected: number;
  /** The per-day figure behind `runRate`. */
  dailyRate: number;
  /** A one-off large enough to distort the rate, held out of it. */
  excludedOutlier: number;
  /** False while too little of the month has passed to project anything. */
  reliable: boolean;
}

/**
 * A month's spend has to have enough days behind it before a projection of it
 * means anything. On the 1st there is one day of evidence.
 */
const PROJECTION_MIN_DAYS = 5;

/**
 * A single transaction worth more than this share of the month's ordinary
 * spend is a one-off, not a rate. Rent paid on the 1st should not imply rent
 * every day.
 */
const OUTLIER_SHARE = 0.5;

/**
 * What this category is heading for by month end.
 *
 * The old figure was `average daily spend × days in month`, which treats every
 * naira as though it repeats daily — one ₦100k rent payment on the 1st
 * projected a ₦3M month. This separates the three things that actually make up
 * the rest of a month:
 *
 * - what has already gone out, which is known;
 * - what is contractually still coming, which the recurring templates already
 *   say, so it is counted rather than extrapolated;
 * - and the ordinary day-to-day, which is the only part worth projecting —
 *   with a dominating one-off held out of the rate that drives it.
 */
export function projectBudgetSpend(args: {
  /** This category's expenses in this month. */
  monthTransactions: TransactionDoc[];
  /** Recurring expenses in this category still due before month end. */
  committed: number;
  daysElapsed: number;
  daysInMonth: number;
  rateMonth?: string;
}): BudgetProjection {
  const { monthTransactions, committed, daysElapsed, daysInMonth } = args;

  const expenses = monthTransactions.filter((t) => t.type !== TransactionType.Income);
  const spent = expenses.reduce((s, t) => s + (t.amount ?? 0), 0);

  // Anything the recurrence machinery produced is already accounted for by
  // `committed` going forward, so extrapolating it too would count it twice.
  const ordinary = expenses.filter(
    (t) =>
      !t.recurringSourceId &&
      !t.isRecurring &&
      (!args.rateMonth || t.date.startsWith(args.rateMonth)),
  );
  const ordinaryTotal = ordinary.reduce((s, t) => s + (t.amount ?? 0), 0);

  let rateBase = ordinaryTotal;
  let excludedOutlier = 0;

  if (ordinary.length >= 3) {
    const largest = Math.max(...ordinary.map((t) => t.amount ?? 0));
    if (ordinaryTotal > 0 && largest / ordinaryTotal > OUTLIER_SHARE) {
      excludedOutlier = largest;
      rateBase = ordinaryTotal - largest;
    }
  }

  const dailyRate = daysElapsed > 0 ? rateBase / daysElapsed : 0;
  const daysRemaining = Math.max(daysInMonth - daysElapsed, 0);
  const runRate = dailyRate * daysRemaining;

  return {
    spent,
    committed,
    runRate,
    projected: spent + committed + runRate,
    dailyRate,
    excludedOutlier,
    reliable: daysElapsed >= PROJECTION_MIN_DAYS,
  };
}
