import type { TransactionDoc } from '@/db/schema';
import { TransactionType } from './enums';
import { formatMoney } from './format';

export interface FlowTotals {
  /** Money out, as a positive figure. */
  spent: number;
  /** Money in, as a positive figure. */
  received: number;
  /** `received - spent` — what the set did to the balance. */
  net: number;
  expenseCount: number;
  incomeCount: number;
}

/** Cents, not floats: 0.1 + 0.2 must not print as 0.30000000000000004. */
function toCents(n: number) {
  return Math.round((Number(n) || 0) * 100);
}

/**
 * Splits a set of transactions into what went out and what came in.
 *
 * Summing `amount` across a mixed set is meaningless — amounts are stored
 * unsigned, so a ₦50k salary and a ₦50k rent payment would "total" ₦100k.
 * Every summary over a mixed list goes through here, so the figure beside a
 * list always agrees with the signed rows inside it.
 */
export function flowTotals(transactions: Pick<TransactionDoc, 'type' | 'amount'>[]): FlowTotals {
  let spent = 0;
  let received = 0;
  let expenseCount = 0;
  let incomeCount = 0;

  for (const t of transactions) {
    if (t.type === TransactionType.Income) {
      received += toCents(t.amount);
      incomeCount++;
    } else if (t.type === TransactionType.Expense) {
      spent += toCents(t.amount);
      expenseCount++;
    }
  }

  return {
    spent: spent / 100,
    received: received / 100,
    net: (received - spent) / 100,
    expenseCount,
    incomeCount,
  };
}

/**
 * A net figure read aloud. On screen a day that went out prints plain and one
 * that came out ahead gets a "+", which a screen reader cannot hear — so the
 * direction has to be said in words.
 */
export function spokenNet(net: number, symbol?: string): string {
  return `${formatMoney(Math.abs(net), symbol)} ${net > 0 ? 'up' : 'out'} on the day`;
}
