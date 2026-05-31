import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { toast } from 'sonner-native';
import { format } from 'date-fns';
import {
  deleteCategory,
  getCategory,
  getCategoryTransactionCount,
  getBudgetByCategoryAndMonth,
  insertBudget,
  updateBudget,
  updateCategory,
} from '@/db/queries';
import { CategoryType, haptics } from '@/lib';
import { useAppStore } from '@/stores';

/**
 * Manages state and actions for the edit-category screen.
 * Pre-fills form fields from the DB and guards deletion when
 * the category still has transactions linked to it.
 */
export function useEditCategory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(CategoryType.Expense);
  const [icon, setIcon] = useState('ShoppingCart');
  const [color, setColor] = useState('#E8A87C');
  const [softColor, setSoftColor] = useState('rgba(232,168,124,0.18)');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (!id || !authUser) return;
    getCategory(authUser.uid, id).then((cat) => {
      if (cat) {
        setName(cat.name);
        setType((cat.type as CategoryType) ?? CategoryType.Expense);
        setIcon(cat.icon);
        setColor(cat.color);
        setSoftColor(cat.softColor);
        setBudgetAmount(cat.budgetAmount ? String(cat.budgetAmount) : '');
        setIsDefault(!!cat.isDefault);
      }
      setLoading(false);
    });
  }, [id]);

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
        const existing = await getBudgetByCategoryAndMonth(uid, id!, currentMonth);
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
      bumpMutation();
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
    if (isDefault) {
      haptics.error();
      toast.error("This is a built-in category and can't be removed");
      return;
    }

    const txCount = await getCategoryTransactionCount(authUser!.uid, id!);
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
      bumpMutation();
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
    loading,
    saving,
    deleting,
    isDefault,
    handleSave,
    handleDelete,
  };
}
