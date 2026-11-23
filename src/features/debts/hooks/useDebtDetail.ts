import { format } from 'date-fns';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { toast } from 'sonner-native';
import { deleteDebt, insertTransaction, updateDebt } from '@/db/queries';
import type { DebtPayment } from '@/db/schema';
import {
  DATE_KEY,
  debtBalance,
  DebtDirection,
  haptics,
  reopenDebtPatch,
  todayKey,
  TransactionType,
} from '@/lib';
import { useAppStore, useDataStore } from '@/stores';

/**
 * One debt, its repayments, and the writes that change it.
 *
 * A repayment can optionally be recorded as a real transaction. It is off by
 * default: lending someone ₦20k is not spending it, and forcing every debt
 * through the ledger would distort the month's figures for anyone who thinks
 * of them separately. The toggle is there because plenty of people don't.
 */
export function useDebtDetail(id: string | undefined) {
  const authUser = useAppStore((s) => s.authUser);
  const debts = useDataStore((s) => s.debts);
  const categories = useDataStore((s) => s.categories);
  const loaded = useDataStore((s) => s.loaded.debts);

  const debt = useMemo(() => debts.find((d) => d.id === id) ?? null, [debts, id]);
  const balance = useMemo(
    () => (debt ? debtBalance(debt) : { paid: 0, outstanding: 0, progress: 0, isSettled: false }),
    [debt],
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [alsoRecord, setAlsoRecord] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function openSheet() {
    haptics.tap();
    // Starts empty: a pre-filled balance was too easy to save by accident,
    // settling a debt that had only been part-paid.
    setAmount('');
    setAlsoRecord(false);
    setSheetOpen(true);
  }

  /** Takes the field's text from the sheet, which can be ahead of `amount` state. */
  async function handleRecordPayment(raw: string = amount): Promise<boolean> {
    const num = parseFloat(raw);
    if (!num || num <= 0) {
      haptics.error();
      toast.error('Enter a repayment amount greater than zero');
      return false;
    }
    if (!authUser || !debt) return false;

    setSaving(true);
    try {
      const payment: DebtPayment = {
        id: `pay_${Date.now()}`,
        amount: num,
        date: todayKey(),
        transactionId: null,
      };

      if (alsoRecord) {
        // Money coming back in is income; money going out to settle a debt you
        // owe is an expense.
        const isIncome = debt.direction === DebtDirection.OwedToMe;
        const type = isIncome ? TransactionType.Income : TransactionType.Expense;
        const category = categories.find((c) => c.type === type);
        if (category) {
          const txId = `tx_${Date.now()}`;
          const now = new Date();
          await insertTransaction(authUser.uid, {
            id: txId,
            type,
            amount: num,
            categoryId: category.id,
            merchant: isIncome ? `Repayment from ${debt.personName}` : `Repaid ${debt.personName}`,
            date: format(now, DATE_KEY),
            time: format(now, 'HH:mm'),
            tags: ['debt'],
          });
          payment.transactionId = txId;
        }
      }

      const payments = [...(debt.payments ?? []), payment];
      const paid = payments.reduce((s, p) => s + p.amount, 0);
      // Clearing the balance settles it, so the list stops asking about it.
      const settledAt = paid >= debt.amount ? new Date().toISOString() : debt.settledAt;

      await updateDebt(authUser.uid, debt.id, { payments, settledAt });
      haptics.success();
      toast.success(
        paid >= debt.amount ? 'Settled — nothing left on this one' : 'Repayment recorded',
      );
      setSheetOpen(false);
      return true;
    } catch {
      haptics.error();
      toast.error('Something went wrong recording that repayment — please try again');
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function toggleSettled() {
    if (!authUser || !debt) return;
    haptics.tap();
    // Read from the balance, not `settledAt`: a debt cleared by repayments is
    // settled whether or not the field was ever written.
    const reopening = balance.isSettled;
    try {
      await updateDebt(
        authUser.uid,
        debt.id,
        reopening ? reopenDebtPatch(debt) : { settledAt: new Date().toISOString() },
      );
      haptics.success();
      toast.success(reopening ? 'Reopened — the full amount is owed again' : 'Marked as settled');
    } catch {
      haptics.error();
      toast.error('Could not update that — please try again');
    }
  }

  async function handleDelete() {
    if (!authUser || !debt) return;
    setConfirmOpen(false);
    try {
      await deleteDebt(authUser.uid, debt.id);
      haptics.success();
      toast.success('Debt removed');
      // Named rather than counted, so any route into this screen lands back on
      // the list rather than wherever a fixed number of pops happens to reach.
      router.dismissTo('/debts');
    } catch {
      haptics.error();
      toast.error('Could not remove that debt — please try again');
    }
  }

  return {
    debt,
    ...balance,
    loading: !loaded && !debt,

    sheetOpen,
    openSheet,
    closeSheet: () => setSheetOpen(false),
    amount,
    setAmount,
    alsoRecord,
    setAlsoRecord,
    saving,
    handleRecordPayment,

    toggleSettled,
    confirmOpen,
    openConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
    handleDelete,
  };
}
