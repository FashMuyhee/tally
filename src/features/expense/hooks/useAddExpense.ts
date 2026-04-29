import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { insertTransaction } from '@/db/queries';
import { haptics, TransactionType } from '@/lib';
import { useAppStore } from '@/stores';

export function useAddExpense() {
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const scrollRef = useRef<ScrollView>(null);
  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');
  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [date, setDate] = useState(new Date());
  const [saving, setSaving] = useState(false);

  const displayAmount = (() => {
    const num = parseFloat(amount);
    if (!amount || isNaN(num)) return '0';
    return num.toLocaleString('en-NG', { maximumFractionDigits: 2 });
  })();

  const handleCategorySelect = useCallback((id: string) => {
    haptics.select();
    setSelectedCat(id);
  }, []);

  async function handleSave() {
    const num = parseFloat(amount);

    if (!num || num <= 0) {
      haptics.error();
      toast.error('Enter a valid amount');
      return;
    }

    if (!merchant.trim()) {
      haptics.error();
      toast.error('Add a merchant or title');
      return;
    }

    setSaving(true);
    try {
      await insertTransaction({
        id: `tx_${Date.now()}`,
        type: TransactionType.Expense,
        amount: num,
        categoryId: selectedCat,
        merchant: merchant.trim(),
        note: note.trim() || undefined,
        date: date.toISOString().slice(0, 10),
        time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
        isRecurring: recurring,
      });
      haptics.success();
      bumpMutation();
      toast.success('Expense added');
      router.back();
    } catch {
      haptics.error();
      toast.error('Failed to save expense');
    } finally {
      setSaving(false);
    }
  }

  return {
    scrollRef,
    expression,
    setExpression,
    amount,
    setAmount,
    displayAmount,
    selectedCat,
    handleCategorySelect,
    merchant,
    setMerchant,
    note,
    setNote,
    recurring,
    setRecurring,
    date,
    setDate,
    saving,
    handleSave,
  };
}
