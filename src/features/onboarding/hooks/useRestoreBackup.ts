import { router } from 'expo-router';
import { CloudIcon as Cloud, HardDriveIcon as HardDrive } from 'lucide-nativewind';
import { useState } from 'react';
import { Alert } from 'react-native';
import {
  haptics,
  restoreFromLocal,
  getLatestLocalBackup,
  restoreFromOnline,
  onlineBackupExists,
  getOnlineBackupDate,
} from '@/lib';
import { toast } from 'react-native-pretty-toast';

export type RestoreSource = 'local' | 'online';

export interface RestoreOption {
  source: RestoreSource;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ size: number; className: string; strokeWidth: number }>;
}

export function useRestoreBackup() {
  const [visible, setVisible] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [options, setOptions] = useState<RestoreOption[]>([]);

  async function open() {
    setVisible(true);
    setLoadingOptions(true);

    try {
      const discovered: RestoreOption[] = [];

      const local = getLatestLocalBackup();
      if (local) {
        discovered.push({
          source: 'local',
          label: 'Local backup',
          sublabel: 'Saved on this device',
          icon: HardDrive,
        });
      }

      try {
        const [exists, date] = await Promise.all([onlineBackupExists(), getOnlineBackupDate()]);
        if (exists) {
          discovered.push({
            source: 'online',
            label: 'Online backup',
            sublabel: date ? `Last saved ${date.toLocaleDateString()}` : 'Available in Firebase',
            icon: Cloud,
          });
        }
      } catch {
        // Firebase unreachable — omit online option silently
      }

      setOptions(discovered);
    } finally {
      setLoadingOptions(false);
    }
  }

  function close() {
    if (!restoring) setVisible(false);
  }

  async function restore(source: RestoreSource) {
    setRestoring(true);
    try {
      if (source === 'local') {
        const backup = getLatestLocalBackup();
        if (!backup) throw new Error('No local backup found');
        restoreFromLocal(backup.uri);
      } else {
        await restoreFromOnline();
      }
      haptics.success();
      setVisible(false);
      toast.success('Backup restored successfully');
      router.replace('/(tabs)');
    } catch (err) {
      haptics.error?.();
      toast.error('Restore failed');
    } finally {
      setRestoring(false);
    }
  }

  return { visible, loadingOptions, restoring, options, open, close, restore };
}
