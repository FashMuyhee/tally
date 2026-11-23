import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { useAppStore } from '@/stores';

/** Peak acceleration (in g, gravity included) that counts as a shake. */
const THRESHOLD = 2.2;
/** A deliberate shake is a burst, not one spike — a phone set down hard is one. */
const PEAKS_REQUIRED = 2;
const PEAK_WINDOW_MS = 600;
const COOLDOWN_MS = 1200;

/**
 * Shaking the device toggles privacy mode, but only while the user has the
 * gesture switched on in Profile. When it is off the accelerometer is not
 * subscribed at all, so nothing — not a stray shake, not a background tick —
 * can flip it.
 */
export function useShakeToTogglePrivacy() {
  const enabled = useAppStore((s) => s.shakeToPrivacyEnabled);
  const peaks = useRef<number[]>([]);
  const lastToggleAt = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    Accelerometer.setUpdateInterval(80);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const total = Math.sqrt(x * x + y * y + z * z);
      if (total < THRESHOLD) return;

      const now = Date.now();
      if (now - lastToggleAt.current < COOLDOWN_MS) return;

      peaks.current = [...peaks.current.filter((t) => now - t < PEAK_WINDOW_MS), now];
      if (peaks.current.length < PEAKS_REQUIRED) return;

      peaks.current = [];
      lastToggleAt.current = now;
      useAppStore.setState((s) => ({ privacyMode: !s.privacyMode }));
    });

    return () => sub.remove();
  }, [enabled]);

  // Only a real background leaves privacy mode. iOS also reports `inactive` for
  // the Face ID prompt and Control Center, and dropping out of privacy mode
  // there would show real figures the moment the lock screen cleared.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') useAppStore.setState({ privacyMode: false });
    });
    return () => sub.remove();
  }, []);
}
