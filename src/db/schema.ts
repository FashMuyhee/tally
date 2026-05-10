import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  currency: text('currency').default('NGN'),
  currencySymbol: text('currency_symbol').default('₦'),
  budgetResetDay: integer('budget_reset_day').default(1),
  theme: text('theme').default('system'),
  onlineBackupEnabled: integer('online_backup_enabled', { mode: 'boolean' }).default(false),
  lastLocalBackup: text('last_local_backup'),
  lastOnlineBackup: text('last_online_backup'),
  onboardingComplete: integer('onboarding_complete', { mode: 'boolean' }).default(false),
  avatarSeed: text('avatar_seed'),
  createdAt: text('created_at').notNull(),
});

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull(),
  color: text('color').notNull(),
  softColor: text('soft_color').notNull(),
  type: text('type').notNull(),
  budgetAmount: real('budget_amount'),
  sortOrder: integer('sort_order').default(0),
  isDefault: integer('is_default', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  amount: real('amount').notNull(),
  categoryId: text('category_id').references(() => categories.id),
  merchant: text('merchant').notNull(),
  note: text('note'),
  date: text('date').notNull(),
  time: text('time'),
  isRecurring: integer('is_recurring', { mode: 'boolean' }).default(false),
  recurringPeriod: text('recurring_period'),
  receiptUri: text('receipt_uri'),
  createdAt: text('created_at').notNull(),
});

export const budgets = sqliteTable('budgets', {
  id: text('id').primaryKey(),
  categoryId: text('category_id').references(() => categories.id),
  month: text('month').notNull(),
  amount: real('amount').notNull(),
  alertThreshold: real('alert_threshold').default(0.8),
  rollOver: integer('roll_over', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').notNull(),
});

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Budget = typeof budgets.$inferSelect;
