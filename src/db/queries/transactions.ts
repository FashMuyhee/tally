import { deleteDoc, doc, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { transactionsRef } from '../client';
import type { TransactionDoc, TransactionWithCategory } from '../schema';

/**
 * Writes only. Reads all come from `DataSyncProvider`'s snapshot listeners via
 * `useDataStore` — the one-off `getTransaction`/`getTransactions` fetchers that
 * used to live here made screens wait on the network for rows already in memory.
 */

export type { TransactionWithCategory };

export async function insertTransaction(
  uid: string,
  data: {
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
  },
) {
  const record: TransactionDoc = {
    id: data.id,
    type: data.type,
    amount: data.amount,
    categoryId: data.categoryId,
    merchant: data.merchant,
    note: data.note ?? null,
    date: data.date,
    time: data.time ?? null,
    isRecurring: data.isRecurring ?? false,
    recurringPeriod: data.recurringPeriod ?? null,
    receiptUri: null,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(transactionsRef(uid), data.id), record);
}

export async function deleteTransaction(uid: string, id: string) {
  await deleteDoc(doc(transactionsRef(uid), id));
}

export async function updateTransaction(
  uid: string,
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
  await updateDoc(doc(transactionsRef(uid), id), data);
}
