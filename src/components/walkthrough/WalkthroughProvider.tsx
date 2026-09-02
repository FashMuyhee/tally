import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { useAppStore } from '@/stores';
import { WALKTHROUGH_STEPS } from './steps';
import { WalkthroughOverlay } from './WalkthroughOverlay';
import { WalkthroughRegistryContext, measureTarget, type TargetRef } from './registry';
import type { TargetRect } from './types';

/** Lets the tabs layout mount before the first spotlight is measured. */
const START_DELAY_MS = 600;
/** Pause after a route change so the next step lands on the screen it describes. */
const ROUTE_SETTLE_MS = 350;
/** A freshly navigated screen may not have laid out yet — retry the measure. */
const MEASURE_RETRY_MS = 180;
const MEASURE_ATTEMPTS = 4;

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
  const seenUids = useAppStore((s) => s.walkthroughSeenUids);
  const markWalkthroughSeen = useAppStore((s) => s.markWalkthroughSeen);
  const replayRequested = useAppStore((s) => s.walkthroughReplayRequested);

  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<TargetRect | null>(null);
  const isActive = activeUid !== null;

  const targets = useRef(new Map<string, TargetRef>()).current;

  const register = useCallback(
    (id: string, ref: TargetRef) => {
      targets.set(id, ref);
    },
    [targets],
  );
  const unregister = useCallback(
    (id: string) => {
      targets.delete(id);
    },
    [targets],
  );
  const registry = useRef({ register, unregister }).current;

  const uid = user?.uid ?? null;
  // A new account is now oriented by the dashboard's first-run state, in place
  // and in context, rather than by a ten-step overlay tour before it has any
  // data to point at. The tour is kept for Profile → Replay walkthrough, which
  // is the only thing that arms it.
  const pending = replayRequested && !!uid && !!user?.onboardingComplete && !seenUids.includes(uid);

  // Re-arms itself whenever a dependency changes rather than latching on a ref.
  // The previous version cleared its timer on any re-run and refused to schedule
  // another, so a profile write landing inside the delay — which is exactly what
  // happens at the end of registration — cancelled the tour for good, and only a
  // later sign-in (which mounts this provider with the profile already complete)
  // brought it back.
  useEffect(() => {
    if (!pending || isActive) return;
    const t = setTimeout(() => {
      setCurrentIndex(0);
      setActiveUid(uid);
    }, START_DELAY_MS);
    return () => clearTimeout(t);
  }, [pending, isActive, uid]);

  // Measure the active step's target. Spotlight regions used to be hardcoded
  // screen fractions, so every cutout sat roughly one section away from the card
  // it was describing; measuring the registered view keeps it on the real
  // element at any screen size.
  useEffect(() => {
    if (!isActive) return;
    const step = WALKTHROUGH_STEPS[currentIndex];
    if (!step?.targetId) {
      setSpotlightRect(null);
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;

    async function attempt() {
      const rect = await measureTarget(targets.get(step.targetId!));
      if (cancelled) return;
      if (rect) {
        setSpotlightRect(rect);
        return;
      }
      if (++attempts < MEASURE_ATTEMPTS) timer = setTimeout(attempt, MEASURE_RETRY_MS);
      else setSpotlightRect(null);
    }

    setSpotlightRect(null);
    attempt();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isActive, currentIndex, targets]);

  const finish = useCallback(() => {
    if (activeUid) markWalkthroughSeen(activeUid);
    setActiveUid(null);
    setCurrentIndex(0);
    setSpotlightRect(null);
  }, [activeUid, markWalkthroughSeen]);

  const advance = useCallback(() => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= WALKTHROUGH_STEPS.length) {
      finish();
      return;
    }
    const nextStep = WALKTHROUGH_STEPS[nextIndex];
    if (nextStep.tab) {
      router.navigate(nextStep.tab as never);
      setTimeout(() => setCurrentIndex(nextIndex), ROUTE_SETTLE_MS);
    } else {
      setCurrentIndex(nextIndex);
    }
  }, [currentIndex, finish]);

  // Send the user to the first step's tab once the tour actually starts.
  useEffect(() => {
    if (!isActive) return;
    const firstTab = WALKTHROUGH_STEPS[0].tab;
    if (firstTab) router.navigate(firstTab as never);
  }, [isActive]);

  return (
    <WalkthroughRegistryContext.Provider value={registry}>
      <WalkthroughContext.Provider value={{ isActive, currentIndex }}>
        {children}
        {isActive && (
          <WalkthroughOverlay
            currentIndex={currentIndex}
            rect={spotlightRect}
            onNext={advance}
            onSkip={finish}
          />
        )}
      </WalkthroughContext.Provider>
    </WalkthroughRegistryContext.Provider>
  );
}
