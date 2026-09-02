import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner-native';
import { format } from 'date-fns';
import { deleteCategory, insertBudget, updateBudget, updateCategory } from '@/db/queries';
import { CategoryType, haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { useDataStore } from '@/stores/useDataStore';
import { useCategoryTxCounts } from './useCategoryTxCounts';

/**
 * Manages state and actions for the edit-category screen.
 * Pre-fills form fields from the synced store and guards deletion when
 * the category still has transactions linked to it.
 */
export function useEditCategory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const authUser = useAppStore((s) => s.authUser);

  const allCategories = useDataStore((s) => s.categories);
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);
  const txCounts = useCategoryTxCounts();
  const category = useMemo(
    () => allCategories.find((c) => c.id === id) ?? null,
    [allCategories, id],
  );

  // Seeded in the initialiser, not an effect: the category is already in the
  // store when this mounts, so the form is filled on the first paint instead of
  // sitting empty behind a spinner while a `getDoc` resolves.
  const [name, setName] = useState(() => category?.name ?? '');
  const [type, setType] = useState<CategoryType>(
    () => (category?.type as CategoryType) ?? CategoryType.Expense,
  );
  const [icon, setIcon] = useState(() => category?.icon ?? 'ShoppingCart');
  const [color, setColor] = useState(() => category?.color ?? '#E8A87C');
  const [softColor, setSoftColor] = useState(() => category?.softColor ?? 'rgba(232,168,124,0.18)');
  const [budgetAmount, setBudgetAmount] = useState(() =>
    category?.budgetAmount ? String(category.budgetAmount) : '',
  );
  const [isDefault, setIsDefault] = useState(() => !!category?.isDefault);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /**
   * Only fires when the category was not in the store at mount — a cold start
   * that lands straight on this screen. The ref keeps it one-shot so a later
   * snapshot cannot overwrite edits the user has already made.
   */
  const hydratedId = useRef<string | null>(category?.id ?? null);
  useEffect(() => {
    if (!category || hydratedId.current === category.id) return;
    hydratedId.current = category.id;

    setName(category.name);
    setType((category.type as CategoryType) ?? CategoryType.Expense);
    setIcon(category.icon);
    setColor(category.color);
    setSoftColor(category.softColor);
    setBudgetAmount(category.budgetAmount ? String(category.budgetAmount) : '');
    setIsDefault(!!category.isDefault);
  }, [category]);

  function handleColorChange(c: string, sc: string) {
    setColor(c);
    setSoftColor(sc);
  }

  async function handleSave() {
    if (!name.trim()) {
      haptics.error();
      toast.error('Give your category a name to continue');
      return;
    }

    setSaving(true);
    try {
      const budget = budgetAmount.trim() ? parseFloat(budgetAmount) : null;
      const parsedBudget = budget && !isNaN(budget) ? budget : null;

      const uid = authUser!.uid;
      await updateCategory(uid, id!, {
        name: name.trim(),
        icon,
        color,
        softColor,
        type,
        budgetAmount: parsedBudget,
      });

      if (parsedBudget) {
        const currentMonth = format(new Date(), 'yyyy-MM');
        // Read straight off the synced snapshot — the budget document is already
        // in memory, so the save does not stop to query for it.
        const existing = useDataStore
          .getState()
          .budgets.find((b) => b.categoryId === id && b.month === currentMonth);
        if (existing) {
          await updateBudget(uid, existing.id, { amount: parsedBudget });
        } else {
          await insertBudget(uid, {
            id: `bud_${Date.now()}`,
            categoryId: id!,
            month: currentMonth,
            amount: parsedBudget,
          });
        }
      }

      haptics.success();
      toast.success('Category saved successfully');
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong saving your category — please try again');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    // Defaults are deletable when unused; the transaction check below is the
    // only thing that blocks removal.
    const txCount = txCounts[id!] ?? 0;
    if (txCount > 0) {
      haptics.error();
      toast.error(
        `This category has ${txCount} transaction${txCount > 1 ? 's' : ''} linked to it — reassign or delete them first`,
      );
      return;
    }

    setDeleting(true);
    try {
      await deleteCategory(authUser!.uid, id!);
      haptics.success();
      toast.success('Category removed successfully');
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong removing your category — please try again');
    } finally {
      setDeleting(false);
    }
  }

  return {
    name,
    setName,
    type,
    setType,
    icon,
    setIcon,
    color,
    softColor,
    handleColorChange,
    budgetAmount,
    setBudgetAmount,
    loading: !categoriesLoaded && !category,
    saving,
    deleting,
    isDefault,
    handleSave,
    handleDelete,
  };
}
