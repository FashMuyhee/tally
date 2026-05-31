import { budgetsRef, categoriesRef } from '../client';
import type { BudgetDoc } from '../schema';

export interface BudgetWithCategory extends BudgetDoc {
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  categorySoftColor: string | null;
}

async function joinWithCategory(uid: string, budget: BudgetDoc): Promise<BudgetWithCategory> {
  if (!budget.categoryId) {
    return { ...budget, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
  }
  const snap = await categoriesRef(uid).doc(budget.categoryId).get();
  if (!snap.exists) {
    return { ...budget, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
  }
  const cat = snap.data()!;
  return {
    ...budget,
    categoryName: cat.name,
    categoryIcon: cat.icon,
    categoryColor: cat.color,
    categorySoftColor: cat.softColor,
  };
}

export async function getBudgets(uid: string, month: string): Promise<BudgetWithCategory[]> {
  const snap = await budgetsRef(uid).where('month', '==', month).get();
  const budgets = snap.docs.map(d => d.data() as BudgetDoc);
  return Promise.all(budgets.map(b => joinWithCategory(uid, b)));
}

export async function getBudget(uid: string, id: string): Promise<BudgetWithCategory | null> {
  const snap = await budgetsRef(uid).doc(id).get();
  if (!snap.exists) return null;
  return joinWithCategory(uid, snap.data() as BudgetDoc);
}

export async function insertBudget(uid: string, data: {
  id: string;
  categoryId: string;
  month: string;
  amount: number;
  alertThreshold?: number;
  rollOver?: boolean;
}) {
  const doc: BudgetDoc = {
    id: data.id,
    categoryId: data.categoryId,
    month: data.month,
    amount: data.amount,
    alertThreshold: data.alertThreshold ?? 0.8,
    rollOver: data.rollOver ?? false,
    createdAt: new Date().toISOString(),
  };
  await budgetsRef(uid).doc(data.id).set(doc);
}

export async function updateBudget(uid: string, id: string, data: {
  amount?: number;
  alertThreshold?: number;
  rollOver?: boolean;
}) {
  await budgetsRef(uid).doc(id).update(data);
}

export async function deleteBudget(uid: string, id: string) {
  await budgetsRef(uid).doc(id).delete();
}

export async function getBudgetByCategoryAndMonth(uid: string, categoryId: string, month: string): Promise<BudgetWithCategory | null> {
  const snap = await budgetsRef(uid)
    .where('categoryId', '==', categoryId)
    .where('month', '==', month)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return joinWithCategory(uid, snap.docs[0].data() as BudgetDoc);
}
