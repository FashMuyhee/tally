import '../../global.css';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { initDatabase } from '@/db';
import { getUser } from '@/db/queries';
import { seedDatabase } from '@/db/seed';
import { ThemeProvider, useShakeToTogglePrivacy } from '@/lib';
import { UpdateBanner, PrivacyBanner } from '@/components/ui';
import { useAppStore } from '@/stores';
import { WalkthroughProvider } from '@/components/walkthrough';
import { LockProvider } from '@/components/lock';
import { Toaster } from 'sonner-native';
import { Platform } from 'react-native';

SplashScreen.preventAutoHideAsync();

/**
 * Root application layout component.
 * Responsible for loading fonts, initializing the database, and setting up
 * global providers (Theme, Navigation, Gesture Handler).
 */
export default function RootLayout() {
  useShakeToTogglePrivacy();
  const setUser = useAppStore((s) => s.setUser);
  const [dbReady, setDbReady] = useState(false);
  const [prefsReady, setPrefsReady] = useState(false);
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
    async function setup() {
      await initDatabase();
      await seedDatabase();
      // Hydrate store so every screen has the user's name + currency immediately.
      const user = await getUser();
      setUser(user);
      setDbReady(true);
    }
    setup();
  }, []);

  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() => setPrefsReady(true));
    // If already hydrated (e.g. sync storage), mark ready immediately
    if (useAppStore.persist.hasHydrated()) setPrefsReady(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (fontsLoaded && dbReady && prefsReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, dbReady, prefsReady]);

  if (!fontsLoaded || !dbReady || !prefsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <ThemeProvider>
            <LockProvider>
              <WalkthroughProvider>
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
                      presentation: Platform.OS == 'android' ? 'modal' : 'formSheet',
                      animation: 'slide_from_bottom',
                    }}
                  />
                </Stack>
                <Toaster />
              </WalkthroughProvider>
            </LockProvider>
          </ThemeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
