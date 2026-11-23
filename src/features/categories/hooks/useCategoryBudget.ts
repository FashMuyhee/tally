import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { toast } from 'sonner-native';
import { insertBudget, updateBudget } from '@/db/queries';
import { createBudgetResolver, haptics } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';
import { useToday } from '@/hooks';

/**
 * This month's budget for one category, plus the editor that changes it.
 *
 * The category screen edits its budget in place rather than routing to
 * `/budget/*`: those screens live in the root stack while this one is presented
 * as a sheet, and pushing across that boundary leaves the sheet mounted under a
 * full-screen card. Everything here writes and stays put.
 */
export function useCategoryBudget(categoryId: string | undefined) {
  const now = useToday();
  const authUser = useAppStore((s) => s.authUser);
  const currency = useAppStore((s) => s.user?.currency);

  const budgets = useDataStore((s) => s.budgets);
  const transactions = useDataStore((s) => s.transactions);
  const categories = useDataStore((s) => s.categories);
  const budgetsLoaded = useDataStore((s) => s.loaded.budgets);

  const month = format(now, 'yyyy-MM');
  const monthLabel = format(now, 'MMMM');

  const category = useMemo(
    () => categories.find((c) => c.id === categoryId) ?? null,
    [categories, categoryId],
  );

  const budget = useMemo(
    () => budgets.find((b) => b.categoryId === categoryId && b.month === month) ?? null,
    [budgets, categoryId, month],
  );

  const progress = useMemo(() => {
    const resolver = createBudgetResolver(budgets, transactions);
    const spent = resolver.spendFor(categoryId ?? null, month);

    if (budget) {
      const { rollover, total } = resolver.effective(budget);
      return {
        spent,
        limit: total,
        rollover,
        pct: total > 0 ? spent / total : 0,
        /** True when the figure came from the category's denormalised copy. */
        isFallback: false,
      };
    }

    // `categories.budgetAmount` is only ever a fallback — a figure the category
    // editor wrote, with no budget document tracking it this month.
    const fallback = category?.budgetAmount ?? null;
    return {
      spent,
      limit: fallback,
      rollover: 0,
      pct: fallback && fallback > 0 ? spent / fallback : 0,
      isFallback: fallback != null,
    };
  }, [budgets, transactions, budget, category, categoryId, month]);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(0.8);
  const [rollOver, setRollOver] = useState(false);
  const [repeatMonthly, setRepeatMonthly] = useState(true);
  const [saving, setSaving] = useState(false);

  function openSheet() {
    haptics.tap();
    // Seed from the live budget, or from the category's figure when setting one
    // for the first time, so the common case is one tap and Save.
    setAmount(
      budget ? String(budget.amount) : category?.budgetAmount ? String(category.budgetAmount) : '',
    );
    setAlertThreshold(budget?.alertThreshold ?? 0.8);
    setRollOver(!!budget?.rollOver);
    setRepeatMonthly(budget ? !!budget.repeatMonthly : true);
    setSheetOpen(true);
  }

  /** Returns whether the write landed — the sheet only closes on success. */
  async function handleSave(raw: string = amount): Promise<boolean> {
    const num = parseFloat(raw);
    if (!num || num <= 0) {
      haptics.error();
      toast.error('Please enter a budget amount greater than zero');
      return false;
    }
    if (!authUser || !categoryId) return false;

    setSaving(true);
    try {
      if (budget) {
        await updateBudget(authUser.uid, budget.id, {
          amount: num,
          alertThreshold,
          rollOver,
          repeatMonthly,
        });
        toast.success('Budget updated successfully');
      } else {
        await insertBudget(authUser.uid, {
          id: `bgt_${Date.now()}`,
          categoryId,
          month,
          amount: num,
          alertThreshold,
          rollOver,
          repeatMonthly,
        });
        toast.success('Budget set — spending will now be tracked');
      }
      haptics.success();
      return true;
    } catch {
      haptics.error();
      toast.error('Something went wrong saving your budget — please try again');
      return false;
    } finally {
      setSaving(false);
    }
  }

  return {
    currency,
    monthLabel,
    hasBudget: !!budget,
    loading: !budgetsLoaded && !budget,
    ...progress,

    sheetOpen,
    openSheet,
    closeSheet: () => setSheetOpen(false),
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    repeatMonthly,
    setRepeatMonthly,
    saving,
    handleSave,
  };
}
