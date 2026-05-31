import { router } from 'expo-router';
import { useState } from 'react';
import { toast } from 'sonner-native';
import { format } from 'date-fns';
import {
  getBudgetByCategoryAndMonth,
  insertBudget,
  insertCategory,
  updateBudget,
} from '@/db/queries';
import { CategoryType, haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { COLOR_OPTIONS } from '../components/CategoryColorPicker';

/** Default color used when a new category is first opened. */
const DEFAULT_COLOR = COLOR_OPTIONS[0];

/**
 * Manages all state and save logic for the add-category form.
 * Validates that a name is provided before inserting into the DB.
 */
export function useAddCategory() {
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(CategoryType.Expense);
  const [icon, setIcon] = useState('ShoppingCart');
  const [color, setColor] = useState(DEFAULT_COLOR.color);
  const [softColor, setSoftColor] = useState(DEFAULT_COLOR.softColor);
  const [budgetAmount, setBudgetAmount] = useState('');
  const [saving, setSaving] = useState(false);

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
      const catId = `cat_${Date.now()}`;
      const uid = authUser!.uid;

      await insertCategory(uid, {
        id: catId,
        name: name.trim(),
        icon,
        color,
        softColor,
        type,
        budgetAmount: parsedBudget,
      });

      if (parsedBudget) {
        const currentMonth = format(new Date(), 'yyyy-MM');
        const existing = await getBudgetByCategoryAndMonth(uid, catId, currentMonth);
        if (existing) {
          await updateBudget(uid, existing.id, { amount: parsedBudget });
        } else {
          await insertBudget(uid, {
            id: `bud_${Date.now()}`,
            categoryId: catId,
            month: currentMonth,
            amount: parsedBudget,
          });
        }
      }

      haptics.success();
      bumpMutation();
      toast.success('Category added successfully');
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong creating your category — please try again');
    } finally {
      setSaving(false);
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
    saving,
    handleSave,
  };
}
