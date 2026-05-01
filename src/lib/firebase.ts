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
import auth from '@react-native-firebase/auth';
import storage from '@react-native-firebase/storage';

export const getAuth = () => auth();
export const getStorage = () => storage();

// ─── Anonymous auth ───────────────────────────────────────────────────────────

const DEVICE_UID_KEY = 'tally_firebase_uid';

export async function getOrCreateAnonymousUid(): Promise<string> {
  const authInstance = getAuth();

  // Firebase persists the anonymous session natively across restarts.
  if (authInstance.currentUser) return authInstance.currentUser.uid;

  const { user } = await authInstance.signInAnonymously();
  await SecureStore.setItemAsync(DEVICE_UID_KEY, user.uid);
  return user.uid;
}
