import {
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';
import { categoriesRef, transactionsRef } from '../client';
import type { CategoryDoc, TransactionDoc, TransactionWithCategory } from '../schema';

const NO_CATEGORY = {
  categoryName: null,
  categoryIcon: null,
  categoryColor: null,
  categorySoftColor: null,
} as const;

function withCategory(tx: TransactionDoc, cat: CategoryDoc | undefined): TransactionWithCategory {
  if (!cat) return { ...tx, ...NO_CATEGORY };
  return {
    ...tx,
    categoryName: cat.name,
    categoryIcon: cat.icon,
    categoryColor: cat.color,
    categorySoftColor: cat.softColor,
  };
}

/** One read for every category, instead of one read per transaction. */
async function categoryMap(uid: string): Promise<Map<string, CategoryDoc>> {
  const snap = await getDocs(categoriesRef(uid));
  return new Map(snap.docs.map((d) => [d.id, d.data() as CategoryDoc]));
}

export async function getTransactions(uid: string): Promise<TransactionWithCategory[]> {
  const [snap, cats] = await Promise.all([
    getDocs(query(transactionsRef(uid), orderBy('date', 'desc'))),
    categoryMap(uid),
  ]);
  const txs = snap.docs
    .map((d) => d.data() as TransactionDoc)
    .sort((a, b) => {
      if (a.date !== b.date) return 0;
      return (b.time ?? '').localeCompare(a.time ?? '');
    });
  return txs.map((tx) => withCategory(tx, tx.categoryId ? cats.get(tx.categoryId) : undefined));
}

export type { TransactionWithCategory };

export async function getTransaction(
  uid: string,
  id: string,
): Promise<TransactionWithCategory | null> {
  const snap = await getDoc(doc(transactionsRef(uid), id));
  if (!snap.exists()) return null;
  const tx = snap.data() as TransactionDoc;
  if (!tx.categoryId) return withCategory(tx, undefined);

  const catSnap = await getDoc(doc(categoriesRef(uid), tx.categoryId));
  return withCategory(tx, catSnap.exists() ? (catSnap.data() as CategoryDoc) : undefined);
}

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
