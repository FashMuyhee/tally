import '../../global.css';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  configureNotificationHandler,
  onAuthStateChanged,
  ThemeProvider,
  useShakeToTogglePrivacy,
} from '@/lib';
import { UpdateBanner, PrivacyBanner } from '@/components/ui';
import { useAppStore } from '@/stores';
import { getUser } from '@/db/queries';
import { WalkthroughProvider } from '@/components/walkthrough';
import { LockProvider } from '@/components/lock';
import { Toaster } from 'sonner-native';
import { Platform } from 'react-native';
import { DataSyncProvider, NotificationsSync, RecurrenceSync } from '@/components/sync';

SplashScreen.preventAutoHideAsync();
configureNotificationHandler();

export default function RootLayout() {
  useShakeToTogglePrivacy();
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const setAuthReady = useAppStore((s) => s.setAuthReady);
  const setUser = useAppStore((s) => s.setUser);
  const [prefsReady, setPrefsReady] = useState(false);
  const [authReady, setLocalAuthReady] = useState(false);

  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() => setPrefsReady(true));
    if (useAppStore.persist.hasHydrated()) setPrefsReady(true);
    return unsub;
  }, []);

  // Subscribing only once prefs have hydrated means the persisted profile is
  // already in the store when the first auth callback runs, so a returning
  // user never waits on Firestore before the splash can go.
  useEffect(() => {
    if (!prefsReady) return;

    const unsub = onAuthStateChanged(async (user) => {
      setAuthUser(user);

      if (!user) {
        setUser(null);
        setAuthReady(true);
        setLocalAuthReady(true);
        return;
      }

      // A persisted profile for this same account is enough for index.tsx to
      // route; the server copy below refreshes it without holding the splash.
      const cached = useAppStore.getState().user;
      const hasCachedProfile = cached?.uid === user.uid;
      if (hasCachedProfile) {
        setAuthReady(true);
        setLocalAuthReady(true);
      } else {
        setAuthReady(false);
        setLocalAuthReady(false);
        setUser(null);
      }

      try {
        const fetched = await getUser(user.uid);
        // Onboarding can finish while this read is in flight — it writes the
        // completed profile straight to the store. Landing a staler copy on top
        // of it would leave the app on the tabs with an "unonboarded" profile
        // and silently suppress the first-run walkthrough.
        const latest = useAppStore.getState().user;
        const wouldRegress =
          latest?.uid === user.uid && latest.onboardingComplete && !fetched?.onboardingComplete;
        if (!wouldRegress) setUser(fetched);
      } catch {
        // Firestore unavailable — keep the persisted profile if we have one,
        // otherwise proceed with none rather than blocking on the network.
        if (!hasCachedProfile) setUser(null);
      } finally {
        setAuthReady(true);
        setLocalAuthReady(true);
      }
    });
    return unsub;
  }, [prefsReady]);

  useEffect(() => {
    if (authReady && prefsReady) {
      SplashScreen.hideAsync();
    }
  }, [authReady, prefsReady]);

  if (!authReady || !prefsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <ThemeProvider>
            <LockProvider>
              <WalkthroughProvider>
                <DataSyncProvider>
                  <RecurrenceSync />
                  <NotificationsSync />
                  <UpdateBanner />
                  <PrivacyBanner />
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="welcome" />
                    <Stack.Screen name="onboarding" />
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen
                      name="(modals)"
                      options={{
                        headerShown: false,
                        sheetLargestUndimmedDetentIndex: 0,
                        sheetAllowedDetents: [1],
                        presentation: Platform.OS === 'android' ? 'modal' : 'formSheet',
                        animation: 'slide_from_bottom',
                      }}
                    />
                  </Stack>
                  {/* Cleared past the header row: at the default offset a toast
                      landed on the screen title and on a modal's close button. */}
                  <Toaster position="top-center" offset={112} />
                </DataSyncProvider>
              </WalkthroughProvider>
            </LockProvider>
          </ThemeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
