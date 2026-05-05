/**
 * Realistic-looking fake data shown while Privacy Mode is active.
 * Nothing here touches the database — it's pure in-memory fabrication.
 */
import { CAT_COLORS, CAT_SOFT_COLORS } from './tokens';
import { TransactionType, CategoryType } from './enums';
import { format, subDays } from 'date-fns';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const today = new Date();
const d = (n: number) => format(subDays(today, n), 'yyyy-MM-dd');

// ─── Fake transactions ────────────────────────────────────────────────────────

export const PRIVACY_TRANSACTIONS = [
  {
    id: 'p_tx_1',
    type: TransactionType.Income,
    amount: 450000,
    merchant: 'Salary',
    note: null,
    date: d(2),
    time: '09:00',
    isRecurring: true,
    recurringPeriod: 'monthly',
    receiptUri: null,
    createdAt: d(2),
    categoryId: 'p_cat_income',
    categoryName: 'Income',
    categoryIcon: 'TrendingUp',
    categoryColor: '#2E8757',
    categorySoftColor: 'rgba(46,135,87,0.1)',
  },
  {
    id: 'p_tx_2',
    type: TransactionType.Income,
    amount: 85000,
    merchant: 'Freelance project',
    note: null,
    date: d(5),
    time: '14:30',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(5),
    categoryId: 'p_cat_income',
    categoryName: 'Income',
    categoryIcon: 'TrendingUp',
    categoryColor: '#2E8757',
    categorySoftColor: 'rgba(46,135,87,0.1)',
  },
  {
    id: 'p_tx_3',
    type: TransactionType.Expense,
    amount: 62500,
    merchant: 'Shoprite',
    note: 'Weekly groceries',
    date: d(1),
    time: '11:20',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(1),
    categoryId: 'p_cat_food',
    categoryName: 'Groceries & Food',
    categoryIcon: 'ShoppingCart',
    categoryColor: CAT_COLORS.catFood,
    categorySoftColor: CAT_SOFT_COLORS.catFood,
  },
  {
    id: 'p_tx_4',
    type: TransactionType.Expense,
    amount: 28000,
    merchant: 'Uber',
    note: null,
    date: d(1),
    time: '08:45',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(1),
    categoryId: 'p_cat_trans',
    categoryName: 'Transport',
    categoryIcon: 'Car',
    categoryColor: CAT_COLORS.catTrans,
    categorySoftColor: CAT_SOFT_COLORS.catTrans,
  },
  {
    id: 'p_tx_5',
    type: TransactionType.Expense,
    amount: 15500,
    merchant: 'Netflix',
    note: null,
    date: d(3),
    time: '00:00',
    isRecurring: true,
    recurringPeriod: 'monthly',
    receiptUri: null,
    createdAt: d(3),
    categoryId: 'p_cat_bills',
    categoryName: 'Subscriptions',
    categoryIcon: 'CreditCard',
    categoryColor: CAT_COLORS.catBills,
    categorySoftColor: CAT_SOFT_COLORS.catBills,
  },
  {
    id: 'p_tx_6',
    type: TransactionType.Expense,
    amount: 120000,
    merchant: 'Rent',
    note: 'April rent',
    date: d(4),
    time: '10:00',
    isRecurring: true,
    recurringPeriod: 'monthly',
    receiptUri: null,
    createdAt: d(4),
    categoryId: 'p_cat_home',
    categoryName: 'Rent & Utilities',
    categoryIcon: 'Home',
    categoryColor: CAT_COLORS.catHome,
    categorySoftColor: CAT_SOFT_COLORS.catHome,
  },
  {
    id: 'p_tx_7',
    type: TransactionType.Expense,
    amount: 34200,
    merchant: 'Zara',
    note: null,
    date: d(6),
    time: '15:10',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(6),
    categoryId: 'p_cat_shop',
    categoryName: 'Shopping',
    categoryIcon: 'ShoppingBag',
    categoryColor: CAT_COLORS.catShop,
    categorySoftColor: CAT_SOFT_COLORS.catShop,
  },
  {
    id: 'p_tx_8',
    type: TransactionType.Expense,
    amount: 18000,
    merchant: 'Chicken Republic',
    note: 'Team lunch',
    date: d(7),
    time: '13:00',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(7),
    categoryId: 'p_cat_food',
    categoryName: 'Groceries & Food',
    categoryIcon: 'ShoppingCart',
    categoryColor: CAT_COLORS.catFood,
    categorySoftColor: CAT_SOFT_COLORS.catFood,
  },
  {
    id: 'p_tx_9',
    type: TransactionType.Expense,
    amount: 9500,
    merchant: 'Bolt',
    note: null,
    date: d(8),
    time: '19:30',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(8),
    categoryId: 'p_cat_trans',
    categoryName: 'Transport',
    categoryIcon: 'Car',
    categoryColor: CAT_COLORS.catTrans,
    categorySoftColor: CAT_SOFT_COLORS.catTrans,
  },
  {
    id: 'p_tx_10',
    type: TransactionType.Expense,
    amount: 22000,
    merchant: 'Pharmacy',
    note: null,
    date: d(9),
    time: '12:15',
    isRecurring: false,
    recurringPeriod: null,
    receiptUri: null,
    createdAt: d(9),
    categoryId: 'p_cat_health',
    categoryName: 'Health',
    categoryIcon: 'Heart',
    categoryColor: CAT_COLORS.catHealth,
    categorySoftColor: CAT_SOFT_COLORS.catHealth,
  },
] as const;

