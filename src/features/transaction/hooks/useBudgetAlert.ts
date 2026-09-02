import { useCallback } from 'react';
import { toast } from 'sonner-native';
import { budgetAlertFor, formatMoney, haptics } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';

/**
 * Announces a budget threshold the transaction just crossed.
 *
 * Called straight after the write, so the store has not caught up yet — the
 * saved amount is handed in and applied on top of what is already there, and
 * the edited row's old amount is taken back out.
 *
 * Returns true when it said something, so the caller can skip its own "saved"
 * toast rather than stacking two messages the user has to read in order.
 */
export function useBudgetAlert() {
  const symbol = useAppStore((s) => s.user?.currencySymbol);

  return useCallback(
    (args: {
      categoryId: string | null;
      categoryName: string;
      date: string;
      amount: number;
      type: string;
      excludeTransactionId: string;
    }): boolean => {
      const { budgets, transactions } = useDataStore.getState();
      const alert = budgetAlertFor({ budgets, transactions, ...args });
      if (!alert) return false;

      if (alert.level === 'over') {
        haptics.error();
        toast.error(
          `Saved — ${alert.categoryName} is over budget by ${formatMoney(alert.overBy, symbol)}`,
        );
      } else {
        haptics.warning();
        toast.warning(
          `Saved — ${Math.round(alert.pct * 100)}% of your ${alert.categoryName} budget used, ${formatMoney(alert.remaining, symbol)} left`,
        );
      }

      return true;
    },
    [symbol],
  );
}
