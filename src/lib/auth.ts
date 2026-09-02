import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  sendEmailVerification as firebaseSendEmailVerification,
  updateProfile as firebaseUpdateProfile,
  reload as firebaseReload,
} from '@react-native-firebase/auth';
import { getApp } from '@react-native-firebase/app';

function getAuthInstance() {
  return getAuth(getApp());
}

export async function signUp(name: string, email: string, password: string) {
  const { user } = await createUserWithEmailAndPassword(getAuthInstance(), email, password);
  await firebaseUpdateProfile(user, { displayName: name });
  await firebaseSendEmailVerification(user);
  // Return getAuthInstance().currentUser so the caller gets the post-updateProfile snapshot
  // (the `user` ref from createUserWithEmailAndPassword predates the profile update)
  return getAuthInstance().currentUser!;
}

export async function signIn(email: string, password: string) {
  const { user } = await signInWithEmailAndPassword(getAuthInstance(), email, password);
  return user;
}

export async function signOut() {
  await firebaseSignOut(getAuthInstance());
}

export async function sendVerificationEmail() {
  const user = getAuthInstance().currentUser;
  if (user) await firebaseSendEmailVerification(user);
}

export async function sendPasswordResetEmail(email: string) {
  await firebaseSendPasswordResetEmail(getAuthInstance(), email);
}

export function getCurrentUser() {
  return getAuthInstance().currentUser;
}

export function onAuthStateChanged(callback: (user: ReturnType<typeof getCurrentUser>) => void) {
  return firebaseOnAuthStateChanged(getAuthInstance(), callback);
}

export async function reloadCurrentUser() {
  const user = getAuthInstance().currentUser;
  if (user) await firebaseReload(user);
  return getAuthInstance().currentUser;
}

/** How long a "skip for now" choice is honoured before verification is prompted again. */
export const VERIFICATION_REPROMPT_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

/**
 * Whether an unverified user should be sent to the verification screen.
 * True if they have never skipped, or if their last skip has aged out.
 * A clock moved backwards yields a negative elapsed value, which correctly
 * keeps the skip active rather than prompting early.
 */
export function shouldPromptVerification(skippedAt: number | null): boolean {
  if (skippedAt === null) return true;
  return Date.now() - skippedAt >= VERIFICATION_REPROMPT_MS;
}
