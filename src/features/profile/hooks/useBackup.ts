import { useCallback, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { backupLocally, restoreFromLocal, getLatestLocalBackup } from '@/lib/local-backup';
import { backupOnline, restoreFromOnline, getOnlineBackupDate } from '@/lib/online-backup';
import { updateUser } from '@/db/queries';
import { useAppStore } from '@/stores';

function toLabel(ts: string | null): string | null {
  if (!ts) return null;
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

export function useBackup() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);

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

  // ─── Local backup ───────────────────────────────────────────────────────────

  const runLocalBackup = useCallback(async () => {
    if (backingUpLocal) return;
    setBackingUpLocal(true);
    setError(null);
    try {
      const entry = backupLocally();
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

  const runLocalRestore = useCallback(async (backupUri: string) => {
    if (restoringLocal) return;
    setRestoringLocal(true);
    setError(null);
    try {
      restoreFromLocal(backupUri);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Local restore failed');
    } finally {
      setRestoringLocal(false);
    }
  }, [restoringLocal]);

  // ─── Online backup ──────────────────────────────────────────────────────────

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Online backup failed');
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Online restore failed');
    } finally {
      setRestoringOnline(false);
    }
  }, [restoringOnline]);

  // ─── Toggle online backup ───────────────────────────────────────────────────

  const enableOnlineBackup = useCallback(async () => {
    setOnlineBackupEnabled(true);
    await updateUser({ onlineBackupEnabled: true });
    if (user) setUser({ ...user, onlineBackupEnabled: true });
    // Kick off first upload immediately
    await runOnlineBackup();
  }, [user, runOnlineBackup]);

  const disableOnlineBackup = useCallback(async () => {
    setOnlineBackupEnabled(false);
    await updateUser({ onlineBackupEnabled: false });
    if (user) setUser({ ...user, onlineBackupEnabled: false });
  }, [user]);

  return {
    // State
    onlineBackupEnabled,
    lastLocalBackup,
    lastOnlineBackup,
    localBackupLabel,
    onlineBackupLabel,
    // Loading flags
    backingUpLocal,
    backingUpOnline,
    restoringLocal,
    restoringOnline,

    // Error
    error,
    clearError: () => setError(null),

    // Actions
    runLocalBackup,
    runLocalRestore,
    runOnlineBackup,
    runOnlineRestore,
    enableOnlineBackup,
    disableOnlineBackup,
  };
}
