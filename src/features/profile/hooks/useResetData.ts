import { router } from 'expo-router';
import { useState } from 'react';
import { toast } from 'sonner-native';
import { budgetsRef, categoriesRef, createBatch, transactionsRef } from '@/db/client';
import { seedUserData } from '@/db/seed';
import { getDocs } from '@react-native-firebase/firestore';
import type { TransactionDoc } from '@/db/schema';
import { deleteReceiptFiles, haptics } from '@/lib';
import { useAppStore } from '@/stores';
import type { ResetPhase } from '../components';

/** Firestore's hard limit on operations in a single write batch. */
const BATCH_LIMIT = 500;

/**
 * A small account finishes resetting in well under a second, which turns the
 * whole sequence into a flicker. Hold the overlay long enough to be read.
 */
const MIN_RESET_MS = 1800;
const DONE_HOLD_MS = 900;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Drives "Reset all data": wipes every transaction, budget and category for the
 * account, re-seeds the defaults, and reports progress to `ResetOverlay`.
 */
export function useResetData() {
  const authUser = useAppStore((s) => s.authUser);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [phase, setPhase] = useState<ResetPhase>('reading');
  const [progress, setProgress] = useState(0);
  const [deleted, setDeleted] = useState(0);
  const [total, setTotal] = useState(0);

  async function run() {
    if (!authUser) return;
    const uid = authUser.uid;

    // The confirm sheet has already animated out by the time this runs, so
    // without a cover the app looked idle while a large account was being
    // deleted in chunks, and nothing said the work was still going.
    setPhase('reading');
    setProgress(0);
    setDeleted(0);
    setTotal(0);
    setResetting(true);
    const startedAt = Date.now();

    try {
      const [txSnap, catSnap, budSnap] = await Promise.all([
        getDocs(transactionsRef(uid)),
        getDocs(categoriesRef(uid)),
        getDocs(budgetsRef(uid)),
      ]);

      // Receipt photos live in Storage, not Firestore, so the batch below does
      // not touch them — collect them before the documents that name them go.
      const receipts = txSnap.docs.flatMap((d) => (d.data() as TransactionDoc).receipts ?? []);

      // Firestore caps a write batch at 500 operations, so an account with more
      // than that many documents used to fail the whole reset and fall into the
      // generic error toast. Commit in chunks instead, and report each one.
      const refs = [...txSnap.docs, ...catSnap.docs, ...budSnap.docs].map((d) => d.ref);
      setTotal(refs.length);
      setPhase('deleting');

      for (let i = 0; i < refs.length; i += BATCH_LIMIT) {
        const chunk = refs.slice(i, i + BATCH_LIMIT);
        // Reported before the commit, not after: the label reads "Removing X
        // of Y", so X is what is in flight. Counting completions instead left
        // every account under one batch showing "0 of N" for the whole phase.
        const reached = i + chunk.length;
        setDeleted(reached);
        setProgress(reached / refs.length);

        const batch = createBatch();
        chunk.forEach((ref) => batch.delete(ref));
        await batch.commit();
      }

      if (receipts.length > 0) await deleteReceiptFiles(receipts);

      setPhase('restoring');
      await seedUserData(uid);

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_RESET_MS) await delay(MIN_RESET_MS - elapsed);

      setPhase('done');
      haptics.success();
      await delay(DONE_HOLD_MS);

      setResetting(false);
      // Profile is now describing an account that no longer has anything in it.
      // Land on the dashboard, which explains what to do next.
      router.push('/(tabs)' as never);
    } catch {
      setResetting(false);
      haptics.error();
      toast.error('Something went wrong during reset — please try again');
    }
  }

  return {
    confirmOpen,
    openConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
    /** Dismisses the sheet, then runs the wipe behind the overlay. */
    confirmReset: () => {
      setConfirmOpen(false);
      run();
    },
    overlay: { visible: resetting, phase, progress, deleted, total },
  };
}
