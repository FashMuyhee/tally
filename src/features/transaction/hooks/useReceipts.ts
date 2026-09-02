import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner-native';
import type { ReceiptImage } from '@/db/schema';
import {
  MAX_RECEIPTS,
  ReceiptPermissionError,
  captureReceipt,
  haptics,
  pickReceiptsFromLibrary,
  type ReceiptItem,
} from '@/lib';

function asSaved(receipts: ReceiptImage[]): ReceiptItem[] {
  return receipts.map((r) => ({ ...r, local: false as const }));
}

/**
 * Holds the receipt photos attached to a transaction form.
 *
 * Photos are compressed the moment they are chosen, not at save time, so the
 * thumbnail appears immediately and the save only has to move already-small
 * files. Uploading is the caller's job — this hook never touches the network.
 */
export function useReceipts(initial: ReceiptImage[] = []) {
  const [items, setItems] = useState<ReceiptItem[]>(() => asSaved(initial));
  const [busy, setBusy] = useState(false);

  /** Guards the async picker against a double tap opening two pickers. */
  const openRef = useRef(false);

  const remaining = MAX_RECEIPTS - items.length;

  const run = useCallback(
    async (
      pick: (
        limit: number,
      ) => Promise<{ id: string; uri: string; width: number; height: number }[]>,
    ) => {
      if (openRef.current) return;
      if (remaining <= 0) {
        haptics.error();
        toast.error(`You can attach up to ${MAX_RECEIPTS} photos`);
        return;
      }

      openRef.current = true;
      setBusy(true);
      try {
        const picked = await pick(remaining);
        if (picked.length === 0) return;
        haptics.success();
        setItems((prev) => [...prev, ...picked.map((p) => ({ ...p, local: true as const }))]);
      } catch (err) {
        haptics.error();
        if (err instanceof ReceiptPermissionError) {
          toast.error(
            err.kind === 'camera'
              ? 'Tally needs camera access to photograph a receipt'
              : 'Tally needs photo access to attach a receipt',
          );
        } else {
          toast.error('Could not attach that photo — please try again');
        }
      } finally {
        openRef.current = false;
        setBusy(false);
      }
    },
    [remaining],
  );

  const addFromLibrary = useCallback(() => run((limit) => pickReceiptsFromLibrary(limit)), [run]);
  const addFromCamera = useCallback(() => run(() => captureReceipt()), [run]);

  const remove = useCallback((id: string) => {
    haptics.tap();
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const reset = useCallback((next: ReceiptImage[] = []) => setItems(asSaved(next)), []);

  return {
    items,
    remaining,
    busy,
    addFromLibrary,
    addFromCamera,
    remove,
    reset,
    /** Replaces the list wholesale — used when a cold start hydrates the form late. */
    hydrate: reset,
  };
}
