/**
 * Firebase is initialised automatically by the native SDK at app launch using
 * the config files declared in app.json:
 *   iOS  → ios.googleServicesFile  (GoogleService-Info.plist)
 *   Android → android.googleServicesFile (google-services.json)
 *
 * No manual `initializeApp()` call is needed — just import and use the modules.
 * See: https://rnfirebase.io
 */
import * as SecureStore from 'expo-secure-store';
import { getAuth, signInAnonymously } from '@react-native-firebase/auth';
import { getStorage } from '@react-native-firebase/storage';

export { getStorage };

const DEVICE_UID_KEY = 'tally_firebase_uid';

export async function getOrCreateAnonymousUid(): Promise<string> {
  const auth = getAuth();

  // Firebase persists the anonymous session natively across restarts.
  if (auth.currentUser) return auth.currentUser.uid;

  const { user } = await signInAnonymously(auth);
  await SecureStore.setItemAsync(DEVICE_UID_KEY, user.uid);
  return user.uid;
}
