import { count, eq } from 'drizzle-orm';
import { db } from '../client';
import { categories, transactions } from '../schema';

export async function getCategories() {
  return db.select().from(categories).orderBy(categories.sortOrder);
}

export async function getCategory(id: string) {
  const rows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return rows[0] ?? null;
}

/**
 * Returns the number of transactions linked to a category.
 * Used to guard against deleting a category that still has transactions.
 */
export async function getCategoryTransactionCount(categoryId: string): Promise<number> {
  const rows = await db
    .select({ total: count() })
    .from(transactions)
    .where(eq(transactions.categoryId, categoryId));
  return rows[0]?.total ?? 0;
}

export async function insertCategory(data: {
  id: string;
  name: string;
  icon: string;
  color: string;
  softColor: string;
  type: string;
  budgetAmount?: number | null;
  sortOrder?: number;
}) {
  await db.insert(categories).values({
    ...data,
    isDefault: false,
    createdAt: new Date().toISOString(),
  });
}

export async function updateCategory(
  id: string,
  data: {
    name?: string;
    icon?: string;
    color?: string;
    softColor?: string;
    type?: string;
    budgetAmount?: number | null;
  },
) {
  await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: string) {
  await db.delete(categories).where(eq(categories.id, id));
}
