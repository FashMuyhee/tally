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

export interface TransactionDoc {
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

export type User = UserDoc & { uid: string };
export type Category = CategoryDoc;
export type Budget = BudgetDoc;

export interface TransactionWithCategory extends TransactionDoc {
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  categorySoftColor: string | null;
}
