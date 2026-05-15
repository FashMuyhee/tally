import { useState } from 'react';
import { router } from 'expo-router';
import {
  pickAndParseExport,
  applyImport,
  ImportValidationError,
  type TallyExport,
} from '@/lib/data-transfer';
import { getUser } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { toast } from 'sonner-native';

type ImportStep = 'idle' | 'picking' | 'preview' | 'importing' | 'error';

export function useImport() {
  const setUser = useAppStore((s) => s.setUser);
  const bumpMutation = useAppStore((s) => s.bumpMutation);

  const [step, setStep] = useState<ImportStep>('idle');
  const [preview, setPreview] = useState<TallyExport | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const visible = step !== 'idle';

  function open() {
    setStep('picking');
    setPreview(null);
    setErrorMessage(null);
    setTimeout(pickFile, 0);
  }

  function close() {
    if (step === 'importing') return;
    setStep('idle');
    setPreview(null);
    setErrorMessage(null);
  }

  async function pickFile() {
    try {
      const data = await pickAndParseExport();
      setPreview(data);
      setStep('preview');
    } catch (err) {
      if (err instanceof ImportValidationError && err.message === 'No file selected') {
        setStep('idle');
        return;
      }
      setErrorMessage(err instanceof Error ? err.message : 'Could not read file');
      setStep('error');
    }
  }

  async function confirmImport() {
    if (!preview || step === 'importing') return;
    setStep('importing');
    try {
      await applyImport(preview);
      const user = await getUser();
      setUser(user);
      bumpMutation();
      haptics.success();
      toast.success('Your data has been imported and restored');
      router.replace('/(tabs)');
    } catch (err) {
      haptics.error?.();
      setErrorMessage(err instanceof Error ? err.message : 'Import failed');
      setStep('error');
    }
  }

  function retry() {
    setStep('picking');
    setErrorMessage(null);
    setTimeout(pickFile, 0);
  }

  return {
    visible,
    step,
    preview,
    errorMessage,
    open,
    close,
    confirmImport,
    retry,
  };
}
