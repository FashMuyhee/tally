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
  recurringPeriod: string | null;
  receiptUri: string | null;
  createdAt: string;
}

export interface BudgetDoc {
  id: string;
  categoryId: string | null;
  month: string;
  amount: number;
  alertThreshold: number;
  rollOver: boolean;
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
