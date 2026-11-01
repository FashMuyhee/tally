import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { format } from 'date-fns';
import { toast } from 'sonner-native';
import { updateTransaction, type TransactionWithCategory } from '@/db/queries';
import type { LineItem } from '@/db/schema';
import {
  addPeriod,
  anchorDayOf,
  DATE_KEY,
  cleanTags,
  describeItems,
  type EntryMode,
  itemsTotal,
  deleteReceiptFiles,
  diffReceipts,
  formatDisplayAmount,
  haptics,
  isAssignableBudgetMonth,
  nextBudgetMonth,
  isRecurringPeriod,
  RecurringPeriod,
  suggestMerchants,
  suggestTags,
  uploadReceipts,
} from '@/lib';
import { useAppStore, useDataStore } from '@/stores';
import { useJoinedTransactions } from '@/stores/useDataStore';
import { useBudgetAlert } from './useBudgetAlert';
import { useItemList } from './useItemList';
import { useReceipts } from './useReceipts';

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
 * The description as the user typed it. A list saved without one was named
 * from its items — `Batteries + 2 more` — and loading that back as if typed
 * would freeze it: remove a line and the row would still say "+ 2 more". Left
 * blank, it is derived again from whatever the list holds at save.
 */
function typedMerchant(tx: TransactionWithCategory): string {
  const merchant = tx.merchant ?? '';
  return tx.items?.length && merchant === describeItems(tx.items) ? '' : merchant;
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
  const txsLoaded = useDataStore((s) => s.loaded.transactions);
  const allTransactions = useDataStore((s) => s.transactions);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);

  const tx = useMemo(() => transactions.find((t) => t.id === id) ?? null, [transactions, id]);
  const [saving, setSaving] = useState(false);

  // Seeded in the initialiser, not an effect: the row is already in the store
  // when this mounts, so the fields are correct on the first paint rather than
  // blank for a frame.
  const [expression, setExpression] = useState(() => (tx ? String(tx.amount) : ''));
  const [amount, setAmount] = useState(() => (tx ? String(tx.amount) : '0'));
  const [selectedCat, setSelectedCat] = useState<string | null>(() => tx?.categoryId ?? null);
  const [merchant, setMerchant] = useState(() => (tx ? typedMerchant(tx) : ''));
  const [note, setNote] = useState(() => tx?.note ?? '');
  const [tags, setTags] = useState<string[]>(() => tx?.tags ?? []);
  const [recurring, setRecurring] = useState(() => !!tx?.isRecurring);
  const [recurringPeriod, setRecurringPeriod] = useState<RecurringPeriod>(() =>
    isRecurringPeriod(tx?.recurringPeriod) ? tx.recurringPeriod : RecurringPeriod.Monthly,
  );
  const [date, setDate] = useState(() => (tx ? toDateTime(tx) : new Date()));
  const [budgetMonth, setBudgetMonth] = useState<string | null>(() => tx?.budgetMonth ?? null);
  const [entryMode, setEntryMode] = useState<EntryMode>(() =>
    tx?.items?.length ? 'items' : 'amount',
  );
  const itemList = useItemList(tx?.items ?? []);
  const resetItems = itemList.reset;
  const [uploading, setUploading] = useState(false);
  const receipts = useReceipts(tx?.receipts ?? []);
  const hydrateReceipts = receipts.hydrate;
  const announceBudget = useBudgetAlert();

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
    setMerchant(typedMerchant(tx));
    setNote(tx.note ?? '');
    setTags(tx.tags ?? []);
    setRecurring(!!tx.isRecurring);
    setRecurringPeriod(
      isRecurringPeriod(tx.recurringPeriod) ? tx.recurringPeriod : RecurringPeriod.Monthly,
    );
    setDate(toDateTime(tx));
    setBudgetMonth(tx.budgetMonth ?? null);
    hydrateReceipts(tx.receipts ?? []);
    setEntryMode(tx.items?.length ? 'items' : 'amount');
    resetItems(tx.items ?? []);
  }, [tx, hydrateReceipts, resetItems]);

  /** Same hand-off as the add form: the list's total becomes the numpad figure. */
  function handleEntryModeChange(mode: EntryMode) {
    if (mode === 'amount' && itemList.total > 0) {
      setExpression(String(itemList.total));
      setAmount(String(itemList.total));
    }
    setEntryMode(mode);
  }

  const displayAmount = formatDisplayAmount(amount);

  /**
   * Categories matching the transaction's type, with a stable identity so
   * `CategoryGrid` stays memoised while the user types in the fields below it.
   * Falls back to the full list if the type has none of its own.
   */
  // Same rows already in the store, so neither suggestion costs a read.
  const merchantSuggestions = useMemo(
    () => suggestMerchants(allTransactions, merchant),
    [allTransactions, merchant],
  );
  const suggestTagsFor = useCallback(
    (query: string) => suggestTags(allTransactions, query, tags),
    [allTransactions, tags],
  );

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
    const itemised = entryMode === 'items';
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
        toast.error('Add at least one item, or switch to a single amount');
        return;
      }
    }

    const num = itemised ? itemsTotal(items) : parseFloat(amount);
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

    if (!selectedCat || !categories.some((c) => c.id === selectedCat)) {
      haptics.error();
      toast.error('Pick a category before saving');
      return;
    }

    const uid = authUser!.uid;
    const { drafts, kept, removed } = diffReceipts(receipts.items, tx?.receipts ?? []);
    // `format`, not `toISOString`: the latter converts to UTC first, so a
    // transaction entered just after midnight local time was filed under the
    // previous day — and with it, sometimes the previous month's budget.
    const dateKey = format(date, DATE_KEY);
    if (!isAssignableBudgetMonth(dateKey, budgetMonth)) {
      haptics.error();
      toast.error('Choose the transaction month or the following month');
      return;
    }

    // Turning the toggle off has to clear the schedule too, or `RecurrenceSync`
    // keeps a due date for a series that no longer exists. Turning it on, or
    // changing the period, restarts the schedule from this transaction's date.
    const periodChanged = recurring && tx?.recurringPeriod !== recurringPeriod;
    const startedRepeating = recurring && !tx?.isRecurring;
    const rescheduled = periodChanged || startedRepeating || dateKey !== tx?.date;
    const recurringNextDate = !recurring
      ? null
      : rescheduled
        ? addPeriod(dateKey, recurringPeriod, anchorDayOf(dateKey))
        : (tx?.recurringNextDate ?? addPeriod(dateKey, recurringPeriod, anchorDayOf(dateKey)));

    setSaving(true);
    try {
      // New photos go up first: the document must never name a Storage object
      // that does not exist yet. Removed ones are deleted only after the
      // document has stopped pointing at them.
      let finalReceipts = kept;
      if (drafts.length > 0) {
        setUploading(true);
        try {
          finalReceipts = [...kept, ...(await uploadReceipts(uid, id!, drafts))];
        } catch {
          toast.error('Could not upload the new photos — the rest of your changes were saved');
        } finally {
          setUploading(false);
        }
      }

      await updateTransaction(uid, id!, {
        amount: num,
        categoryId: selectedCat,
        merchant: description,
        note: note.trim() || null,
        tags: cleanTags(tags),
        // Saving as a single amount is what turns a list back into one figure.
        items,
        date: dateKey,
        budgetMonth,
        time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
        isRecurring: recurring,
        recurringPeriod: recurring ? recurringPeriod : null,
        recurringNextDate,
        receipts: finalReceipts,
      });

      if (removed.length > 0) await deleteReceiptFiles(removed);

      const announced = announceBudget({
        categoryId: selectedCat,
        categoryName: categories.find((c) => c.id === selectedCat)?.name ?? 'this category',
        date: dateKey,
        budgetMonth,
        amount: num,
        type: tx?.type ?? '',
        excludeTransactionId: id!,
      });

      if (!announced) {
        haptics.success();
        toast.success('Changes saved successfully');
      }
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong saving your changes — please try again');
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
    tx,
    typeCategories,
    loading: !txsLoaded && !tx,
    saving,
    scrollRef,
    entryMode,
    handleEntryModeChange,
    itemList,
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
    /** True only while receipt photos are in flight — the save itself is done. */
    uploading,
    handleSave,
  };
}
