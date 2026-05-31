import { categoriesRef } from '../client';
import type { CategoryDoc } from '../schema';

export async function getCategories(uid: string): Promise<CategoryDoc[]> {
  const snap = await categoriesRef(uid).orderBy('sortOrder').get();
  return snap.docs.map(d => d.data() as CategoryDoc);
}

export async function getCategory(uid: string, id: string): Promise<CategoryDoc | null> {
  const snap = await categoriesRef(uid).doc(id).get();
  if (!snap.exists) return null;
  return snap.data() as CategoryDoc;
}

export async function getCategoryTransactionCount(uid: string, categoryId: string): Promise<number> {
  const { transactionsRef } = await import('../client');
  const snap = await transactionsRef(uid).where('categoryId', '==', categoryId).count().get();
  return snap.data().count;
}

export async function insertCategory(uid: string, data: {
  id: string;
  name: string;
  icon: string;
  color: string;
  softColor: string;
  type: string;
  budgetAmount?: number | null;
  sortOrder?: number;
}) {
  const doc: CategoryDoc = {
    id: data.id,
    name: data.name,
    icon: data.icon,
    color: data.color,
    softColor: data.softColor,
    type: data.type,
    budgetAmount: data.budgetAmount ?? null,
    sortOrder: data.sortOrder ?? 0,
    isDefault: false,
    createdAt: new Date().toISOString(),
  };
  await categoriesRef(uid).doc(data.id).set(doc);
}

export async function updateCategory(uid: string, id: string, data: {
  name?: string;
  icon?: string;
  color?: string;
  softColor?: string;
  type?: string;
  budgetAmount?: number | null;
}) {
  await categoriesRef(uid).doc(id).update(data);
}

export async function deleteCategory(uid: string, id: string) {
  await categoriesRef(uid).doc(id).delete();
}
