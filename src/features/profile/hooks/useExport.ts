import { useState } from 'react';
import { Platform } from 'react-native';
import { exportAndShare } from '@/lib/data-transfer';
import { haptics } from '@/lib';
import { toast } from 'react-native-pretty-toast';

export function useExport() {
  const [exporting, setExporting] = useState(false);

  async function runExport() {
    if (exporting) return;
    setExporting(true);
    try {
      await exportAndShare();
      haptics.success();
      if (Platform.OS === 'android') {
        toast.success('Saved to Downloads/Tally');
      }
    } catch (err) {
      haptics.error?.();
      const msg = err instanceof Error ? err.message : 'Export failed';
      toast.error(msg);
    } finally {
      setExporting(false);
    }
  }

  return { exporting, runExport };
}
