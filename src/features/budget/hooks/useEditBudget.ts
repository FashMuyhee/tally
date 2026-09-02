import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { toast } from 'sonner-native';
import { getBudget, updateBudget, deleteBudget, BudgetWithCategory } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { budgetPresets } from '../constants';

/**
 * Manages state and save/delete logic for the edit-budget screen.
 * Replaces the previous non-functional version that just called router.back().
 */
export function useEditBudget() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);

  const currency = useAppStore((s) => s.user?.currency);

  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [amount, setAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(0.8);
  const [rollOver, setRollOver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id || !authUser) return;
    getBudget(authUser.uid, id).then((b) => {
      if (b) {
        setBudget(b);
        setAmount(String(b.amount));
        setAlertThreshold(b.alertThreshold ?? 0.8);
        setRollOver(!!b.rollOver);
      }
      setLoading(false);
    });
  }, [id]);

  const numericAmount = parseFloat(amount) || 0;

  async function handleSave() {
    if (!numericAmount || numericAmount <= 0) {
      haptics.error();
      toast.error('Please enter a budget amount greater than zero');
      return;
    }
    setSaving(true);
    try {
      await updateBudget(authUser!.uid, id!, {
        amount: numericAmount,
        alertThreshold,
        rollOver,
      });
      haptics.success();
      bumpMutation();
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
    setDeleting(true);
    try {
      await deleteBudget(authUser!.uid, id!);
      haptics.success();
      bumpMutation();
      toast.success('Budget removed — spending will no longer be tracked for this category');
      router.back();
      router.back(); // pop both edit and detail
    } catch {
      haptics.error();
      toast.error('Something went wrong removing your budget — please try again');
    } finally {
      setDeleting(false);
    }
  }

  return {
    budget,
    loading,
    saving,
    deleting,
    amount,
    setAmount,
    numericAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    presets: budgetPresets(currency),
    handleSave,
    handleDelete,
  };
}
