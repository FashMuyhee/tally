import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import {
  cancelAllScheduled,
  hasNotificationPermission,
  reconcileBillReminders,
  reconcileLogReminder,
  reconcileMonthEndSummary,
} from '@/lib';
import { useAppStore } from '@/stores';
import { useDataStore } from '@/stores/useDataStore';

/**
 * Keeps the scheduled notifications in step with what is actually true.
 *
 * Reconciled, not appended: every rescheduling call cancels the category's
 * previous entries first, so editing a recurring transaction cannot leave a
 * stale reminder for the bill that moved. Same idempotency discipline the
 * recurrence materialisers already follow.
 *
 * Runs on launch and on every foreground, once both stores have hydrated. If
 * the user has notifications off, or has revoked permission, everything queued
 * is cancelled and nothing is scheduled.
 */
export function NotificationsSync() {
  const uid = useAppStore((s) => s.authUser?.uid ?? null);
  const prefs = useAppStore((s) => s.notificationPrefs);
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';

  const txsLoaded = useDataStore((s) => s.loaded.transactions);
  const runningRef = useRef(false);

  async function reconcile() {
    if (runningRef.current) return;
    runningRef.current = true;
    try {
      if (!uid || !prefs.enabled || !(await hasNotificationPermission())) {
        await cancelAllScheduled();
        return;
      }

      const transactions = useDataStore.getState().transactions;

      if (prefs.billsDue) await reconcileBillReminders(transactions, symbol);
      if (prefs.logReminder) await reconcileLogReminder(prefs.logReminderTime);
      if (prefs.monthEnd) await reconcileMonthEndSummary();
    } catch (err) {
      // Nothing here the user can act on — a schedule failure just means the
      // next launch tries again.
      console.log('Notifications reconcile failed', err);
    } finally {
      runningRef.current = false;
    }
  }

  useEffect(() => {
    if (!txsLoaded) return;
    reconcile();
    // Reconcile deliberately reads the live prefs each time — a serialising
    // object dep would fire on unrelated store shape changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    uid,
    txsLoaded,
    prefs.enabled,
    prefs.billsDue,
    prefs.logReminder,
    prefs.monthEnd,
    prefs.logReminderTime,
  ]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') reconcile();
    });
    return () => sub.remove();
  }, []);

  return null;
}
