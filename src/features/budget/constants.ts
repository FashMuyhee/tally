/**
 * Rough order of magnitude of a monthly category budget in each supported
 * currency. The shortcut chips used to be a fixed naira ladder (₦20k–₦100k),
 * which is meaningless for anyone budgeting in dollars or pounds.
 */
const BUDGET_STEP: Record<string, number> = {
  NGN: 20_000,
  GHS: 500,
  KES: 5_000,
  USD: 100,
  EUR: 100,
  GBP: 100,
};

const DEFAULT_STEP = 100;

/** Five ascending amount shortcuts scaled to the account's currency. */
export function budgetPresets(currency?: string): number[] {
  const step = BUDGET_STEP[currency ?? ''] ?? DEFAULT_STEP;
  return [1, 2, 3, 4, 5].map((n) => n * step);
}
