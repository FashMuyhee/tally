import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import {
  getBudgets,
  getTransactions,
  BudgetWithCategory,
  TransactionWithCategory,
} from '@/db/queries';
import { useAppStore } from '@/stores';

/** Shape of a budget enriched with live spending data. */
export type BudgetWithSpend = BudgetWithCategory & {
  spent: number;
  pct: number;
  remaining: number;
  isOverBudget: boolean;
  isWarning: boolean;
};

export function useBudgetList() {
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const authUser = useAppStore((s) => s.authUser);
  const [budgets, setBudgets] = useState<BudgetWithCategory[]>([]);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const currentMonth = format(new Date(), 'yyyy-MM');

  useEffect(() => {
    if (!authUser) return;
    setLoading(true);
    Promise.all([getBudgets(authUser.uid, currentMonth), getTransactions(authUser.uid)]).then(([b, t]) => {
      setBudgets(b);
      setTransactions(t);
      setLoading(false);
    });
  }, [lastMutationAt, authUser?.uid]);

  const budgetsWithSpend = useMemo(
    () =>
      budgets.map((b) => {
        const spent = transactions
          .filter((t) => t.categoryId === b.categoryId && t.date?.startsWith(currentMonth))
          .reduce((s, t) => s + (t.amount ?? 0), 0);
        const pct = b.amount > 0 ? Math.min(spent / b.amount, 1) : 0;
        const remaining = b.amount - spent;
        const isOverBudget = spent > b.amount;
        const isWarning = !isOverBudget && pct >= (b.alertThreshold ?? 0.8);
        return { ...b, spent, pct, remaining, isOverBudget, isWarning };
      }),
    [budgets, transactions],
  );

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgetsWithSpend.reduce((s, b) => s + b.spent, 0);

  return { budgetsWithSpend, totalBudget, totalSpent, loading, currentMonth };
}
