import { useEffect, useState } from 'react';
import {
  getBudget,
  BudgetWithCategory,
  getTransactions,
  TransactionWithCategory,
} from '@/db/queries';
import { useAppStore } from '@/stores';

export function useBudgetDetail(id: string | undefined) {
  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const authUser = useAppStore((s) => s.authUser);

  useEffect(() => {
    if (!id || !authUser) return;
    getBudget(authUser.uid, id).then(setBudget);
    getTransactions(authUser.uid).then(setTransactions);
  }, [id, authUser?.uid]);

  const catTxs = budget ? transactions.filter((t) => t.categoryId === budget.categoryId) : [];
  const spent = catTxs.reduce((s, t) => s + t.amount, 0);
  const remaining = budget ? budget.amount - spent : 0;
  const pct = budget ? Math.min(spent / budget.amount, 1) : 0;
  const daysLeft = 3;
  const dailyAvg = spent / (30 - daysLeft);
  const forecast = dailyAvg * 30;

  return { budget, catTxs, spent, remaining, pct, daysLeft, dailyAvg, forecast };
}
