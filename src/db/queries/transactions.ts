import { deleteDoc, doc, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { assertBudgetMonthAssignment } from '@/lib/budget-month';
import { createBatch, transactionsRef } from '../client';
import type { LineItem, ReceiptImage, TransactionDoc, TransactionWithCategory } from '../schema';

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
    budgetMonth?: string | null;
    time?: string | null;
    isRecurring?: boolean;
    recurringPeriod?: string | null;
    recurringNextDate?: string | null;
    receipts?: ReceiptImage[];
    tags?: string[];
    items?: LineItem[];
  },
) {
  assertBudgetMonthAssignment(data.date, data.budgetMonth);
  const record: TransactionDoc = {
    id: data.id,
    type: data.type,
    amount: data.amount,
    categoryId: data.categoryId,
    merchant: data.merchant,
    note: data.note ?? null,
    date: data.date,
    budgetMonth: data.budgetMonth ?? null,
    time: data.time ?? null,
    isRecurring: data.isRecurring ?? false,
    recurringPeriod: data.recurringPeriod ?? null,
    recurringNextDate: data.recurringNextDate ?? null,
    recurringSourceId: null,
    receipts: data.receipts ?? [],
    tags: data.tags ?? [],
    items: data.items ?? [],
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
    budgetMonth?: string | null;
    time?: string | null;
    isRecurring?: boolean;
    recurringPeriod?: string | null;
    recurringNextDate?: string | null;
    receipts?: ReceiptImage[];
    tags?: string[];
    items?: LineItem[];
  },
) {
  if (data.date !== undefined && data.budgetMonth === undefined) {
    throw new Error('Include the budget month when changing the transaction date.');
  }
  assertBudgetMonthAssignment(data.date, data.budgetMonth);
  await updateDoc(doc(transactionsRef(uid), id), data);
}

/**
 * Writes the occurrences a recurring template is due, and advances the
 * template's next date, in one atomic batch.
 *
 * Occurrence ids are derived from the template id and the date, so two devices
 * catching up at the same time write the same document rather than two copies.
 */
export async function commitRecurringOccurrences(
  uid: string,
  templateId: string,
  occurrences: TransactionDoc[],
  nextDate: string,
) {
  const batch = createBatch();
  const ref = transactionsRef(uid);

  for (const occurrence of occurrences) {
    batch.set(doc(ref, occurrence.id), occurrence);
  }
  batch.update(doc(ref, templateId), { recurringNextDate: nextDate });

  await batch.commit();
}

/** Deterministic id for a generated occurrence — the same input always maps to it. */
export function occurrenceId(templateId: string, dateKey: string) {
  return `${templateId}_r${dateKey.replace(/-/g, '')}`;
}
