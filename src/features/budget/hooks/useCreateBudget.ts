import { router } from 'expo-router';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { toast } from 'sonner-native';
import { getCategories, getBudgets, insertBudget } from '@/db/queries';
import { Category } from '@/db/schema';
import { CategoryType, haptics } from '@/lib';
import { useAppStore } from '@/stores';

/**
 * Manages state and save logic for the create-budget form.
 * Filters out categories that already have a budget for the current month.
 */
export function useCreateBudget() {
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);
  const currentMonth = format(new Date(), 'yyyy-MM');

  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [amount, setAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(0.8);
  const [rollOver, setRollOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!authUser) return;
      const [cats, existing] = await Promise.all([
        getCategories(authUser.uid),
        getBudgets(authUser.uid, currentMonth),
      ]);
      const usedIds = new Set(existing.map((b) => b.categoryId));
      const available = cats.filter((c) => c.type === CategoryType.Expense && !usedIds.has(c.id));
      setAvailableCategories(available);
      if (available.length > 0) setSelectedCatId(available[0].id);
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave() {
    const num = parseFloat(amount);
    if (!selectedCatId) {
      toast.error('Pick a category to set a budget for');
      return;
    }
    if (!num || num <= 0) {
      haptics.error();
      toast.error('Please enter a budget amount greater than zero');
      return;
    }

    setSaving(true);
    try {
      await insertBudget(authUser!.uid, {
        id: `bgt_${Date.now()}`,
        categoryId: selectedCatId,
        month: currentMonth,
        amount: num,
        alertThreshold,
        rollOver,
      });
      haptics.success();
      bumpMutation();
      toast.success('Budget created — spending will now be tracked');
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong creating your budget — please try again');
    } finally {
      setSaving(false);
    }
  }

  return {
    availableCategories,
    selectedCatId,
    setSelectedCatId,
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    saving,
    loading,
    currentMonth,
    handleSave,
  };
}
