import { format } from 'date-fns';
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
  const [loading, setLoading] = useState(true);
  const authUser = useAppStore((s) => s.authUser);

  useEffect(() => {
    if (!id || !authUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([getBudget(authUser.uid, id), getTransactions(authUser.uid)]).then(([b, txs]) => {
      setBudget(b);
      setTransactions(txs);
      setLoading(false);
    });
  }, [id, authUser?.uid]);

  const currentMonth = format(new Date(), 'yyyy-MM');
  const catTxs = budget
    ? transactions.filter(
        (t) => t.categoryId === budget.categoryId && t.date?.startsWith(currentMonth),
      )
    : [];
  const spent = catTxs.reduce((s, t) => s + (t.amount ?? 0), 0);
  const remaining = budget ? budget.amount - spent : 0;
  const pct = budget ? Math.min(spent / budget.amount, 1) : 0;
  const daysLeft = 3;
  const dailyAvg = spent / (30 - daysLeft);
  const forecast = dailyAvg * 30;

  return { budget, catTxs, spent, remaining, pct, daysLeft, dailyAvg, forecast, loading };
}
