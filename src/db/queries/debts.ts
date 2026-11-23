import { deleteDoc, doc, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { debtsRef } from '../client';
import type { DebtDoc, DebtPayment } from '../schema';

/**
 * Writes only — see the note in `transactions.ts`. Reads come from the snapshot
 * listener in `DataSyncProvider` via `useDataStore`.
 */

export async function insertDebt(
  uid: string,
  data: {
    id: string;
    direction: string;
    personName: string;
    amount: number;
    note?: string | null;
    dueDate?: string | null;
  },
) {
  const record: DebtDoc = {
    id: data.id,
    direction: data.direction,
    personName: data.personName,
    amount: data.amount,
    note: data.note ?? null,
    dueDate: data.dueDate ?? null,
    payments: [],
    settledAt: null,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(debtsRef(uid), data.id), record);
}

export async function updateDebt(
  uid: string,
  id: string,
  data: {
    direction?: string;
    personName?: string;
    amount?: number;
    note?: string | null;
    dueDate?: string | null;
    payments?: DebtPayment[];
    archivedPayments?: DebtPayment[];
    settledAt?: string | null;
    reopenedAt?: string | null;
  },
) {
  await updateDoc(doc(debtsRef(uid), id), data);
}

export async function deleteDebt(uid: string, id: string) {
  await deleteDoc(doc(debtsRef(uid), id));
}
