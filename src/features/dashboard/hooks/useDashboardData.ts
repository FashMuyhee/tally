import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import {
  createBudgetResolver,
  transactionsForBudgetMonth,
  flowTotals,
  TransactionType,
} from '@/lib';
import {
  PRIVACY_BALANCE,
  PRIVACY_INCOME,
  PRIVACY_SPENT,
  PRIVACY_SAVED,
  PRIVACY_TOTAL_BUDGET,
  PRIVACY_BUDGET_USED,
  PRIVACY_BUDGET_REMAINING,
  PRIVACY_CAT_SEGMENTS,
  PRIVACY_TRANSACTIONS,
} from '@/lib/privacy-data';
import { useAppStore } from '@/stores';
import { useDataStore, useJoinedTransactions } from '@/stores/useDataStore';
import { format, getDate, getDaysInMonth, subMonths } from 'date-fns';

/** The well-known ID for the default Savings expense category. */
const SAVINGS_CATEGORY_ID = 'cat_savings';

const RECENT_LIMIT = 5;

/** A category's share of this month's spending, for "where it went". */
export interface CategorySpend {
  /** Null for uncategorised spend and privacy decoys — nothing to open. */
  id: string | null;
  name: string;
  color: string;
  amount: number;
}

/** The same stretch of last month — the 1st up to today's date. */
export interface MonthToDate {
  income: number;
  spent: number;
}

