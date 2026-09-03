import { useMemo } from 'react';
import { createBudgetResolver, TransactionType } from '@/lib';
import {
  PRIVACY_BALANCE,
  PRIVACY_INCOME,
  PRIVACY_SPENT,
  PRIVACY_SAVED,
  PRIVACY_TOTAL_BUDGET,
  PRIVACY_BUDGET_USED,
  PRIVACY_BUDGET_REMAINING,
  PRIVACY_TRANSACTIONS,
} from '@/lib/privacy-data';
import { useAppStore } from '@/stores';
import { useDataStore, useJoinedTransactions } from '@/stores/useDataStore';
import { format, getDate, getDaysInMonth } from 'date-fns';

/** The well-known ID for the default Savings expense category. */
const SAVINGS_CATEGORY_ID = 'cat_savings';

/**
 * What is left to spend, per day, for the rest of the month.
 *
 * The figure the dashboard leads on: it is actionable in a way a running
 * balance is not, and it changes every day, which gives the screen a reason to
 * be opened. An overspent month has nothing safe left, so it floors at zero
 * rather than reporting a negative allowance.
 *
 * Rounded down to whole units — a division lands on ₦267.857142, which is both
 * unreadable and, at three decimal places, more precision than the number
 * deserves. Down rather than nearest, so the figure never says more is safe to
 * spend than actually is.
 */
function safeToSpendPerDay(remaining: number, daysLeft: number): number {
  if (remaining <= 0 || daysLeft <= 0) return 0;
  return Math.floor(remaining / daysLeft);
}

export function useDashboardData() {
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);

  const allBudgets = useDataStore((s) => s.budgets);
  const txsLoaded = useDataStore((s) => s.loaded.transactions);
  const transactions = useJoinedTransactions();

  const currentMonth = format(new Date(), 'yyyy-MM');

  // Date-only, so cheap enough to sit outside the memo — and both the real and
  // the privacy branch need them.
  const now = new Date();
  const daysInMonth = getDaysInMonth(now);
  const dayOfMonth = getDate(now);
  /** Today counts: money can still be spent today. */
  const daysLeft = daysInMonth - dayOfMonth + 1;
  /** How much of the month has gone, for the pace bar to measure spend against. */
  const monthElapsed = dayOfMonth / daysInMonth;

  // One memoised pass over the month's transactions. Previously every one of
  // these derivations re-ran on each render of the dashboard, which stays
  // mounted for the whole session.
  const derived = useMemo(() => {
    const currentMonthTxs = transactions.filter((t) => t.date.startsWith(currentMonth));
    const currentMonthBudgets = allBudgets.filter((b) => b.month === currentMonth);

    let totalIncome = 0;
    let totalSpent = 0;
    let saved = 0;

    for (const t of currentMonthTxs) {
      const amount = t.amount ?? 0;
      if (t.type === TransactionType.Income) totalIncome += amount;
      if (t.type === TransactionType.Expense) totalSpent += amount;
      if (t.categoryId === SAVINGS_CATEGORY_ID) saved += amount;
    }

    // Rollover counts toward what the month is allowed to spend, so the header
    // figure has to match what the budget screens show.
    const resolver = createBudgetResolver(allBudgets, transactions);
    const limitByBudget = new Map(
      currentMonthBudgets.map((b) => [b.id, resolver.effective(b).total]),
    );
    const totalBudget = currentMonthBudgets.reduce(
      (sum, b) => sum + (limitByBudget.get(b.id) ?? b.amount ?? 0),
      0,
    );

    return {
      totalBalance: totalIncome - totalSpent,
      totalIncome,
      totalSpent,
      totalBudget,
      saved,
      budgetUsed: totalBudget > 0 ? totalSpent / totalBudget : 0,
      budgetRemaining: totalBudget - totalSpent,
      recentTxs: transactions.slice(0, 3),
      transactionCount: transactions.length,
      budgets: currentMonthBudgets,
    };
  }, [transactions, allBudgets, currentMonth]);

  const symbol = user?.currencySymbol ?? '₦';
  const name = user?.name ?? 'there';

  const pace = { daysInMonth, daysLeft, monthElapsed };

  if (privacyMode) {
    return {
      ...pace,
      safeToSpend: safeToSpendPerDay(PRIVACY_BUDGET_REMAINING, daysLeft),
      name,
      avatarSeed: user?.avatarSeed,
      symbol,
      totalBalance: PRIVACY_BALANCE,
      totalIncome: PRIVACY_INCOME,
      totalSpent: PRIVACY_SPENT,
      totalBudget: PRIVACY_TOTAL_BUDGET,
      saved: PRIVACY_SAVED,
      budgetUsed: PRIVACY_BUDGET_USED,
      budgetRemaining: PRIVACY_BUDGET_REMAINING,
      recentTxs: PRIVACY_TRANSACTIONS.slice(0, 3) as any,
      // Non-zero so privacy mode never drops into the first-run state and
      // reveals that the real account is empty.
      transactionCount: PRIVACY_TRANSACTIONS.length,
      budgets: [],
      loading: !txsLoaded,
      error: null,
    };
  }

  return {
    loading: !txsLoaded,
    error: null,
    name,
    avatarSeed: user?.avatarSeed,
    symbol,
    ...pace,
    safeToSpend: safeToSpendPerDay(derived.budgetRemaining, daysLeft),
    ...derived,
  };
}
