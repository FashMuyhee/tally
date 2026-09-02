import {
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from '@react-native-firebase/firestore';
import { categoriesRef, transactionsRef } from '../client';
import type { CategoryDoc } from '../schema';

export async function getCategories(uid: string): Promise<CategoryDoc[]> {
  const snap = await getDocs(query(categoriesRef(uid), orderBy('sortOrder')));
  return snap.docs.map((d) => d.data() as CategoryDoc);
}

export async function getCategory(uid: string, id: string): Promise<CategoryDoc | null> {
  const snap = await getDoc(doc(categoriesRef(uid), id));
  if (!snap.exists()) return null;
  return snap.data() as CategoryDoc;
}

export async function getCategoryTransactionCount(
  uid: string,
  categoryId: string,
): Promise<number> {
  const snap = await getCountFromServer(
    query(transactionsRef(uid), where('categoryId', '==', categoryId)),
  );
  return snap.data().count;
}

export async function insertCategory(
  uid: string,
  data: {
    id: string;
    name: string;
    icon: string;
    color: string;
    softColor: string;
    type: string;
    budgetAmount?: number | null;
    sortOrder?: number;
  },
) {
  const record: CategoryDoc = {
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
  await setDoc(doc(categoriesRef(uid), data.id), record);
}

export async function updateCategory(
  uid: string,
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
  await updateDoc(doc(categoriesRef(uid), id), data);
}

export async function deleteCategory(uid: string, id: string) {
  await deleteDoc(doc(categoriesRef(uid), id));
}