/**
 * What is left to spend, per day, for the rest of the month.
 *
 * Actionable in a way a running balance is not, and it changes every day,
 * which gives the screen a reason to be opened. An overspent month has nothing
 * safe left, so it floors at zero rather than reporting a negative allowance.
 *
 * Rounded down to whole units — a division lands on ₦267.857142, which is both
 * unreadable and more precision than the number deserves. Down rather than
 * nearest, so the figure never says more is safe to spend than actually is.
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

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(
      () => setNow(new Date()),
      Math.max(0, midnight.getTime() - Date.now()) + 100,
    );
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [now]);
  const currentMonth = format(now, 'yyyy-MM');
  const previousMonth = format(subMonths(now, 1), 'yyyy-MM');
  const daysInMonth = getDaysInMonth(now);
  const dayOfMonth = getDate(now);
  /** Today counts: money can still be spent today. */
  const daysLeft = daysInMonth - dayOfMonth + 1;
  /** How much of the month has gone, for the pace marker to measure spend against. */
  const monthElapsed = dayOfMonth / daysInMonth;
  const monthLabel = format(now, 'MMMM');
  const lastMonthLabel = format(subMonths(now, 1), 'MMMM');

  // One memoised pass over the ledger. The dashboard stays mounted for the
  // whole session, so nothing here may re-run on an unrelated render.
  const derived = useMemo(() => {
    const currentMonthBudgets = allBudgets.filter((b) => b.month === currentMonth);

    const assigned = transactionsForBudgetMonth(transactions, currentMonth);
    const previousAssigned = transactionsForBudgetMonth(transactions, previousMonth);
    const {
      received: totalIncome,
      spent: totalSpent,
      incomeCount,
      expenseCount,
    } = flowTotals(assigned);
    const earlyCount = assigned.filter((t) => t.date.slice(0, 7) < currentMonth).length;
    const currentDatedSpent = flowTotals(
      assigned.filter((t) => t.date.startsWith(currentMonth)),
    ).spent;
    const saved = assigned
      .filter((t) => t.categoryId === SAVINGS_CATEGORY_ID)
      .reduce((sum, t) => sum + t.amount, 0);
    const previousDate = new Date(`${previousMonth}-01T12:00:00`);
    const cutoff = format(
      new Date(
        previousDate.getFullYear(),
        previousDate.getMonth(),
        Math.min(dayOfMonth, getDaysInMonth(previousDate)),
      ),
      'yyyy-MM-dd',
    );
    const previousFlow = flowTotals(previousAssigned.filter((t) => t.date <= cutoff));
    const byCategory = new Map<string | null, CategorySpend>();
    for (const t of assigned) {
      if (t.type !== TransactionType.Expense) continue;
      const entry = byCategory.get(t.categoryId);
      if (entry) entry.amount += t.amount;
      else
        byCategory.set(t.categoryId, {
          id: t.categoryId,
          name: t.categoryName ?? 'Uncategorised',
          color: t.categoryColor ?? '#B0B0B0',
          amount: t.amount,
        });
    }

    // Rollover counts toward what the month is allowed to spend, so the header
    // figure has to match what the budget screens show.
    const resolver = createBudgetResolver(allBudgets, transactions);
    let totalBudget = 0;
    let budgetSpent = 0;
    const overBudgetNames: string[] = [];
    for (const b of currentMonthBudgets) {
      const limit = resolver.effective(b).total ?? b.amount ?? 0;
      totalBudget += limit;
      const spend = resolver.spendFor(b.categoryId, currentMonth);
      budgetSpent += spend;
      if (spend > limit)
        overBudgetNames.push(
          transactions.find((t) => t.categoryId === b.categoryId)?.categoryName ?? 'Category',
        );
    }

    return {
      earlyCount,
      currentDatedSpent,
      totalBalance: totalIncome - totalSpent,
      totalIncome,
      totalSpent,
      totalBudget,
      saved,
      incomeCount,
      expenseCount,
      budgetSpent,
      budgetUsed: totalBudget > 0 ? budgetSpent / totalBudget : 0,
      budgetRemaining: totalBudget - budgetSpent,
      budgetCount: currentMonthBudgets.length,
      overBudgetNames,
      topCategories: [...byCategory.values()].sort((a, b) => b.amount - a.amount),
      lastMonthToDate:
        previousAssigned.length > 0
          ? ({ income: previousFlow.received, spent: previousFlow.spent } as MonthToDate)
          : null,
      recentTxs: transactions.slice(0, RECENT_LIMIT),
      transactionCount: transactions.length,
      budgets: currentMonthBudgets,
    };
  }, [transactions, allBudgets, currentMonth, previousMonth, dayOfMonth]);

  const symbol = user?.currencySymbol ?? '₦';
  const currency = user?.currency ?? 'NGN';
  const name = user?.name ?? 'there';

  const calendar = {
    daysInMonth,
    daysLeft,
    dayOfMonth,
    monthElapsed,
    monthLabel,
    lastMonthLabel,
  };

  if (privacyMode) {
    const decoyTxs: readonly any[] = PRIVACY_TRANSACTIONS;
    return {
      ...calendar,
      safeToSpend: safeToSpendPerDay(PRIVACY_BUDGET_REMAINING, daysLeft),
      name,
      avatarSeed: user?.avatarSeed,
      symbol,
      currency,
      earlyCount: 0,
      currentDatedSpent: PRIVACY_SPENT,
      totalBalance: PRIVACY_BALANCE,
      totalIncome: PRIVACY_INCOME,
      totalSpent: PRIVACY_SPENT,
      totalBudget: PRIVACY_TOTAL_BUDGET,
      saved: PRIVACY_SAVED,
      incomeCount: decoyTxs.filter((t) => t.type === TransactionType.Income).length,
      expenseCount: decoyTxs.filter((t) => t.type === TransactionType.Expense).length,
      budgetSpent: PRIVACY_TOTAL_BUDGET * PRIVACY_BUDGET_USED,
      budgetUsed: PRIVACY_BUDGET_USED,
      budgetRemaining: PRIVACY_BUDGET_REMAINING,
      budgetCount: 4,
      overBudgetNames: [] as string[],
      topCategories: PRIVACY_CAT_SEGMENTS.map((s) => ({
        id: null,
        name: s.name,
        color: s.color,
        amount: s.value,
      })) as CategorySpend[],
      lastMonthToDate: {
        income: PRIVACY_INCOME,
        spent: Math.round(PRIVACY_SPENT * 1.14),
      } as MonthToDate | null,
      recentTxs: decoyTxs.slice(0, RECENT_LIMIT),
      // Non-zero so privacy mode never drops into the first-run state and
      // reveals that the real account is empty.
      transactionCount: decoyTxs.length,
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
    currency,
    ...calendar,
    safeToSpend: safeToSpendPerDay(
      Math.min(derived.budgetRemaining, derived.totalBalance),
      daysLeft,
    ),
    ...derived,
  };
}
