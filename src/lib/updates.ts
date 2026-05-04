import * as Updates from 'expo-updates';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';

export function useAppUpdates() {
  const { isUpdateAvailable, isUpdatePending, isChecking, isDownloading } =
    Updates.useUpdates();

  const check = useCallback(async () => {
    if (__DEV__) return;
    try {
      await Updates.checkForUpdateAsync();
    } catch {}
  }, []);

  const download = useCallback(async () => {
    if (__DEV__) return;
    try {
      await Updates.fetchUpdateAsync();
    } catch {}
  }, []);

  const apply = useCallback(async () => {
    try {
      await Updates.reloadAsync();
    } catch {}
  }, []);

  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    return () => sub.remove();
  }, []);

  return { isUpdateAvailable, isUpdatePending, isChecking, isDownloading, download, apply };
}
