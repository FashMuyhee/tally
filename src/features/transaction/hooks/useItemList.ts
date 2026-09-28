import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner-native';
import type { LineItem } from '@/db/schema';
import { haptics, itemsTotal, MAX_ITEMS, newItemId, parseItemEntry } from '@/lib';
import { useAppStore } from '@/stores';

/**
 * Long enough to notice a mis-tap and reach back for it; short enough that the
 * offer is gone before it reads as part of the list.
 */
const UNDO_MS = 5000;

type CommitResult = { ok: true; items: LineItem[] } | { ok: false; message: string };

/**
 * State behind the itemised expense builder: the lines so far, plus the one
 * being typed.
 *
 * `flush` exists for the save path. A user who types a last line and taps Save
 * without pressing Enter meant to include it, so the pending line is committed
 * and the resulting list returned synchronously — the save cannot wait a render
 * for `items` to catch up.
 */
export function useItemList(initial: LineItem[] = []) {
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';
  const [items, setItems] = useState<LineItem[]>(initial);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [amount, setAmount] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [lastRemoved, setLastRemoved] = useState<{ item: LineItem; index: number } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => clearTimeout(undoTimer.current ?? undefined), []);

  const total = useMemo(() => itemsTotal(items), [items]);
  const hasDraft = name.trim().length > 0 || amount.trim().length > 0;

  const clearDraft = useCallback(() => {
    setName('');
    setQuantity(1);
    setAmount('');
    setEditingId(null);
  }, []);

  /** Pure: what the list becomes if the draft is committed, without committing it. */
  function commitDraft(draft: { name: string; quantity: number; amount: string }): CommitResult {
    const value = Number(draft.amount.replace(/,/g, ''));
    const label = draft.name.trim();

    if (!value || value <= 0 || !isFinite(value)) {
      return { ok: false, message: label ? `Add a price for ${label}` : 'Add a price first' };
    }
    if (!editingId && items.length >= MAX_ITEMS) {
      return { ok: false, message: `A list holds up to ${MAX_ITEMS} items` };
    }

    const line: LineItem = {
      id: editingId ?? newItemId(),
      name: label || `Item ${items.length + 1}`,
      quantity: draft.quantity,
      amount: Math.round(value * 100) / 100,
    };
    const next = editingId ? items.map((i) => (i.id === editingId ? line : i)) : [...items, line];
    return { ok: true, items: next };
  }

  function apply(draft: { name: string; quantity: number; amount: string }): boolean {
    const result = commitDraft(draft);
    if (!result.ok) {
      haptics.error();
      toast.error(result.message);
      return false;
    }
    haptics.tap();
    setItems(result.items);
    clearDraft();
    return true;
  }

  /**
   * Enter on the price field. `typed` is the field's text from the submit event
   * itself — a fast typist can press Enter before the last keystroke has
   * rendered into state, and the line would be read one character short.
   */
  function add(typed: string = amount) {
    return apply({ name, quantity, amount: typed });
  }

  /**
   * Enter on the name field. A line typed in one go — `Batteries 2 pcs, 3400` —
   * is added straight away; otherwise the parsed parts are filled in and the
   * caller moves focus to the price. Returns whether the line was added.
   */
  function submitName(typed: string = name): boolean {
    const parsed = parseItemEntry(typed, symbol);
    const nextQty = parsed.quantity ?? quantity;
    const nextAmount = parsed.amount != null ? String(parsed.amount) : amount;

    if (parsed.amount != null && parsed.name) {
      return apply({ name: parsed.name, quantity: nextQty, amount: nextAmount });
    }
    setName(parsed.name || typed);
    setQuantity(nextQty);
    setAmount(nextAmount);
    return false;
  }

  function edit(id: string) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    haptics.select();
    setEditingId(id);
    setName(item.name);
    setQuantity(item.quantity);
    setAmount(String(item.amount));
  }

  function remove(id: string) {
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return;
    const removed = items[index];
    haptics.tap();
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (editingId === id) clearDraft();
    setLastRemoved({ item: removed, index });
    clearTimeout(undoTimer.current ?? undefined);
    undoTimer.current = setTimeout(() => setLastRemoved(null), UNDO_MS);
  }

  function undoRemove() {
    if (!lastRemoved) return;
    const { item, index } = lastRemoved;
    haptics.select();
    clearTimeout(undoTimer.current ?? undefined);
    setLastRemoved(null);
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, item);
      return next;
    });
  }

  /**
   * The list as it should be saved. A half-typed line with no price is an
   * error rather than something silently dropped; an empty draft is ignored.
   */
  function flush(): CommitResult {
    if (!hasDraft) return { ok: true, items };
    // `Rice 5000` typed but never Entered still carries its price in the name.
    const parsed = amount.trim() ? null : parseItemEntry(name, symbol);
    const result = commitDraft(
      parsed?.amount != null
        ? {
            name: parsed.name,
            quantity: parsed.quantity ?? quantity,
            amount: String(parsed.amount),
          }
        : { name, quantity, amount },
    );
    if (result.ok) {
      setItems(result.items);
      clearDraft();
    }
    return result;
  }

  const reset = useCallback(
    (next: LineItem[] = []) => {
      setItems(next);
      clearDraft();
      setLastRemoved(null);
    },
    [clearDraft],
  );

  return {
    items,
    total,
    name,
    setName,
    quantity,
    setQuantity,
    amount,
    setAmount,
    editingId,
    hasDraft,
    add,
    submitName,
    edit,
    cancelEdit: clearDraft,
    remove,
    /** The line just removed, while it can still be put back. */
    lastRemoved: lastRemoved?.item ?? null,
    undoRemove,
    flush,
    reset,
  };
}

export type ItemList = ReturnType<typeof useItemList>;
