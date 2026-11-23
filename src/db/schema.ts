export interface UserDoc {
  name: string;
  currency: string;
  currencySymbol: string;
  budgetResetDay: number;
  theme: string;
  onboardingComplete: boolean;
  avatarSeed: string | null;
  createdAt: string;
}

export interface CategoryDoc {
  id: string;
  name: string;
  icon: string;
  color: string;
  softColor: string;
  type: string;
  budgetAmount: number | null;
  sortOrder: number;
  isDefault: boolean;
  createdAt: string;
}

/**
 * One receipt photo attached to a transaction.
 *
 * `path` is the Firebase Storage object path and is what deletion needs —
 * `url` is a signed download URL and cannot be turned back into a ref.
 */
export interface ReceiptImage {
  id: string;
  path: string;
  url: string;
  width: number;
  height: number;
}

/**
 * One line of an itemised expense — "Batteries, 2 pcs, ₦3,400".
 *
 * `amount` is the line total, the figure printed on a receipt, not the unit
 * price; the transaction's own `amount` is the sum of its lines.
 */
export interface LineItem {
  id: string;
  name: string;
  quantity: number;
  amount: number;
}

export interface TransactionDoc {
  /** Budget allocation, yyyy-MM. Absent or null follows the actual transaction date. */
  budgetMonth?: string | null;
  id: string;
  type: string;
  amount: number;
  categoryId: string | null;
  merchant: string;
  note: string | null;
  date: string;
  time: string | null;
  isRecurring: boolean;
  /** One of `RecurringPeriod`. Null on one-off transactions. */
  recurringPeriod: string | null;
  /**
   * Next date this series is due, `yyyy-MM-dd`. Only set on the template — the
   * transaction the user actually created. Generated occurrences leave it null.
   */
  recurringNextDate?: string | null;
  /** Set on a generated occurrence, naming the template it came from. */
  recurringSourceId?: string | null;
  /** Absent on documents written before receipts existed — read as `?? []`. */
  receipts?: ReceiptImage[];
  /**
   * Free-form labels that cut across categories — `work`, `reimbursable`,
   * `detty-december`. Stored denormalised on the transaction so a write stays a
   * single document, and read from the synced store rather than queried.
   *
   * Lowercased on write so `Work` and `work` are the same tag. Absent on
   * documents written before tags existed — read as `?? []`.
   */
  tags?: string[];
  /**
   * The lines of an itemised expense. Their sum is `amount`, which is still the
   * figure every total, budget and chart reads — items are a breakdown, never a
   * second source of truth. Absent or empty on an ordinary transaction.
   */
  items?: LineItem[];
  createdAt: string;
}

export interface BudgetDoc {
  id: string;
  categoryId: string | null;
  month: string;
  amount: number;
  alertThreshold: number;
  rollOver: boolean;
  /**
   * Recreate this budget for the following month automatically, so a budget
   * that never changes does not have to be entered again every month.
   */
  repeatMonthly?: boolean;
  createdAt: string;
}

/** One repayment against a debt. */
export interface DebtPayment {
  id: string;
  amount: number;
  date: string;
  /**
   * Set when the user chose to record the repayment as a real transaction, so
   * deleting the debt can leave the ledger alone but still know what it made.
   */
  transactionId?: string | null;
}

export interface DebtDoc {
  id: string;
  /** `owed_to_me` is money lent out; `i_owe` is money borrowed. */
  direction: string;
  personName: string;
  /** The original amount, before any repayments. */
  amount: number;
  note: string | null;
  /** `yyyy-MM-dd`, or null when no date was agreed. */
  dueDate: string | null;
  payments: DebtPayment[];
  /** ISO timestamp of when it was cleared, or null while outstanding. */
  settledAt: string | null;
  /**
   * Repayments from before the debt was reopened. Kept as history but never
   * counted towards the balance — reopening puts the full amount back. Absent
   * on most documents; read as `archivedPayments ?? []`.
   */
  archivedPayments?: DebtPayment[];
  /** ISO timestamp of the last time it was reopened. */
  reopenedAt?: string | null;
  createdAt: string;
}

export type User = UserDoc & { uid: string };
export type Category = CategoryDoc;
export type Budget = BudgetDoc;
export type Debt = DebtDoc;

export interface TransactionWithCategory extends TransactionDoc {
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  categorySoftColor: string | null;
}
