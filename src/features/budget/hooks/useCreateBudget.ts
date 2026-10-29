import { router, useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { toast } from 'sonner-native';
import { insertBudget } from '@/db/queries';
import { CategoryType, haptics, isBudgetMonth } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';

/**
 * Manages state and save logic for the create-budget form.
 * Filters out categories that already have a budget for the current month.
 */
export function useCreateBudget() {
  const authUser = useAppStore((s) => s.authUser);
  const categories = useDataStore((s) => s.categories);
  const budgets = useDataStore((s) => s.budgets);
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);
  const budgetsLoaded = useDataStore((s) => s.loaded.budgets);
  const { month } = useLocalSearchParams<{ month?: string }>();
  const [currentMonth, setCurrentMonth] = useState(() =>
    isBudgetMonth(month) ? month : format(new Date(), 'yyyy-MM'),
  );

  const [pickedCatId, setPickedCatId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(0.8);
  const [rollOver, setRollOver] = useState(false);
  // On by default: a budget you set once and never change is the common case,
  // and having to recreate it every month is what makes budgets get abandoned.
  const [repeatMonthly, setRepeatMonthly] = useState(true);
  const [saving, setSaving] = useState(false);

  const availableCategories = useMemo(() => {
    const budgeted = new Set(
      budgets.filter((b) => b.month === currentMonth).map((b) => b.categoryId),
    );
    return categories.filter((c) => c.type === CategoryType.Expense && !budgeted.has(c.id));
  }, [categories, budgets, currentMonth]);

  /**
   * Resolved rather than stored, for the same reason as the transaction form:
   * a category can be deleted — or budgeted from another device — while this
   * screen is open, and a stored id would then be written as a dangling one.
   */
  const selectedCatId = useMemo(() => {
    if (pickedCatId && availableCategories.some((c) => c.id === pickedCatId)) return pickedCatId;
    return availableCategories[0]?.id ?? '';
  }, [pickedCatId, availableCategories]);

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
    if (!authUser) return;

    setSaving(true);
    try {
      await insertBudget(authUser.uid, {
        id: `bgt_${Date.now()}`,
        categoryId: selectedCatId,
        month: currentMonth,
        amount: num,
        alertThreshold,
        rollOver,
        repeatMonthly,
      });
      haptics.success();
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
    setSelectedCatId: setPickedCatId,
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    repeatMonthly,
    setRepeatMonthly,
    saving,
    loading: !categoriesLoaded || !budgetsLoaded,
    currentMonth,
    setCurrentMonth,
    handleSave,
  };
}
