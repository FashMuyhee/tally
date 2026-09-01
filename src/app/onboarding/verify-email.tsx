import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { StepShell } from '@/features/onboarding/components';
import { sendVerificationEmail, reloadCurrentUser, haptics } from '@/lib';
import { useAppStore } from '@/stores';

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

  // Poll every 5s while the screen is focused
  useEffect(() => {
    intervalRef.current = setInterval(checkVerified, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Also check when the app comes back to the foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (state) => {
      if (state === 'active') await checkVerified();
    });
    return () => sub.remove();
  }, []);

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
