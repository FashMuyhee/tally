import { deleteDoc, doc, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { categoriesRef } from '../client';
import type { CategoryDoc } from '../schema';

/**
 * Writes only — see the note in `transactions.ts`. Transaction counts per
 * category are tallied in `useCategoryTxCounts` from the synced store instead
 * of one `getCountFromServer` per category.
 */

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
