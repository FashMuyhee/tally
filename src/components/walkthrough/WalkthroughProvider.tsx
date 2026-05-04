import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { useAppStore } from '@/stores';
import { WALKTHROUGH_STEPS } from './steps';
import { WalkthroughOverlay } from './WalkthroughOverlay';

interface WalkthroughContextValue {
  isActive: boolean;
  currentIndex: number;
}

const WalkthroughContext = createContext<WalkthroughContextValue>({
  isActive: false,
  currentIndex: 0,
});

export function useWalkthrough() {
  return useContext(WalkthroughContext);
}

interface Props {
  children: React.ReactNode;
}

export function WalkthroughProvider({ children }: Props) {
  const user = useAppStore((s) => s.user);
  const walkthroughSeen = useAppStore((s) => s.walkthroughSeen);
  const setWalkthroughSeen = useAppStore((s) => s.setWalkthroughSeen);

  const [isActive, setIsActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  // Prevent double-trigger when user & prefs hydrate at slightly different times
  const startedRef = useRef(false);

  useEffect(() => {
    if (
      !startedRef.current &&
      user?.onboardingComplete &&
      !walkthroughSeen
    ) {
      startedRef.current = true;
      // Small delay so the tabs layout has mounted
      const t = setTimeout(() => setIsActive(true), 600);
      return () => clearTimeout(t);
    }
  }, [user?.onboardingComplete, walkthroughSeen]);

  const navigateForStep = useCallback((index: number) => {
    const step = WALKTHROUGH_STEPS[index];
    if (step.tab) {
      router.push(step.tab as never);
    }
  }, []);

  const advance = useCallback(() => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= WALKTHROUGH_STEPS.length) {
      setIsActive(false);
      setWalkthroughSeen(true);
      return;
    }
    const nextStep = WALKTHROUGH_STEPS[nextIndex];
    if (nextStep.tab) {
      // Navigate first, then reveal step after brief pause for route transition
      router.push(nextStep.tab as never);
      setTimeout(() => setCurrentIndex(nextIndex), 350);
    } else {
      setCurrentIndex(nextIndex);
    }
  }, [currentIndex, setWalkthroughSeen]);

  const skip = useCallback(() => {
    setIsActive(false);
    setWalkthroughSeen(true);
  }, [setWalkthroughSeen]);

  // Navigate to the first step's tab when walkthrough activates
  useEffect(() => {
    if (isActive && currentIndex === 0) {
      navigateForStep(0);
    }
  }, [isActive]);

  return (
    <WalkthroughContext.Provider value={{ isActive, currentIndex }}>
      {children}
      {isActive && (
        <WalkthroughOverlay
          currentIndex={currentIndex}
          onNext={advance}
          onSkip={skip}
        />
      )}
    </WalkthroughContext.Provider>
  );
}
