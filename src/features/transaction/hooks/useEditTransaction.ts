import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { getTransaction, updateTransaction, TransactionWithCategory } from '@/db/queries';
import { formatDisplayAmount, haptics } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';

/**
 * Hook to edit a transaction
 */
export function useEditTransaction() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);
  const categories = useDataStore((s) => s.categories);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);

  const [tx, setTx] = useState<TransactionWithCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    if (!id || !authUser) return;
    getTransaction(authUser.uid, id).then((t) => {
      if (t) {
        setTx(t);
        const amountStr = String(t.amount);
        setAmount(amountStr);
        setExpression(amountStr);
        setSelectedCat(t.categoryId);
        setMerchant(t.merchant ?? '');
        setNote(t.note ?? '');
        setRecurring(!!t.isRecurring);
        if (t.date) {
          const d = new Date(t.date);
          if (t.time) {
            const [h, m] = t.time.split(':').map(Number);
            d.setHours(h, m);
          }
          setDate(d);
        }
      }
      setLoading(false);
    });
  }, [id]);

  const displayAmount = formatDisplayAmount(amount);

  const handleCategorySelect = useCallback((catId: string) => {
    haptics.select();
    setSelectedCat(catId);
  }, []);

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

    if (!selectedCat || !categories.some((c) => c.id === selectedCat)) {
      haptics.error();
      toast.error('Pick a category before saving');
      return;
    }

    setSaving(true);
    try {
      await updateTransaction(authUser!.uid, id!, {
        amount: num,
        categoryId: selectedCat,
        merchant: merchant.trim(),
        note: note.trim() || null,
        date: date.toISOString().slice(0, 10),
        time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
        isRecurring: recurring,
      });
      haptics.success();
      bumpMutation();
      toast.success('Changes saved successfully');
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong saving your changes — please try again');
    } finally {
      setSaving(false);
    }
  }

  return {
    tx,
    loading,
    saving,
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
