import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useToday() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(
      () => setNow(new Date()),
      Math.max(0, midnight.getTime() - Date.now()) + 100,
    );
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [now]);

  return now;
}
