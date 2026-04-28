import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { getUser } from '../db/queries/users';

export default function Index() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    getUser().then((user) => {
      setOnboarded(!!user?.onboardingComplete);
      setReady(true);
    });
  }, []);

  if (!ready) return <View style={{ flex: 1 }} />;
  if (onboarded) return <Redirect href="/(tabs)/" />;
  return <Redirect href="/welcome" />;
}
