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
  if (!isBudgetMonth(template.budgetMonth)) return null;
  const offset = differenceInCalendarMonths(
    parseISO(`${template.budgetMonth}-01`),
    parseISO(`${template.date.slice(0, 7)}-01`),
  );
  return format(addMonths(parseISO(`${date.slice(0, 7)}-01`), offset), 'yyyy-MM');
}
