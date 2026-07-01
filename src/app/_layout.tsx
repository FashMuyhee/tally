import '../../global.css';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { ThemeProvider, useShakeToTogglePrivacy, onAuthStateChanged } from '@/lib';
import { UpdateBanner, PrivacyBanner } from '@/components/ui';
import { useAppStore } from '@/stores';
import { getUser } from '@/db/queries';
import { WalkthroughProvider } from '@/components/walkthrough';
import { LockProvider } from '@/components/lock';
import { Toaster } from 'sonner-native';
import { Platform } from 'react-native';
import { DataSyncProvider } from '@/components/sync';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useShakeToTogglePrivacy();
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const setAuthReady = useAppStore((s) => s.setAuthReady);
  const setUser = useAppStore((s) => s.setUser);
  const [prefsReady, setPrefsReady] = useState(false);
  const [authReady, setLocalAuthReady] = useState(false);

  const [fontsLoaded] = useFonts({
    'Geist-Regular': require('../../assets/fonts/Geist-Regular.ttf'),
    'Geist-Medium': require('../../assets/fonts/Geist-Medium.ttf'),
    'Geist-SemiBold': require('../../assets/fonts/Geist-SemiBold.ttf'),
    'Geist-Bold': require('../../assets/fonts/Geist-Bold.ttf'),
    'GeistMono-Regular': require('../../assets/fonts/GeistMono-Regular.ttf'),
    'GeistMono-SemiBold': require('../../assets/fonts/GeistMono-SemiBold.ttf'),
    'GeistMono-Bold': require('../../assets/fonts/GeistMono-Bold.ttf'),
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(async (user) => {
      // Reset ready state before async Firestore fetch so index.tsx waits
      // for the full profile load before making routing decisions.
      setAuthReady(false);
      setLocalAuthReady(false);
      setAuthUser(user);
      try {
        if (user) {
          const profile = await getUser(user.uid);
          setUser(profile);
        } else {
          setUser(null);
        }
      } catch {
        // Firestore unavailable — app still proceeds, profile stays null
        setUser(null);
      } finally {
        setAuthReady(true);
        setLocalAuthReady(true);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() => setPrefsReady(true));
    if (useAppStore.persist.hasHydrated()) setPrefsReady(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (fontsLoaded && authReady && prefsReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, authReady, prefsReady]);

  if (!fontsLoaded || !authReady || !prefsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <ThemeProvider>
            <LockProvider>
              <WalkthroughProvider>
                <DataSyncProvider>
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
                  <Toaster />
                </DataSyncProvider>
              </WalkthroughProvider>
            </LockProvider>
          </ThemeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
