import { Redirect } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { useAppStore } from '@/stores';

export default function Index() {
  const authReady = useAppStore((s) => s.authReady);
  const authUser = useAppStore((s) => s.authUser);
  const user = useAppStore((s) => s.user);

  if (!authReady) return <View style={{ flex: 1 }} />;
  if (!authUser) return <Redirect href="/welcome" />;
  if (!authUser.emailVerified) return <Redirect href="/onboarding/verify-email" />;
  if (!user?.onboardingComplete) return <Redirect href="/onboarding/currency" />;
  return <Redirect href="/(tabs)" />;
}
