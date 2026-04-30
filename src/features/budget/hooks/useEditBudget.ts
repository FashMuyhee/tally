import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { toast } from 'react-native-pretty-toast';
import { getBudget, updateBudget, deleteBudget, BudgetWithCategory } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';

const PRESETS = [40_000, 60_000, 80_000, 100_000, 150_000];

/**
 * Manages state and save/delete logic for the edit-budget screen.
 * Replaces the previous non-functional version that just called router.back().
 */
export function useEditBudget() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bumpMutation = useAppStore((s) => s.bumpMutation);

  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [amount, setAmount] = useState(60_000);
  const [alertThreshold, setAlertThreshold] = useState(0.8);
  const [rollOver, setRollOver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    getBudget(id).then((b) => {
      if (b) {
        setBudget(b);
        setAmount(b.amount);
        setAlertThreshold(b.alertThreshold ?? 0.8);
        setRollOver(!!b.rollOver);
      }
      setLoading(false);
    });
  }, [id]);

  async function handleSave() {
    if (!amount || amount <= 0) {
      haptics.error();
      toast.error('Enter a valid amount');
      return;
    }
    setSaving(true);
    try {
      await updateBudget(id!, { amount, alertThreshold, rollOver });
      haptics.success();
      bumpMutation();
      toast.success('Budget updated');
      router.back();
    } catch {
      haptics.error();
      toast.error('Failed to update budget');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteBudget(id!);
      haptics.success();
      bumpMutation();
      toast.success('Budget removed');
      router.back();
      router.back(); // pop both edit and detail
    } catch {
      haptics.error();
      toast.error('Failed to remove budget');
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
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    presets: PRESETS,
    handleSave,
    handleDelete,
  };
}
