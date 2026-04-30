import { useEffect, useState } from 'react';
import { getBudgets, BudgetWithCategory, getTransactions, TransactionWithCategory, getCategories } from '@/db/queries';
import { CategoryType, TransactionType } from '@/lib';

/** The well-known ID for the default Savings expense category. */
const SAVINGS_CATEGORY_ID = 'cat_savings';
import { useAppStore } from '@/stores';
import { Category } from '@/db/schema';
import { format } from 'date-fns';

export function useDashboardData() {
  const user = useAppStore((s) => s.user);
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);

  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [budgets, setBudgets] = useState<BudgetWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const currentMonth = format(new Date(), 'yyyy-MM');

  useEffect(() => {
    getTransactions().then(setTransactions);
    getBudgets(currentMonth).then(setBudgets);
    getCategories().then(setCategories);
  }, [lastMutationAt]);

  const name = user?.name ?? 'there';
  const symbol = user?.currencySymbol ?? '₦';

  const totalIncome = transactions
    .filter((t) => t.type === TransactionType.Income)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);
  const totalSpent = transactions
    .filter((t) => t.type === TransactionType.Expense)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const totalBalance = totalIncome - totalSpent;

  const totalBudget = budgets.reduce((sum, b) => sum + (b.amount ?? 0), 0);
  const saved = transactions
    .filter((t) => t.categoryId === SAVINGS_CATEGORY_ID)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const budgetUsed = totalBudget > 0 ? totalSpent / totalBudget : 0;
  const budgetRemaining = totalBudget - totalSpent;

  const spendingMap = transactions.reduce((acc, t) => {
    if (!t.categoryId) return acc;

    acc[t.categoryId] = (acc[t.categoryId] || 0) + (t.amount ?? 0);
    return acc;
  }, {} as Record<string, number>);

  const topCategories = categories
    .filter((c) => c.type === CategoryType.Expense)
    .map((cat) => {
      const spent = spendingMap[cat.id] ?? 0;
      const budget = cat.budgetAmount ?? 1;

      return {
        ...cat,
        spent,
        pct: Math.min(spent / budget, 1),
      };
    })
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);

  const recentTxs = transactions.slice(0, 4);

  return {
    name,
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
    budgets,
  };
}
