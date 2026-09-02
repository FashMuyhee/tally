import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { updateTransaction, type TransactionWithCategory } from '@/db/queries';
import { formatDisplayAmount, haptics } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';
import { useJoinedTransactions } from '@/stores/useDataStore';

/**
 * Combines a transaction's `date` ("2026-09-02") and `time` ("14:30") — stored
 * separately — back into the single Date the pickers work with.
 */
function toDateTime(tx: TransactionWithCategory): Date {
  const d = tx.date ? new Date(tx.date) : new Date();
  if (tx.date && tx.time) {
    const [h, m] = tx.time.split(':').map(Number);
    d.setHours(h, m);
  }
  return d;
}

/**
 * Backs the edit-transaction form.
 *
 * The row comes from the synced store, so the form is filled on the very first
 * frame — this used to `getDoc` the transaction behind a full-screen spinner
 * before it could show the user their own numbers.
 */
export function useEditTransaction() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const authUser = useAppStore((s) => s.authUser);
  const categories = useDataStore((s) => s.categories);
  const transactions = useJoinedTransactions();
  const isLoaded = useDataStore((s) => s.isLoaded);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);

  const tx = useMemo(() => transactions.find((t) => t.id === id) ?? null, [transactions, id]);
  const [saving, setSaving] = useState(false);

  // Seeded in the initialiser, not an effect: the row is already in the store
  // when this mounts, so the fields are correct on the first paint rather than
  // blank for a frame.
  const [expression, setExpression] = useState(() => (tx ? String(tx.amount) : ''));
  const [amount, setAmount] = useState(() => (tx ? String(tx.amount) : '0'));
  const [selectedCat, setSelectedCat] = useState<string | null>(() => tx?.categoryId ?? null);
  const [merchant, setMerchant] = useState(() => tx?.merchant ?? '');
  const [note, setNote] = useState(() => tx?.note ?? '');
  const [recurring, setRecurring] = useState(() => !!tx?.isRecurring);
  const [date, setDate] = useState(() => (tx ? toDateTime(tx) : new Date()));

  /**
   * Only fires when the row was not in the store at mount — a cold start that
   * lands straight on this screen. The ref keeps it one-shot per transaction so
   * a later snapshot cannot overwrite what the user is typing.
   */
  const hydratedId = useRef<string | null>(tx?.id ?? null);
  useEffect(() => {
    if (!tx || hydratedId.current === tx.id) return;
    hydratedId.current = tx.id;

    setAmount(String(tx.amount));
    setExpression(String(tx.amount));
    setSelectedCat(tx.categoryId);
    setMerchant(tx.merchant ?? '');
    setNote(tx.note ?? '');
    setRecurring(!!tx.isRecurring);
    setDate(toDateTime(tx));
  }, [tx]);

  const displayAmount = formatDisplayAmount(amount);

  /**
   * Categories matching the transaction's type, with a stable identity so
   * `CategoryGrid` stays memoised while the user types in the fields below it.
   * Falls back to the full list if the type has none of its own.
   */
  const typeCategories = useMemo(() => {
    if (!tx) return categories;
    const forType = categories.filter((c) => c.type === tx.type);
    return forType.length > 0 ? forType : categories;
  }, [categories, tx]);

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
    typeCategories,
    loading: !isLoaded && !tx,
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
