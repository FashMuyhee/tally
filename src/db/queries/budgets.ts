import {
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from '@react-native-firebase/firestore';
import { budgetsRef, categoriesRef } from '../client';
import type { BudgetDoc, CategoryDoc } from '../schema';

export interface BudgetWithCategory extends BudgetDoc {
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  categorySoftColor: string | null;
}

const NO_CATEGORY = {
  categoryName: null,
  categoryIcon: null,
  categoryColor: null,
  categorySoftColor: null,
} as const;

function withCategory(budget: BudgetDoc, cat: CategoryDoc | undefined): BudgetWithCategory {
  if (!cat) return { ...budget, ...NO_CATEGORY };
  return {
    ...budget,
    categoryName: cat.name,
    categoryIcon: cat.icon,
    categoryColor: cat.color,
    categorySoftColor: cat.softColor,
  };
}

async function fetchCategory(uid: string, id: string | null): Promise<CategoryDoc | undefined> {
  if (!id) return undefined;
  const snap = await getDoc(doc(categoriesRef(uid), id));
  return snap.exists() ? (snap.data() as CategoryDoc) : undefined;
}

export async function getBudgets(uid: string, month: string): Promise<BudgetWithCategory[]> {
  // One read for every category, instead of one read per budget.
  const [snap, catSnap] = await Promise.all([
    getDocs(query(budgetsRef(uid), where('month', '==', month))),
    getDocs(categoriesRef(uid)),
  ]);
  const cats = new Map(catSnap.docs.map((d) => [d.id, d.data() as CategoryDoc]));
  return snap.docs
    .map((d) => d.data() as BudgetDoc)
    .map((b) => withCategory(b, b.categoryId ? cats.get(b.categoryId) : undefined));
}

export async function getBudget(uid: string, id: string): Promise<BudgetWithCategory | null> {
  const snap = await getDoc(doc(budgetsRef(uid), id));
  if (!snap.exists()) return null;
  const budget = snap.data() as BudgetDoc;
  return withCategory(budget, await fetchCategory(uid, budget.categoryId));
}

export async function insertBudget(
  uid: string,
  data: {
    id: string;
    categoryId: string;
    month: string;
    amount: number;
    alertThreshold?: number;
    rollOver?: boolean;
  },
) {
  const record: BudgetDoc = {
    id: data.id,
    categoryId: data.categoryId,
    month: data.month,
    amount: data.amount,
    alertThreshold: data.alertThreshold ?? 0.8,
    rollOver: data.rollOver ?? false,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(budgetsRef(uid), data.id), record);
}

export async function updateBudget(
  uid: string,
  id: string,
  data: {
    amount?: number;
    alertThreshold?: number;
    rollOver?: boolean;
  },
) {
  await updateDoc(doc(budgetsRef(uid), id), data);
}

export async function deleteBudget(uid: string, id: string) {
  await deleteDoc(doc(budgetsRef(uid), id));
}

export async function getBudgetByCategoryAndMonth(
  uid: string,
  categoryId: string,
  month: string,
): Promise<BudgetWithCategory | null> {
  const snap = await getDocs(
    query(
      budgetsRef(uid),
      where('categoryId', '==', categoryId),
      where('month', '==', month),
      limit(1),
    ),
  );
  if (snap.empty) return null;
  const budget = snap.docs[0].data() as BudgetDoc;
  return withCategory(budget, await fetchCategory(uid, budget.categoryId));
}
