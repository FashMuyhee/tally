import { useEffect, useState } from 'react';
import {
  getBudgets,
  BudgetWithCategory,
  getTransactions,
  TransactionWithCategory,
  getCategories,
} from '@/db/queries';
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
import { Category } from '@/db/schema';
import { format } from 'date-fns';

/** The well-known ID for the default Savings expense category. */
const SAVINGS_CATEGORY_ID = 'cat_savings';

export function useDashboardData() {
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const authUser = useAppStore((s) => s.authUser);

  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [budgets, setBudgets] = useState<BudgetWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentMonth = format(new Date(), 'yyyy-MM');

  useEffect(() => {
    if (!authUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    Promise.all([
      getTransactions(authUser.uid),
      getBudgets(authUser.uid, currentMonth),
      getCategories(authUser.uid),
    ])
      .then(([txs, budgets_, cats]) => {
        setTransactions(txs);
        setBudgets(budgets_);
        setCategories(cats);
        setLoading(false);
      })
      .catch((err) => {
        setError(err?.message ?? 'Failed to load data');
        setLoading(false);
      });
  }, [lastMutationAt, authUser?.uid, currentMonth]);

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
    };
  }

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

  const spendingMap = transactions.reduce(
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
      const budget = cat.budgetAmount ?? 1;
      return { ...cat, spent, pct: Math.min(spent / budget, 1) };
    })
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);

  const recentTxs = transactions.slice(0, 4);

  return {
    loading,
    error,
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
    budgets,
  };
}