// ─── Derived aggregates ───────────────────────────────────────────────────────

export const PRIVACY_INCOME = PRIVACY_TRANSACTIONS.filter(
  (t) => t.type === TransactionType.Income
).reduce((s, t) => s + t.amount, 0); // 535,000

export const PRIVACY_SPENT = PRIVACY_TRANSACTIONS.filter(
  (t) => t.type === TransactionType.Expense
).reduce((s, t) => s + t.amount, 0); // 309,700

export const PRIVACY_BALANCE = PRIVACY_INCOME - PRIVACY_SPENT; // 225,300
export const PRIVACY_SAVED = 0;
export const PRIVACY_TOTAL_BUDGET = 400000;
export const PRIVACY_BUDGET_USED = PRIVACY_SPENT / PRIVACY_TOTAL_BUDGET;
export const PRIVACY_BUDGET_REMAINING = PRIVACY_TOTAL_BUDGET - PRIVACY_SPENT;

export const PRIVACY_TOP_CATEGORIES = [
  {
    id: 'p_cat_home',
    name: 'Rent & Utilities',
    icon: 'Home',
    color: CAT_COLORS.catHome,
    softColor: CAT_SOFT_COLORS.catHome,
    type: CategoryType.Expense,
    spent: 120000,
    pct: 120000 / 160000,
    budgetAmount: 160000,
    sortOrder: 0,
    isDefault: true,
  },
  {
    id: 'p_cat_food',
    name: 'Groceries & Food',
    icon: 'ShoppingCart',
    color: CAT_COLORS.catFood,
    softColor: CAT_SOFT_COLORS.catFood,
    type: CategoryType.Expense,
    spent: 80500,
    pct: 80500 / 120000,
    budgetAmount: 120000,
    sortOrder: 1,
    isDefault: true,
  },
  {
    id: 'p_cat_shop',
    name: 'Shopping',
    icon: 'ShoppingBag',
    color: CAT_COLORS.catShop,
    softColor: CAT_SOFT_COLORS.catShop,
    type: CategoryType.Expense,
    spent: 34200,
    pct: 34200 / 60000,
    budgetAmount: 60000,
    sortOrder: 2,
    isDefault: true,
  },
];

// Insights bar data (monthly weeks)
export const PRIVACY_BAR_DATA = [
  { label: 'W1', value: 145000 },
  { label: 'W2', value: 87500 },
  { label: 'W3', value: 53200, active: true },
  { label: 'W4', value: 0 },
];

export const PRIVACY_CAT_SEGMENTS = [
  { name: 'Rent & Utilities', value: 120000, color: CAT_COLORS.catHome },
  { name: 'Groceries & Food', value: 80500, color: CAT_COLORS.catFood },
  { name: 'Shopping', value: 34200, color: CAT_COLORS.catShop },
  { name: 'Transport', value: 37500, color: CAT_COLORS.catTrans },
  { name: 'Health', value: 22000, color: CAT_COLORS.catHealth },
];

export const PRIVACY_INSIGHT_TEXT =
  'Rent & Utilities is your top spending category at 39% of spend this month.';

// Name shown on dashboard in privacy mode
export const PRIVACY_NAME = 'Alex';
