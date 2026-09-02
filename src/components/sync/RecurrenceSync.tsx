import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { materialiseRecurringTransactions, materialiseRepeatingBudgets } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';

/**
 * Catches up recurring transactions and repeating budgets.
 *
 * Runs once the synced store has both collections, and again on every
 * foreground — a phone left open across midnight on the 1st should not have to
 * be relaunched for the new month's budget to appear.
 *
 * Both materialisers are idempotent, so a concurrent run on another device, or
 * a foreground event arriving mid-write, cannot produce duplicates.
 */
export function RecurrenceSync() {
  const uid = useAppStore((s) => s.authUser?.uid ?? null);
  const ready = useDataStore((s) => s.loaded.transactions && s.loaded.budgets);
  const runningRef = useRef(false);

  const catchUp = useCallback(async () => {
    if (!uid || !ready || runningRef.current) return;
    runningRef.current = true;

    try {
      const { transactions, budgets } = useDataStore.getState();
      await materialiseRecurringTransactions(uid, transactions);
      await materialiseRepeatingBudgets(uid, budgets);
    } catch (err) {
      // Offline, or a rule rejection. The next launch tries again; there is
      // nothing here the user can act on, so it stays out of their way.
      console.log('Recurrence catch-up failed', err);
    } finally {
      runningRef.current = false;
    }
  }, [uid, ready]);

  useEffect(() => {
    catchUp();
  }, [catchUp]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') catchUp();
    });
    return () => sub.remove();
  }, [catchUp]);

  return null;
}
