import { useEffect, useState } from 'react';
import { getBudgets, BudgetWithCategory, getTransactions, TransactionWithCategory } from '@/db/queries';
import { SAMPLE } from '@/lib';
import { useAppStore } from '@/stores';

export function useDashboardData() {
  const user = useAppStore((s) => s.user);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [budgets, setBudgets] = useState<BudgetWithCategory[]>([]);

  useEffect(() => {
    getTransactions().then(setTransactions);
    getBudgets('2025-04').then(setBudgets);
  }, []);

  const name = user?.name ?? SAMPLE.user.name;
  const symbol = user?.currencySymbol ?? '₦';

  const totalBalance = SAMPLE.balance;
  const totalIncome = SAMPLE.income;
  const totalSpent = SAMPLE.spent;
  const totalBudget = SAMPLE.budget;
  const saved = totalIncome - totalSpent;
  const budgetUsed = totalSpent / totalBudget;
  const budgetRemaining = totalBudget - totalSpent;

  const topCategories = SAMPLE.categories
    .filter((c) => c.type === 'expense')
    .slice(0, 3)
    .map((cat) => {
      const spent = transactions
        .filter((t) => t.categoryId === cat.id)
        .reduce((sum, t) => sum + (t.amount ?? 0), 0);
      return { ...cat, spent, pct: Math.min(spent / (cat.budget ?? 1), 1) };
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
