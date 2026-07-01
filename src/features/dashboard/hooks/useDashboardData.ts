import { useMemo } from 'react';
import { CategoryType, TransactionType } from '@/lib';
import {
  PRIVACY_BALANCE,
  PRIVACY_INCOME,
  PRIVACY_SPENT,
  PRIVACY_SAVED,
  PRIVACY_TOTAL_BUDGET,
  PRIVACY_BUDGET_USED,
  PRIVACY_BUDGET_REMAINING,
  PRIVACY_TOP_CATEGORIES,
  PRIVACY_TRANSACTIONS,
} from '@/lib/privacy-data';
import { useAppStore } from '@/stores';
import { useDataStore, useJoinedTransactions } from '@/stores/useDataStore';
import { format } from 'date-fns';

/** The well-known ID for the default Savings expense category. */
const SAVINGS_CATEGORY_ID = 'cat_savings';

export function useDashboardData() {
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);
  
  const categories = useDataStore((s) => s.categories);
  const allBudgets = useDataStore((s) => s.budgets);
  const isLoaded = useDataStore((s) => s.isLoaded);
  const transactions = useJoinedTransactions();

  const currentMonth = format(new Date(), 'yyyy-MM');

  const symbol = user?.currencySymbol ?? '₦';
  const name = user?.name ?? 'there';

  if (privacyMode) {
    return {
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
      topCategories: PRIVACY_TOP_CATEGORIES as any,
      recentTxs: PRIVACY_TRANSACTIONS.slice(0, 4) as any,
      budgets: [],
      loading: !isLoaded,
      error: null,
    };
  }

  // Filter transactions and budgets by current month for dashboard totals
  const currentMonthTxs = transactions.filter((t) => t.date.startsWith(currentMonth));
  const currentMonthBudgets = allBudgets.filter((b) => b.month === currentMonth);

  const totalIncome = currentMonthTxs
    .filter((t) => t.type === TransactionType.Income)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);
  const totalSpent = currentMonthTxs
    .filter((t) => t.type === TransactionType.Expense)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const totalBalance = totalIncome - totalSpent;

  const totalBudget = currentMonthBudgets.reduce((sum, b) => sum + (b.amount ?? 0), 0);
  
  const saved = currentMonthTxs
    .filter((t) => t.categoryId === SAVINGS_CATEGORY_ID)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const budgetUsed = totalBudget > 0 ? totalSpent / totalBudget : 0;
  const budgetRemaining = totalBudget - totalSpent;

  const spendingMap = currentMonthTxs.reduce(
    (acc, t) => {
      if (!t.categoryId) return acc;
      acc[t.categoryId] = (acc[t.categoryId] || 0) + (t.amount ?? 0);
      return acc;
    },
    {} as Record<string, number>,
  );

  const topCategories = categories
    .filter((c) => c.type === CategoryType.Expense)
    .map((cat) => {
      const spent = spendingMap[cat.id] ?? 0;
      // If we don't have a category specific budget, we just check against spending. 
      // A more robust check might match with actual budget items if required, 
      // but keeping it simple based on cat.budgetAmount for now.
      const budget = cat.budgetAmount ?? 1;
      return { ...cat, spent, pct: Math.min(spent / budget, 1) };
    })
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);

  const recentTxs = transactions.slice(0, 4);

  return {
    loading: !isLoaded,
    error: null,
    name,
    avatarSeed: user?.avatarSeed,
    symbol,
    totalBalance,
    totalIncome,
    totalSpent,
    totalBudget,
    saved,
    budgetUsed,
    budgetRemaining,
    topCategories,
    recentTxs,
    budgets: currentMonthBudgets,
  };
}
