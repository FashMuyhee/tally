import { and, eq } from 'drizzle-orm';
import { db } from '../client';
import { budgets, categories } from '../schema';

/** @param month ISO month string, e.g. "2025-04" */
export async function getBudgets(month: string) {
  return db
    .select({
      id: budgets.id,
      month: budgets.month,
      amount: budgets.amount,
      alertThreshold: budgets.alertThreshold,
      rollOver: budgets.rollOver,
      categoryId: categories.id,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      categoryColor: categories.color,
      categorySoftColor: categories.softColor,
    })
    .from(budgets)
    .leftJoin(categories, eq(budgets.categoryId, categories.id))
    .where(eq(budgets.month, month));
}

export async function getBudget(id: string) {
  const rows = await db
    .select({
      id: budgets.id,
      month: budgets.month,
      amount: budgets.amount,
      alertThreshold: budgets.alertThreshold,
      rollOver: budgets.rollOver,
      categoryId: categories.id,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      categoryColor: categories.color,
      categorySoftColor: categories.softColor,
    })
    .from(budgets)
    .leftJoin(categories, eq(budgets.categoryId, categories.id))
    .where(eq(budgets.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export type BudgetWithCategory = Awaited<ReturnType<typeof getBudgets>>[0];

export async function insertBudget(data: {
  id: string;
  categoryId: string;
  month: string;
  amount: number;
  alertThreshold?: number;
  rollOver?: boolean;
}) {
  await db.insert(budgets).values({
    ...data,
    createdAt: new Date().toISOString(),
  });
}

export async function updateBudget(
  id: string,
  data: {
    amount?: number;
    alertThreshold?: number;
    rollOver?: boolean;
  },
) {
  await db.update(budgets).set(data).where(eq(budgets.id, id));
}

export async function deleteBudget(id: string) {
  await db.delete(budgets).where(eq(budgets.id, id));
}

export async function getBudgetByCategoryAndMonth(categoryId: string, month: string) {
  const rows = await db
    .select()
    .from(budgets)
    .where(and(eq(budgets.categoryId, categoryId), eq(budgets.month, month)))
    .limit(1);
  return rows[0] ?? null;
}
