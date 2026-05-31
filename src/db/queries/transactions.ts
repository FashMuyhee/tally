import { transactionsRef, categoriesRef } from '../client';
import type { TransactionDoc, TransactionWithCategory } from '../schema';

async function joinWithCategory(uid: string, tx: TransactionDoc): Promise<TransactionWithCategory> {
  if (!tx.categoryId) {
    return { ...tx, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
  }
  const catSnap = await categoriesRef(uid).doc(tx.categoryId).get();
  if (!catSnap.exists) {
    return { ...tx, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
  }
  const cat = catSnap.data()!;
  return {
    ...tx,
    categoryName: cat.name,
    categoryIcon: cat.icon,
    categoryColor: cat.color,
    categorySoftColor: cat.softColor,
  };
}

export async function getTransactions(uid: string): Promise<TransactionWithCategory[]> {
  const snap = await transactionsRef(uid)
    .orderBy('date', 'desc')
    .get();
  const txs = snap.docs
    .map(d => d.data() as TransactionDoc)
    .sort((a, b) => {
      if (a.date !== b.date) return 0;
      return (b.time ?? '').localeCompare(a.time ?? '');
    });
  return Promise.all(txs.map(tx => joinWithCategory(uid, tx)));
}

export type { TransactionWithCategory };

export async function getTransaction(uid: string, id: string): Promise<TransactionWithCategory | null> {
  const snap = await transactionsRef(uid).doc(id).get();
  if (!snap.exists) return null;
  return joinWithCategory(uid, snap.data() as TransactionDoc);
}

export async function insertTransaction(uid: string, data: {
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
}) {
  const doc: TransactionDoc = {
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
  await transactionsRef(uid).doc(data.id).set(doc);
}

export async function deleteTransaction(uid: string, id: string) {
  await transactionsRef(uid).doc(id).delete();
}

export async function updateTransaction(uid: string, id: string, data: {
  type?: string;
  amount?: number;
  categoryId?: string;
  merchant?: string;
  note?: string | null;
  date?: string;
  time?: string | null;
  isRecurring?: boolean;
  recurringPeriod?: string | null;
}) {
  await transactionsRef(uid).doc(id).update(data);
}
