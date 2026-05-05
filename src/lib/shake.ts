import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { useAppStore } from '@/stores';

const THRESHOLD = 1.8;   // G-force delta that counts as a shake
const COOLDOWN_MS = 1200; // Ignore subsequent shakes within this window

export function useShakeToTogglePrivacy() {
  const setPrivacyMode = useAppStore((s) => s.setPrivacyMode);
  const privacyMode = useAppStore((s) => s.privacyMode);
  const lastShakeAt = useRef(0);

  useEffect(() => {
    Accelerometer.setUpdateInterval(100);

    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const total = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (total > THRESHOLD && now - lastShakeAt.current > COOLDOWN_MS) {
        lastShakeAt.current = now;
        // Toggle privacy mode
        useAppStore.setState((s) => ({ privacyMode: !s.privacyMode }));
      }
    });

    // Exit privacy mode whenever app goes to background
    const appSub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') {
        useAppStore.setState({ privacyMode: false });
      }
    });

    return () => {
      sub.remove();
      appSub.remove();
    };
  }, []);
}
