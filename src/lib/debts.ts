import type { DebtDoc, DebtPayment } from '@/db/schema';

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

/**
 * When a debt was cleared: the moment it was marked settled, or — for older
 * documents paid off before `settledAt` was written — the last repayment.
 */
export function debtSettledOn(debt: DebtDoc): string | null {
  if (!debtBalance(debt).isSettled) return null;
  if (debt.settledAt) return debt.settledAt;
  const dates = (debt.payments ?? []).map((p) => p.date).sort();
  return dates[dates.length - 1] ?? null;
}

/**
 * The write that reopens a settled debt.
 *
 * Clearing `settledAt` alone is not enough when repayments already cover the
 * amount — the balance would still work out to zero and the debt would stay
 * settled. Those repayments move to `archivedPayments`, which keeps them as
 * history but puts the full amount back on the books, as though nothing had
 * been repaid. A debt settled by hand with only part paid keeps its part
 * payments: those really did happen against what is still owed.
 */
export function reopenDebtPatch(debt: DebtDoc): {
  settledAt: null;
  reopenedAt: string;
  payments?: DebtPayment[];
  archivedPayments?: DebtPayment[];
} {
  const now = new Date().toISOString();
  const paid = (debt.payments ?? []).reduce((s, p) => s + (p.amount ?? 0), 0);
  if (paid < debt.amount) return { settledAt: null, reopenedAt: now };
  return {
    settledAt: null,
    reopenedAt: now,
    payments: [],
    archivedPayments: [...(debt.archivedPayments ?? []), ...(debt.payments ?? [])],
  };
}
