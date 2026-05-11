import { desc, eq } from 'drizzle-orm';
import { db } from '../client';
import { categories, transactions } from '../schema';

/** Returns all transactions joined with their category, ordered by date+time descending. */
export async function getTransactions() {
  return db
    .select({
      id: transactions.id,
      type: transactions.type,
      amount: transactions.amount,
      merchant: transactions.merchant,
      note: transactions.note,
      date: transactions.date,
      time: transactions.time,
      isRecurring: transactions.isRecurring,
      recurringPeriod: transactions.recurringPeriod,
      receiptUri: transactions.receiptUri,
      createdAt: transactions.createdAt,
      categoryId: categories.id,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      categoryColor: categories.color,
      categorySoftColor: categories.softColor,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .orderBy(desc(transactions.date), desc(transactions.time));
}

export type TransactionWithCategory = Awaited<ReturnType<typeof getTransactions>>[0];

export async function getTransaction(id: string) {
  const rows = await db
    .select({
      id: transactions.id,
      type: transactions.type,
      amount: transactions.amount,
      merchant: transactions.merchant,
      note: transactions.note,
      date: transactions.date,
      time: transactions.time,
      isRecurring: transactions.isRecurring,
      recurringPeriod: transactions.recurringPeriod,
      receiptUri: transactions.receiptUri,
      createdAt: transactions.createdAt,
      categoryId: categories.id,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      categoryColor: categories.color,
      categorySoftColor: categories.softColor,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(eq(transactions.id, id))
    .limit(1);
  return rows[0] ?? null;
}

/** Caller must supply a pre-generated `id` (e.g. `tx_${Date.now()}`) — SQLite TEXT PK, not autoincrement. */
export async function insertTransaction(data: {
  id: string;
  type: string;
  amount: number;
  categoryId: string;
  merchant: string;
  note?: string | null;
  date: string;
  time?: string | null;
  isRecurring?: boolean;
  recurringPeriod?: string | null;
}) {
  await db.insert(transactions).values({
    ...data,
    createdAt: new Date().toISOString(),
  });
}

export async function deleteTransaction(id: string) {
  await db.delete(transactions).where(eq(transactions.id, id));
}

export async function updateTransaction(
  id: string,
  data: {
    type?: string;
    amount?: number;
    categoryId?: string;
    merchant?: string;
    note?: string | null;
    date?: string;
    time?: string | null;
    isRecurring?: boolean;
    recurringPeriod?: string | null;
  },
) {
  await db.update(transactions).set(data).where(eq(transactions.id, id));
}
