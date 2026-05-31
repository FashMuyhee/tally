import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { insertTransaction } from '@/db/queries';
import { formatDisplayAmount, haptics, TransactionType } from '@/lib';
import { useAppStore } from '@/stores';

type ActiveType = TransactionType.Expense | TransactionType.Income;

/**
 * Manages all state and save logic for the add-transaction form.
 * Supports both expense and income transaction types via `transactionType`.
 * Validates amount and merchant before inserting into the DB.
 */
export function useAddTransaction() {
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);

  const [transactionType, setTransactionType] = useState<ActiveType>(TransactionType.Expense);
  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');
  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [date, setDate] = useState(new Date());
  const [saving, setSaving] = useState(false);

  const displayAmount = formatDisplayAmount(amount);

  /** Reset form back to defaults — called after a successful save. */
  function resetForm() {
    setExpression('');
    setAmount('0');
    setMerchant('');
    setNote('');
    setRecurring(false);
    setDate(new Date());
  }

  const handleCategorySelect = useCallback((id: string) => {
    haptics.select();
    setSelectedCat(id);
  }, []);

  /** Switches type and resets the category selection to the type's default. */
  function handleTypeChange(type: ActiveType) {
    setTransactionType(type);
    setSelectedCat(type === TransactionType.Income ? 'cat_income' : 'cat_food');
  }

  async function handleSave() {
    const num = parseFloat(amount);

    if (!num || num <= 0) {
      haptics.error();
      toast.error('Please enter an amount greater than zero');
      return;
    }

    if (!merchant.trim()) {
      haptics.error();
      toast.error('Add a merchant name or short title');
      return;
    }

    setSaving(true);
    try {
      await insertTransaction(authUser!.uid, {
        id: `tx_${Date.now()}`,
        type: transactionType,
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
      toast.success(
        transactionType === TransactionType.Income ? 'Income recorded' : 'Expense saved',
      );
      resetForm();
    } catch {
      haptics.error();
      toast.error('Something went wrong saving your transaction — please try again');
    } finally {
      setSaving(false);
    }
  }

  return {
    scrollRef,
    transactionType,
    handleTypeChange,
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
