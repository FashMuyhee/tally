import React, { useEffect } from 'react';
import { useAppStore, useDataStore } from '@/stores';
import { transactionsRef, categoriesRef, budgetsRef, debtsRef } from '@/db/client';
import { TransactionDoc, CategoryDoc, BudgetDoc, DebtDoc } from '@/db/schema';
import { onSnapshot, query, orderBy } from '@react-native-firebase/firestore';

/**
 * Opens the Firestore snapshot listeners that every screen reads from.
 *
 * Keyed on the uid rather than the user object: `onAuthStateChanged` hands back
 * a fresh object on every token refresh, which used to tear down and re-open
 * every listener for the same account.
 */
export function DataSyncProvider({ children }: { children: React.ReactNode }) {
  const uid = useAppStore((s) => s.authUser?.uid ?? null);

  useEffect(() => {
    const { setTransactions, setCategories, setBudgets, setDebts, clear } = useDataStore.getState();

    if (!uid) {
      clear();
      return;
    }

    let mounted = true;

    const qTxs = query(transactionsRef(uid), orderBy('date', 'desc'));
    const unsubTxs = onSnapshot(
      qTxs,
      (snap) => {
        if (!mounted) return;
        const txs = snap.docs.map((d) => d.data() as TransactionDoc);
        // Secondary sort by time within a date.
        txs.sort((a, b) => {
          if (a.date !== b.date) return 0;
          return (b.time ?? '').localeCompare(a.time ?? '');
        });
        setTransactions(txs);
      },
      (err) => console.log('Txs sync error', err),
    );

    const qCats = query(categoriesRef(uid), orderBy('sortOrder'));
    const unsubCats = onSnapshot(
      qCats,
      (snap) => {
        if (!mounted) return;
        setCategories(snap.docs.map((d) => d.data() as CategoryDoc));
      },
      (err) => console.log('Cats sync error', err),
    );

    const unsubBudgets = onSnapshot(
      budgetsRef(uid),
      (snap) => {
        if (!mounted) return;
        setBudgets(snap.docs.map((d) => d.data() as BudgetDoc));
      },
      (err) => console.log('Budgets sync error', err),
    );

    const unsubDebts = onSnapshot(
      debtsRef(uid),
      (snap) => {
        if (!mounted) return;
        setDebts(snap.docs.map((d) => d.data() as DebtDoc));
      },
      (err) => console.log('Debts sync error', err),
    );

    return () => {
      mounted = false;
      unsubTxs();
      unsubCats();
      unsubBudgets();
      unsubDebts();
    };
  }, [uid]);

  return <>{children}</>;
}
