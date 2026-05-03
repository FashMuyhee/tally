import { useEffect, useState } from 'react';
import { getUser } from '@/db/queries';

/**
 * Hook that checks if the user has completed the onboarding process.
 */
export default function useOnboardingGuard() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    getUser().then((user) => {
      setOnboarded(!!user?.onboardingComplete);
      setReady(true);
    });
  }, []);

  return {
    ready,
    onboarded,
  };
}
