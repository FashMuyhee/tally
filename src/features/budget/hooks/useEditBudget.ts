import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner-native';
import { updateBudget, deleteBudget, BudgetWithCategory } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore, useDataStore, useJoinedBudgets } from '@/stores';
import { budgetPresets } from '../constants';

/**
 * Manages state and save/delete logic for the edit-budget screen.
 * Replaces the previous non-functional version that just called router.back().
 */
export function useEditBudget() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const authUser = useAppStore((s) => s.authUser);

  const currency = useAppStore((s) => s.user?.currency);
  const budgets = useJoinedBudgets();
  const budgetsLoaded = useDataStore((s) => s.loaded.budgets);

  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [amount, setAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(0.8);
  const [rollOver, setRollOver] = useState(false);
  const [repeatMonthly, setRepeatMonthly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const hydratedId = useRef<string | null>(null);

  useEffect(() => {
    const live = budgets.find((b) => b.id === id);
    // A delete drops it from the snapshot while this screen is still popping —
    // keep the last copy rather than blanking the form under the user.
    if (!live) return;
    setBudget(live);
    if (hydratedId.current === live.id) return;
    hydratedId.current = live.id;
    setAmount(String(live.amount));
    setAlertThreshold(live.alertThreshold ?? 0.8);
    setRollOver(!!live.rollOver);
    setRepeatMonthly(!!live.repeatMonthly);
  }, [budgets, id]);

  const numericAmount = parseFloat(amount) || 0;

  async function handleSave() {
    if (!numericAmount || numericAmount <= 0) {
      haptics.error();
      toast.error('Please enter a budget amount greater than zero');
      return;
    }
    if (!authUser || !id) return;

    setSaving(true);
    try {
      await updateBudget(authUser.uid, id, {
        amount: numericAmount,
        alertThreshold,
        rollOver,
        repeatMonthly,
      });
      haptics.success();
      toast.success('Budget updated successfully');
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong updating your budget — please try again');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!authUser || !id) return;

    setDeleting(true);
    try {
      await deleteBudget(authUser.uid, id);
      haptics.success();
      toast.success('Budget removed — spending will no longer be tracked for this category');
      // Popping a fixed number of screens assumed this was always reached as
      // list → detail → edit. Naming the destination instead survives any other
      // route into this screen, and the detail screen for a deleted budget is
      // never left on the stack.
      router.dismissTo('/budget');
    } catch {
      haptics.error();
      toast.error('Something went wrong removing your budget — please try again');
    } finally {
      setDeleting(false);
    }
  }

  return {
    budget,
    loading: !budgetsLoaded && !budget,
    saving,
    deleting,
    amount,
    setAmount,
    numericAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    repeatMonthly,
    setRepeatMonthly,
    presets: budgetPresets(currency),
    handleSave,
    handleDelete,
  };
}
