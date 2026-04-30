import { router } from 'expo-router';
import { useState } from 'react';
import { toast } from 'react-native-pretty-toast';
import { insertCategory } from '@/db/queries';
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
      toast.error('Enter a category name');
      return;
    }

    setSaving(true);
    try {
      const budget = budgetAmount.trim() ? parseFloat(budgetAmount) : null;
      await insertCategory({
        id: `cat_${Date.now()}`,
        name: name.trim(),
        icon,
        color,
        softColor,
        type,
        budgetAmount: budget && !isNaN(budget) ? budget : null,
      });
      haptics.success();
      bumpMutation();
      toast.success('Category created');
      router.back();
    } catch {
      haptics.error();
      toast.error('Failed to create category');
    } finally {
      setSaving(false);
    }
  }

  return {
    name, setName,
    type, setType,
    icon, setIcon,
    color, softColor,
    handleColorChange,
    budgetAmount, setBudgetAmount,
    saving,
    handleSave,
  };
}
