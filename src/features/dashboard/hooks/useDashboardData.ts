import { useEffect, useState } from 'react';
import { getBudgets, BudgetWithCategory, getTransactions, TransactionWithCategory, getCategories } from '@/db/queries';
import { CategoryType, TransactionType } from '@/lib';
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
    .filter((t) => t.type === TransactionType.Savings)
    .reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const budgetUsed = totalBudget > 0 ? totalSpent / totalBudget : 0;
  const budgetRemaining = totalBudget - totalSpent;

  const topCategories = categories
    .filter((c) => c.type === CategoryType.Expense)
    .slice(0, 3)
    .map((cat) => {
      const spent = transactions
        .filter((t) => t.categoryId === cat.id)
        .reduce((sum, t) => sum + (t.amount ?? 0), 0);
      const budget = cat.budgetAmount ?? 1;
      return { ...cat, spent, pct: Math.min(spent / budget, 1) };
    });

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
