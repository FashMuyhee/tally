import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { insertTransaction } from '@/db/queries';
import { haptics, TransactionType } from '@/lib';

export function useAddExpense() {
  const scrollRef = useRef<ScrollView>(null);
  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');
  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [date, setDate] = useState(new Date());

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
      return;
    }
    try {
      await insertTransaction({
        id: `tx_${Date.now()}`,
        type: TransactionType.Expense,
        amount: num,
        categoryId: selectedCat,
        merchant: merchant.trim() || 'New expense',
        note: note.trim() || undefined,
        date: date.toISOString().slice(0, 10),
        time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
        isRecurring: recurring,
      });

      haptics.success();
    } catch (error) {
      console.log(error);
      haptics.error();

    }
    router.back();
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
    handleSave,
  };
}
