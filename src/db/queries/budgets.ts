import { deleteDoc, doc, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { budgetsRef } from '../client';
import type { BudgetDoc } from '../schema';

export interface BudgetWithCategory extends BudgetDoc {
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  categorySoftColor: string | null;
}

/**
 * Writes only — see the note in `transactions.ts`. `BudgetWithCategory` stays
 * here because it names the shape `useJoinedBudgets` produces from the store.
 */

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
