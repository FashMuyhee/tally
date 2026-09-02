import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { StepShell } from '@/features/onboarding/components';
import { sendVerificationEmail, reloadCurrentUser, haptics } from '@/lib';
import { useAppStore } from '@/stores';

/** How often to re-check verification while the screen is open. */
const POLL_INTERVAL_MS = 5000;
/** Stop polling after this long — the app returning to the foreground is the
 *  signal that actually matters, since verifying means leaving for a mail app. */
const POLL_WINDOW_MS = 2 * 60 * 1000;
const MAX_POLLS = POLL_WINDOW_MS / POLL_INTERVAL_MS;

export default function VerifyEmail() {
  const authUser = useAppStore((s) => s.authUser);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const setVerificationSkippedAt = useAppStore((s) => s.setVerificationSkippedAt);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function checkVerified() {
    const user = await reloadCurrentUser();
    if (user?.emailVerified) {
      setAuthUser(user);
      // A completed verification retires any earlier skip.
      setVerificationSkippedAt(null);
      haptics.tap();
      // Route through the root guard rather than hardcoding a step, so an
      // already-onboarded user lands on the tabs instead of redoing onboarding.
      router.replace('/');
      return true;
    }
    return false;
  }

  function handleSkip() {
    setVerificationSkippedAt(Date.now());
    router.replace('/');
  }

  const stopPolling = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  // Poll while the screen is open, but give up after POLL_WINDOW_MS rather than
  // hitting Firebase every five seconds for as long as the screen is up.
  const startPolling = useCallback(() => {
    stopPolling();
    let polls = 0;
    intervalRef.current = setInterval(async () => {
      if (++polls > MAX_POLLS) {
        stopPolling();
        return;
      }
      await checkVerified();
    }, POLL_INTERVAL_MS);
  }, [stopPolling]);

  useEffect(() => {
    startPolling();
    return stopPolling;
  }, [startPolling, stopPolling]);

  // Returning to the foreground is the real signal — the user has just come back
  // from their mail app. Re-check immediately and restart the polling window.
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (state) => {
      if (state !== 'active') return;
      const verified = await checkVerified();
      if (!verified) startPolling();
    });
    return () => sub.remove();
  }, [startPolling]);

  async function handleCheckNow() {
    setChecking(true);
    const verified = await checkVerified();
    // On success checkVerified navigates away, so only reset state when we stay.
    if (!verified) {
      toast.error('Not verified yet — please click the link in the email.');
      setChecking(false);
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      await sendVerificationEmail();
      toast.success('Verification email sent — check your inbox.');
    } catch {
      toast.error('Could not resend email. Please try again.');
    } finally {
      setResending(false);
    }
  }

  return (
    <StepShell
      step={2}
      total={3}
      ctaLabel={checking ? 'Checking…' : "I've verified →"}
      onCta={handleCheckNow}
      ctaDisabled={checking}
      secondaryLabel={resending ? 'Sending…' : 'Resend email'}
      onSecondary={handleResend}
      skipLabel="Skip for now"
      onSkip={handleSkip}
      showBack={false}
    >
      <View className="items-center mb-8 mt-4">
        <View className="w-20 h-20 rounded-[24px] bg-accent-soft items-center justify-center mb-6">
          <Text className="text-[42px]">📬</Text>
        </View>
        <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2 text-center">
          Check your inbox.
        </Text>
        <Text className="text-[15px] font-geist text-text2 leading-[22px] text-center">
          We sent a verification link to
        </Text>
        <Text className="text-[15px] font-geist-semibold text-text mt-1 text-center">
          {authUser?.email}
        </Text>
        <Text className="text-[14px] font-geist text-text3 mt-4 leading-[20px] text-center max-w-[280px]">
          Click the link in the email, then come back and tap "I've verified".
        </Text>
      </View>
    </StepShell>
  );
}
