import { useMemo } from 'react';
import { CategoryType, createBudgetResolver, TransactionType } from '@/lib';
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
  const txsLoaded = useDataStore((s) => s.loaded.transactions);
  const transactions = useJoinedTransactions();

  const currentMonth = format(new Date(), 'yyyy-MM');

  // One memoised pass over the month's transactions. Previously every one of
  // these derivations re-ran on each render of the dashboard, which stays
  // mounted for the whole session.
  const derived = useMemo(() => {
    const currentMonthTxs = transactions.filter((t) => t.date.startsWith(currentMonth));
    const currentMonthBudgets = allBudgets.filter((b) => b.month === currentMonth);

    let totalIncome = 0;
    let totalSpent = 0;
    let saved = 0;
    const spendingMap: Record<string, number> = {};

    for (const t of currentMonthTxs) {
      const amount = t.amount ?? 0;
      if (t.type === TransactionType.Income) totalIncome += amount;
      if (t.type === TransactionType.Expense) totalSpent += amount;
      if (t.categoryId === SAVINGS_CATEGORY_ID) saved += amount;
      if (t.categoryId) spendingMap[t.categoryId] = (spendingMap[t.categoryId] ?? 0) + amount;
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

    // cat.budgetAmount is a denormalised copy that only the category editor writes;
    // budgets created from the budget screen never update it. Prefer this month's
    // actual budget document and fall back to the category field.
    const budgetByCategory = new Map(
      currentMonthBudgets.map((b) => [b.categoryId, limitByBudget.get(b.id) ?? b.amount]),
    );

    const topCategories = categories
      .filter((c) => c.type === CategoryType.Expense)
      .map((cat) => {
        const spent = spendingMap[cat.id] ?? 0;
        const budget = budgetByCategory.get(cat.id) ?? cat.budgetAmount ?? 0;
        // A category with no budget has nothing to measure against, so the bar stays
        // empty. Dividing by a 0 budget yielded NaN, which rendered as width "NaN%"
        // and painted a full bar — every seeded category looked maxed out at zero spend.
        const pct = budget > 0 ? Math.min(spent / budget, 1) : 0;
        return { ...cat, spent, pct };
      })
      // A category nobody has spent against is not a "top" category — listing the
      // seeded ones at zero made a new account look like it already had activity.
      .filter((cat) => cat.spent > 0)
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 3);

    return {
      totalBalance: totalIncome - totalSpent,
      totalIncome,
      totalSpent,
      totalBudget,
      saved,
      budgetUsed: totalBudget > 0 ? totalSpent / totalBudget : 0,
      budgetRemaining: totalBudget - totalSpent,
      topCategories,
      recentTxs: transactions.slice(0, 4),
      transactionCount: transactions.length,
      budgets: currentMonthBudgets,
    };
  }, [transactions, allBudgets, categories, currentMonth]);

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
    ...derived,
  };
}
