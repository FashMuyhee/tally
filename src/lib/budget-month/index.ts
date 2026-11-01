import { addMonths, differenceInCalendarMonths, format, parseISO } from 'date-fns';
import type { TransactionDoc } from '@/db/schema';

export function isBudgetMonth(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function transactionBudgetMonth(tx: { date: string; budgetMonth?: string | null }): string {
  return isBudgetMonth(tx.budgetMonth) ? tx.budgetMonth : tx.date.slice(0, 7);
}

// A salary assigned one month ahead keeps that relationship when it repeats.
export function occurrenceBudgetMonth(template: TransactionDoc, date: string): string | null {
  if (
    !isBudgetMonth(template.budgetMonth) ||
    !isAssignableBudgetMonth(template.date, template.budgetMonth)
  )
    return null;
  const offset = differenceInCalendarMonths(
    parseISO(`${template.budgetMonth}-01`),
    parseISO(`${template.date.slice(0, 7)}-01`),
  );
  return format(addMonths(parseISO(`${date.slice(0, 7)}-01`), offset), 'yyyy-MM');
}

export function nextBudgetMonth(date: string): string {
  return format(addMonths(parseISO(`${date.slice(0, 7)}-01`), 1), 'yyyy-MM');
}

export function isAssignableBudgetMonth(date: string, month: unknown): boolean {
  return (
    month == null ||
    (isBudgetMonth(month) && (month === date.slice(0, 7) || month === nextBudgetMonth(date)))
  );
}

export function assertBudgetMonthAssignment(date: string | undefined, month: unknown): void {
  if (month == null) return;
  if (!date || !isAssignableBudgetMonth(date, month)) {
    throw new Error('Choose the transaction month or the following month.');
  }
}

export function transactionsForBudgetMonth<T extends { date: string; budgetMonth?: string | null }>(
  transactions: T[],
  month: string,
): T[] {
  return transactions.filter((transaction) => transactionBudgetMonth(transaction) === month);
}
