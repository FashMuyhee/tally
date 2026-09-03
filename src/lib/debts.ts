import type { DebtDoc } from '@/db/schema';

/** Which way the money went. */
export enum DebtDirection {
  OwedToMe = 'owed_to_me',
  IOwe = 'i_owe',
}

export const DEBT_DIRECTION_LABELS: Record<DebtDirection, string> = {
  [DebtDirection.OwedToMe]: 'They owe me',
  [DebtDirection.IOwe]: 'I owe them',
};

/** Heading each side of the list sits under. */
export const DEBT_GROUP_LABELS: Record<DebtDirection, string> = {
  [DebtDirection.OwedToMe]: 'Owed to you',
  [DebtDirection.IOwe]: 'You owe',
};

export function isDebtDirection(value: string | null | undefined): value is DebtDirection {
  return value === DebtDirection.OwedToMe || value === DebtDirection.IOwe;
}

export interface DebtBalance {
  /** Sum of every repayment recorded. */
  paid: number;
  /** What is still outstanding. Never negative — an overpayment is not a debt. */
  outstanding: number;
  /** 0–1, for a progress bar. */
  progress: number;
  /** Cleared, either by repayments covering it or by being marked settled. */
  isSettled: boolean;
}

export function debtBalance(debt: DebtDoc): DebtBalance {
  const paid = (debt.payments ?? []).reduce((s, p) => s + (p.amount ?? 0), 0);
  const outstanding = Math.max(debt.amount - paid, 0);
  return {
    paid,
    outstanding,
    progress: debt.amount > 0 ? Math.min(paid / debt.amount, 1) : 0,
    // Marking it settled by hand wins: people forgive the last ₦200 of a debt
    // and it should not sit in the list forever waiting for an exact figure.
    isSettled: !!debt.settledAt || outstanding === 0,
  };
}

export interface DebtTotals {
  owedToMe: number;
  iOwe: number;
  /** Positive when more is owed to you than you owe. */
  net: number;
}

/** Outstanding totals across every unsettled debt. */
export function debtTotals(debts: DebtDoc[]): DebtTotals {
  let owedToMe = 0;
  let iOwe = 0;

  for (const debt of debts) {
    const { outstanding, isSettled } = debtBalance(debt);
    if (isSettled) continue;
    if (debt.direction === DebtDirection.OwedToMe) owedToMe += outstanding;
    else iOwe += outstanding;
  }

  return { owedToMe, iOwe, net: owedToMe - iOwe };
}

/**
 * Whether a debt is past the date it was due.
 *
 * A settled debt is never overdue, however late it was paid — the list is about
 * what still needs chasing.
 */
export function isOverdue(debt: DebtDoc, today: string): boolean {
  if (!debt.dueDate) return false;
  if (debtBalance(debt).isSettled) return false;
  return debt.dueDate < today;
}
