import React, { useEffect, useState } from 'react';
import { useAppStore, useDataStore } from '@/stores';
import { transactionsRef, categoriesRef, budgetsRef } from '@/db/client';
import { TransactionDoc, CategoryDoc, BudgetDoc } from '@/db/schema';
import { onSnapshot, query, orderBy } from '@react-native-firebase/firestore';

export function DataSyncProvider({ children }: { children: React.ReactNode }) {
  const authUser = useAppStore((s) => s.authUser);
  const { setTransactions, setCategories, setBudgets, setIsLoaded, clear } = useDataStore();
  const [syncedCount, setSyncedCount] = useState(0);

  useEffect(() => {
    if (!authUser) {
      clear();
      setSyncedCount(0);
      return;
    }

    const uid = authUser.uid;
    let mounted = true;

    // Listen to Transactions
    const qTxs = query(transactionsRef(uid), orderBy('date', 'desc'));
    const unsubTxs = onSnapshot(
      qTxs,
      (snap) => {
        if (!mounted) return;
        const txs = snap.docs.map((d) => d.data() as TransactionDoc);
        // Secondary sort by time
        txs.sort((a, b) => {
          if (a.date !== b.date) return 0;
          return (b.time ?? '').localeCompare(a.time ?? '');
        });
        setTransactions(txs);
        setSyncedCount((c) => Math.max(c, 1)); // mark as loaded
      },
      (err) => console.log('Txs sync error', err),
    );

    // Listen to Categories
    const qCats = query(categoriesRef(uid), orderBy('sortOrder'));
    const unsubCats = onSnapshot(
      qCats,
      (snap) => {
        if (!mounted) return;
        const cats = snap.docs.map((d) => d.data() as CategoryDoc);
        setCategories(cats);
        setSyncedCount((c) => Math.max(c, 2));
      },
      (err) => console.log('Cats sync error', err),
    );

    // Listen to Budgets
    const unsubBudgets = onSnapshot(
      budgetsRef(uid),
      (snap) => {
        if (!mounted) return;
        const buds = snap.docs.map((d) => d.data() as BudgetDoc);
        setBudgets(buds);
        setSyncedCount((c) => Math.max(c, 3));
      },
      (err) => console.log('Budgets sync error', err),
    );

    return () => {
      mounted = false;
      unsubTxs();
      unsubCats();
      unsubBudgets();
    };
  }, [authUser]);

  useEffect(() => {
    if (syncedCount >= 3) {
      setIsLoaded(true);
    }
  }, [syncedCount]);

  return <>{children}</>;
}
