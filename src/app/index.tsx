import { Redirect } from 'expo-router';
import { useOnboardingGuard } from '@/features/onboarding/hooks';
import React from 'react';
import { View } from 'react-native';

export default function Index() {
  const { ready, onboarded } = useOnboardingGuard();

  if (!ready) return <View style={{ flex: 1 }} />;
  if (onboarded) return <Redirect href="/(tabs)" />;
  return <Redirect href="/welcome" />;
}
