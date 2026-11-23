import { router } from 'expo-router';
import { useState } from 'react';
import { toast } from 'sonner-native';
import { insertDebt } from '@/db/queries';
import { DATE_KEY, DebtDirection, haptics } from '@/lib';
import { addDays, format } from 'date-fns';
import { useAppStore } from '@/stores';

/** State and save logic for the add-debt form. */
export function useCreateDebt() {
  const authUser = useAppStore((s) => s.authUser);

  const [direction, setDirection] = useState<DebtDirection>(DebtDirection.OwedToMe);
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [hasDueDate, setHasDueDate] = useState(false);
  // A week out rather than today: a debt due the moment it is written down is
  // the exception, and starting on today made the picker look stuck in the past.
  const [dueDate, setDueDate] = useState(() => addDays(new Date(), 7));
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    const num = parseFloat(amount);
    if (!personName.trim()) {
      haptics.error();
      toast.error('Who is this with?');
      return;
    }
    if (!num || num <= 0) {
      haptics.error();
      toast.error('Enter an amount greater than zero');
      return;
    }
    if (!authUser) return;

    setSaving(true);
    try {
      await insertDebt(authUser.uid, {
        id: `debt_${Date.now()}`,
        direction,
        personName: personName.trim(),
        amount: num,
        note: note.trim() || null,
        // `format`, not `toISOString`: the latter converts to UTC first, which
        // files a late-evening date under the following day.
        dueDate: hasDueDate ? format(dueDate, DATE_KEY) : null,
      });
      haptics.success();
      toast.success(
        direction === DebtDirection.OwedToMe ? 'Noted — they owe you' : 'Noted — you owe them',
      );
      router.back();
    } catch {
      haptics.error();
      toast.error('Something went wrong saving that — please try again');
    } finally {
      setSaving(false);
    }
  }

  return {
    direction,
    setDirection,
    personName,
    setPersonName,
    amount,
    setAmount,
    note,
    setNote,
    hasDueDate,
    setHasDueDate,
    dueDate,
    setDueDate,
    saving,
    handleSave,
  };
}
