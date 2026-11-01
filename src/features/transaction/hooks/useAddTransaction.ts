import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { format } from 'date-fns';
import { toast } from 'sonner-native';
import { insertTransaction, updateTransaction } from '@/db/queries';
import type { LineItem } from '@/db/schema';
import {
  addPeriod,
  anchorDayOf,
  DATE_KEY,
  describeItems,
  diffReceipts,
  cleanTags,
  type EntryMode,
  formatDisplayAmount,
  haptics,
  isAssignableBudgetMonth,
  nextBudgetMonth,
  itemsTotal,
  isBudgetMonth,
  suggestMerchants,
  suggestTags,
  RecurringPeriod,
  TransactionType,
  uploadReceipts,
} from '@/lib';
import { useAppStore, useDataStore } from '@/stores';
import { useBudgetAlert } from './useBudgetAlert';
import { useItemList } from './useItemList';
import { useReceipts } from './useReceipts';

type ActiveType = TransactionType.Expense | TransactionType.Income;

/**
 * Manages all state and save logic for the add-transaction form.
 * Supports both expense and income transaction types via `transactionType`.
 * Validates amount and merchant before inserting into the DB.
 */
export function useAddTransaction() {
  const { budgetMonth: monthParam } = useLocalSearchParams<{ budgetMonth?: string }>();
  const authUser = useAppStore((s) => s.authUser);
  const categories = useDataStore((s) => s.categories);
  const transactions = useDataStore((s) => s.transactions);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);

  const [transactionType, setTransactionType] = useState<ActiveType>(TransactionType.Expense);
  const [entryMode, setEntryMode] = useState<EntryMode>('amount');
  const itemList = useItemList();
  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');
  const [pickedCat, setPickedCat] = useState<string | null>(null);
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [recurring, setRecurring] = useState(false);
  const [recurringPeriod, setRecurringPeriod] = useState<RecurringPeriod>(RecurringPeriod.Monthly);
  const [date, setDate] = useState(new Date());
  const [budgetMonth, setBudgetMonth] = useState<string | null>(() =>
    isBudgetMonth(monthParam) && isAssignableBudgetMonth(format(new Date(), DATE_KEY), monthParam)
      ? monthParam
      : null,
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const receipts = useReceipts();
  const announceBudget = useBudgetAlert();

  const displayAmount = formatDisplayAmount(amount);

  // Suggestions come from what the account has already typed — the same rows
  // already in the store, so neither of these costs a read.
  const merchantSuggestions = useMemo(
    () => suggestMerchants(transactions, merchant),
    [transactions, merchant],
  );
  const suggestTagsFor = useCallback(
    (query: string) => suggestTags(transactions, query, tags),
    [transactions, tags],
  );

  const typeCategories = useMemo(
    () => categories.filter((c) => c.type === transactionType),
    [categories, transactionType],
  );

  /**
   * Resolved rather than stored: default categories are deletable, so a stored
   * id can go stale under the form and would be written as a dangling
   * `categoryId`. Falls back to the type's first category, and is null only
   * while categories are still syncing or the type genuinely has none.
   */
  const selectedCat = useMemo(() => {
    if (pickedCat && typeCategories.some((c) => c.id === pickedCat)) return pickedCat;
    return typeCategories[0]?.id ?? null;
  }, [pickedCat, typeCategories]);

  /** Reset form back to defaults — called after a successful save. */
  function resetForm() {
    setExpression('');
    setAmount('0');
    setMerchant('');
    setNote('');
    setTags([]);
    setRecurring(false);
    setRecurringPeriod(RecurringPeriod.Monthly);
    setDate(new Date());
    setBudgetMonth(
      isBudgetMonth(monthParam) && isAssignableBudgetMonth(format(new Date(), DATE_KEY), monthParam)
        ? monthParam
        : null,
    );
    receipts.reset();
    itemList.reset();
  }

  const handleCategorySelect = useCallback((id: string) => {
    haptics.select();
    setPickedCat(id);
  }, []);

  /** Switches type and resets the category selection to the type's default. */
  function handleTypeChange(type: ActiveType) {
    setTransactionType(type);
    setPickedCat(null);
    // Income is one figure — nobody itemises a salary.
    if (type === TransactionType.Income) setEntryMode('amount');
  }

  /**
   * Switching to a single amount carries the list's total across, so the figure
   * the user was looking at is the one on the numpad. The lines themselves are
   * kept until save, in case they switch straight back.
   */
  function handleEntryModeChange(mode: EntryMode) {
    if (mode === 'amount' && itemList.total > 0) {
      setExpression(String(itemList.total));
      setAmount(String(itemList.total));
    }
    setEntryMode(mode);
  }

  async function handleSave() {
    const itemised = entryMode === 'items' && transactionType === TransactionType.Expense;
    let items: LineItem[] = [];

    if (itemised) {
      const flushed = itemList.flush();
      if (!flushed.ok) {
        haptics.error();
        toast.error(flushed.message);
        return;
      }
      items = flushed.items;
      if (items.length === 0) {
        haptics.error();
        toast.error('Add at least one item to the list');
        return;
      }
    }

    const num = itemised ? itemsTotal(items) : parseFloat(amount);
    // A list does not need naming — "Batteries + 3 more" says what it was.
    const description = merchant.trim() || (itemised ? describeItems(items) : '');

    if (!num || num <= 0) {
      haptics.error();
      toast.error('Please enter an amount greater than zero');
      return;
    }

    if (!description) {
      haptics.error();
      toast.error('Add a merchant name or short title');
      return;
    }

    if (!selectedCat) {
      haptics.error();
      toast.error('Pick a category before saving');
      return;
    }

    const uid = authUser!.uid;
    const txId = `tx_${Date.now()}`;
    const { drafts } = diffReceipts(receipts.items, []);
    // `format`, not `toISOString`: the latter converts to UTC first, so a
    // transaction entered just after midnight local time was filed under the
    // previous day — and with it, sometimes the previous month's budget.
    const dateKey = format(date, DATE_KEY);
    if (!isAssignableBudgetMonth(dateKey, budgetMonth)) {
      haptics.error();
      toast.error('Choose the transaction month or the following month');
      return;
    }

    setSaving(true);
    try {
      // The transaction is written before the photos go up. A Firestore write
      // is offline-first and instant; an upload is neither, and a failed
      // upload must never cost the user the transaction they just entered.
      await insertTransaction(uid, {
        id: txId,
        type: transactionType,
        amount: num,
        categoryId: selectedCat,
        merchant: description,
        note: note.trim() || undefined,
        tags: cleanTags(tags),
        items,
        date: dateKey,
        budgetMonth,
        time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
        isRecurring: recurring,
        recurringPeriod: recurring ? recurringPeriod : null,
        // Seeded here so `RecurrenceSync` knows when the next one is due
        // without having to re-derive it from the original date every launch.
        recurringNextDate: recurring
          ? addPeriod(dateKey, recurringPeriod, anchorDayOf(dateKey))
          : null,
      });

      if (drafts.length > 0) {
        setUploading(true);
        try {
          const uploaded = await uploadReceipts(uid, txId, drafts);
          await updateTransaction(uid, txId, { receipts: uploaded });
        } catch {
          toast.error('Saved, but the photos could not be uploaded — add them again from Edit');
        } finally {
          setUploading(false);
        }
      }

      // A budget warning replaces the plain success toast rather than stacking
      // on top of it — it already says the transaction saved, and it is the
      // half the user needs to read.
      const announced = announceBudget({
        categoryId: selectedCat,
        categoryName: categories.find((c) => c.id === selectedCat)?.name ?? 'this category',
        date: dateKey,
        budgetMonth,
        amount: num,
        type: transactionType,
        excludeTransactionId: txId,
      });

      if (!announced) {
        haptics.success();
        toast.success(
          transactionType === TransactionType.Income ? 'Income recorded' : 'Expense saved',
        );
      }
      resetForm();
    } catch {
      haptics.error();
      toast.error('Something went wrong saving your transaction — please try again');
    } finally {
      setSaving(false);
    }
  }

  function handleDateChange(nextDate: Date) {
    const wasNext = budgetMonth === nextBudgetMonth(format(date, DATE_KEY));
    setDate(nextDate);
    setBudgetMonth(wasNext ? nextBudgetMonth(format(nextDate, DATE_KEY)) : null);
  }

  return {
    scrollRef,
    transactionType,
    handleTypeChange,
    entryMode,
    handleEntryModeChange,
    itemList,
    /** Categories for the active type — stable identity, so `CategoryGrid` can memoise. */
    typeCategories,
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
    tags,
    setTags,
    merchantSuggestions,
    suggestTags: suggestTagsFor,
    recurring,
    setRecurring,
    recurringPeriod,
    setRecurringPeriod,
    date,
    setDate: handleDateChange,
    budgetMonth,
    setBudgetMonth,
    receipts,
    saving,
    /** True only while receipt photos are in flight — the save itself is done. */
    uploading,
    handleSave,
  };
}
