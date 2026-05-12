import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { backupLocally, restoreFromLocal } from '@/lib/local-backup';
import { backupOnline, restoreFromOnline, getOnlineBackupDate } from '@/lib/online-backup';
import { getUser, updateUser } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { toast } from 'sonner-native';

function toLabel(ts: string | null): string | null {
  if (!ts) return null;
  return formatDistanceToNow(new Date(ts), { addSuffix: true, });
}

export function useBackup() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const bumpMutation = useAppStore((s) => s.bumpMutation);

  const onlineBackupEnabled = useAppStore((s) => s.onlineBackupEnabled);
  const setOnlineBackupEnabled = useAppStore((s) => s.setOnlineBackupEnabled);

  const lastLocalBackup = useAppStore((s) => s.lastLocalBackup);
  const setLastLocalBackup = useAppStore((s) => s.setLastLocalBackup);

  const lastOnlineBackup = useAppStore((s) => s.lastOnlineBackup);
  const setLastOnlineBackup = useAppStore((s) => s.setLastOnlineBackup);

  const [backingUpLocal, setBackingUpLocal] = useState(false);
  const [backingUpOnline, setBackingUpOnline] = useState(false);
  const [restoringLocal, setRestoringLocal] = useState(false);
  const [restoringOnline, setRestoringOnline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const localBackupLabel = toLabel(lastLocalBackup);
  const onlineBackupLabel = toLabel(lastOnlineBackup);

  // ─── Shared post-restore handler ────────────────────────────────────────────

  async function onRestoreSuccess() {
    const restoredUser = await getUser();
    setUser(restoredUser);
    bumpMutation();
    haptics.success();
    toast.success('Your data has been restored successfully');
    router.replace('/(tabs)');
  }

  // ─── Local backup ────────────────────────────────────────────────────────────

  const runLocalBackup = useCallback(async () => {
    if (backingUpLocal) return;
    setBackingUpLocal(true);
    setError(null);
    try {
      const entry = await backupLocally();
      const ts = entry.createdAt.toISOString();
      setLastLocalBackup(ts);
      await updateUser({ lastLocalBackup: ts });
      if (user) setUser({ ...user, lastLocalBackup: ts });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Local backup failed');
    } finally {
      setBackingUpLocal(false);
    }
  }, [backingUpLocal, user]);

  const runLocalRestore = useCallback(
    async (backupUri: string) => {
      if (restoringLocal) return;
      setRestoringLocal(true);
      setError(null);
      try {
        await restoreFromLocal(backupUri);
        await onRestoreSuccess();
      } catch (err) {
        haptics.error?.();
        setError(err instanceof Error ? err.message : 'Local restore failed');
        toast.error('Restore failed — the backup file may be corrupted or missing');
      } finally {
        setRestoringLocal(false);
      }
    },
    [restoringLocal],
  );

  // ─── Online backup ───────────────────────────────────────────────────────────

  const runOnlineBackup = useCallback(async () => {
    if (backingUpOnline) return;
    setBackingUpOnline(true);
    setError(null);
    try {
      await backupOnline();
      const date = await getOnlineBackupDate();
      const ts = (date ?? new Date()).toISOString();
      setLastOnlineBackup(ts);
      await updateUser({ lastOnlineBackup: ts });
      if (user) setUser({ ...user, lastOnlineBackup: ts });
      haptics.success();
      toast.success('Online backup saved to the cloud');
    } catch (err) {
      haptics.error?.();
      setError(err instanceof Error ? err.message : 'Online backup failed');
      toast.error("Couldn't reach the cloud — check your internet connection and try again");
    } finally {
      setBackingUpOnline(false);
    }
  }, [backingUpOnline, user]);

  const runOnlineRestore = useCallback(async () => {
    if (restoringOnline) return;
    setRestoringOnline(true);
    setError(null);
    try {
      await restoreFromOnline();
      await onRestoreSuccess();
    } catch (err) {
      haptics.error?.();
      setError(err instanceof Error ? err.message : 'Online restore failed');
      toast.error("Couldn't restore from the cloud — check your connection and try again");
    } finally {
      setRestoringOnline(false);
    }
  }, [restoringOnline]);

  // ─── Toggle online backup ────────────────────────────────────────────────────

  const enableOnlineBackup = useCallback(async () => {
    setOnlineBackupEnabled(true);
    await updateUser({ onlineBackupEnabled: true });
    if (user) setUser({ ...user, onlineBackupEnabled: true });
    await runOnlineBackup();
  }, [user, runOnlineBackup]);

  const disableOnlineBackup = useCallback(async () => {
    setOnlineBackupEnabled(false);
    await updateUser({ onlineBackupEnabled: false });
    if (user) setUser({ ...user, onlineBackupEnabled: false });
  }, [user]);

  return {
    onlineBackupEnabled,
    lastLocalBackup,
    lastOnlineBackup,
    localBackupLabel,
    onlineBackupLabel,
    backingUpLocal,
    backingUpOnline,
    restoringLocal,
    restoringOnline,
    error,
    clearError: () => setError(null),
    runLocalBackup,
    runLocalRestore,
    runOnlineBackup,
    runOnlineRestore,
    enableOnlineBackup,
    disableOnlineBackup,
  };
}
