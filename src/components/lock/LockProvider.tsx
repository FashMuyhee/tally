import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAppStore } from '@/stores';
import { LockScreen } from './LockScreen';

/** Background grace period before the lock screen appears (ms) */
const GRACE_MS = 3 * 60 * 1000; // 3 minutes

type BiometricType = 'face' | 'fingerprint';

interface LockContextValue {
  /** Call to immediately lock the app (e.g. from a "Lock now" button) */
  lockNow: () => void;
}

const LockContext = createContext<LockContextValue>({ lockNow: () => {} });

export function useLock() {
  return useContext(LockContext);
}

export function LockProvider({ children }: { children: React.ReactNode }) {
  const appLockEnabled = useAppStore((s) => s.appLockEnabled);
  const user = useAppStore((s) => s.user);

  const [locked, setLocked] = useState(false);
  const [biometricType, setBiometricType] = useState<BiometricType>('fingerprint');
  const [authenticating, setAuthenticating] = useState(false);

  const backgroundedAt = useRef<number | null>(null);

  // Detect the enrolled biometric type. Prefer fingerprint when both are
  // present — on Android a device can report face support in hardware while
  // only fingerprint is actually enrolled and usable.
  useEffect(() => {
    LocalAuthentication.supportedAuthenticationTypesAsync().then((types) => {
      const hasFingerprint = types.includes(
        LocalAuthentication.AuthenticationType.FINGERPRINT
      );
      const hasFace = types.includes(
        LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
      );
      // Only fall back to face when fingerprint is genuinely absent
      setBiometricType(hasFingerprint || !hasFace ? 'fingerprint' : 'face');
    });
  }, []);

  // Lock on first mount if enabled and user is onboarded
  useEffect(() => {
    if (appLockEnabled && user?.onboardingComplete) {
      setLocked(true);
    }
  }, [appLockEnabled, user?.onboardingComplete]);

  // Lock when app returns from background beyond the grace period
  useEffect(() => {
    function handleAppStateChange(next: AppStateStatus) {
      if (next === 'background' || next === 'inactive') {
        backgroundedAt.current = Date.now();
      } else if (next === 'active') {
        if (!appLockEnabled) return;
        const elapsed = backgroundedAt.current
          ? Date.now() - backgroundedAt.current
          : Infinity;
        if (elapsed >= GRACE_MS) {
          setLocked(true);
        }
        backgroundedAt.current = null;
      }
    }

    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [appLockEnabled]);

  const authenticate = useCallback(async () => {
    if (authenticating) return;
    setAuthenticating(true);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Tally',
        fallbackLabel: 'Use Passcode',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });
      if (result.success) {
        setLocked(false);
      }
    } catch {
      // Auth error — keep locked, let user retry
    } finally {
      setAuthenticating(false);
    }
  }, [authenticating]);

  // Auto-trigger biometric prompt when lock screen appears
  useEffect(() => {
    if (locked) {
      // Small delay so the lock screen has rendered before the system prompt appears
      const t = setTimeout(() => authenticate(), 400);
      return () => clearTimeout(t);
    }
  }, [locked]);

  const lockNow = useCallback(() => {
    if (appLockEnabled) setLocked(true);
  }, [appLockEnabled]);

  return (
    <LockContext.Provider value={{ lockNow }}>
      {children}
      {locked && (
        <LockScreen
          name={user?.name ?? ''}
          biometricType={biometricType}
          onUnlock={authenticate}
        />
      )}
    </LockContext.Provider>
  );
}
