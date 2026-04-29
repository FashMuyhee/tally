import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { getTransaction, updateTransaction, TransactionWithCategory } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';

/**
 * Hook to edit a transaction
 */
export function useEditTransaction() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const scrollRef = useRef<ScrollView>(null);

  const [tx, setTx] = useState<TransactionWithCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');
  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    if (!id) return;
    getTransaction(id).then((t) => {
      if (t) {
        setTx(t);
        setAmount(String(t.amount));
        setSelectedCat(t.categoryId ?? 'cat_food');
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

  const displayAmount = (() => {
    const num = parseFloat(amount);
    if (!amount || isNaN(num)) return '0';
    return num.toLocaleString('en-NG', { maximumFractionDigits: 2 });
  })();

  const handleCategorySelect = useCallback((catId: string) => {
    haptics.select();
    setSelectedCat(catId);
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
      await updateTransaction(id!, {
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
      toast.success('Transaction updated');
      router.back();
    } catch {
      haptics.error();
      toast.error('Failed to save changes');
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
