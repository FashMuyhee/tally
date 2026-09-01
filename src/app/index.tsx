import { Redirect } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { useAppStore } from '@/stores';
import { shouldPromptVerification } from '@/lib';

export default function Index() {
  const authReady = useAppStore((s) => s.authReady);
  const authUser = useAppStore((s) => s.authUser);
  const user = useAppStore((s) => s.user);
  const emailVerified = useAppStore((s) => s.emailVerified);
  const verificationSkippedAt = useAppStore((s) => s.verificationSkippedAt);

  if (!authReady) return <View style={{ flex: 1 }} />;
  if (!authUser) return <Redirect href="/welcome" />;
  if (!emailVerified && shouldPromptVerification(verificationSkippedAt)) {
    return <Redirect href="/onboarding/verify-email" />;
  }
  if (!user?.onboardingComplete) return <Redirect href="/onboarding/currency" />;
  return <Redirect href="/(tabs)" />;
}
