import { useMemo } from 'react';
import type { DebtDoc } from '@/db/schema';
import { debtBalance, DebtDirection, debtTotals, isOverdue, todayKey } from '@/lib';
import { useAppStore } from '@/stores';
import { useDataStore } from '@/stores/useDataStore';

export interface DebtRow extends DebtDoc {
  outstanding: number;
  paid: number;
  progress: number;
  isSettled: boolean;
  overdue: boolean;
}

/**
 * The two sides of the ledger, plus what has already been cleared.
 *
 * Settled debts are kept rather than hidden: "did Tunde ever pay me back" is a
 * question people ask months later, and deleting the record to mean "yes" loses
 * the answer.
 */
export function useDebtList() {
  const debts = useDataStore((s) => s.debts);
  const loaded = useDataStore((s) => s.loaded.debts);
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  const { owed, owing, settled, totals } = useMemo(() => {
    const today = todayKey();

    const rows: DebtRow[] = debts.map((d) => {
      const balance = debtBalance(d);
      return { ...d, ...balance, overdue: isOverdue(d, today) };
    });

    // Overdue first, then by due date, then newest — what needs chasing rises.
    const sort = (a: DebtRow, b: DebtRow) => {
      if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    };

    const open = rows.filter((r) => !r.isSettled);

    return {
      owed: open.filter((r) => r.direction === DebtDirection.OwedToMe).sort(sort),
      owing: open.filter((r) => r.direction === DebtDirection.IOwe).sort(sort),
      settled: rows
        .filter((r) => r.isSettled)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      totals: debtTotals(debts),
    };
  }, [debts]);

  return {
    owed,
    owing,
    settled,
    totals,
    symbol,
    hasAny: debts.length > 0,
    loading: !loaded,
  };
}
