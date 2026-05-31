import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  onAuthStateChanged as firebaseOnAuthStateChanged,
} from '@react-native-firebase/auth';
import { getApp } from '@react-native-firebase/app';

function getAuthInstance() {
  return getAuth(getApp());
}

export async function signUp(name: string, email: string, password: string) {
  const { user } = await createUserWithEmailAndPassword(getAuthInstance(), email, password);
  await user.updateProfile({ displayName: name });
  await user.sendEmailVerification();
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
  await getAuthInstance().currentUser?.sendEmailVerification();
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
  await getAuthInstance().currentUser?.reload();
  return getAuthInstance().currentUser;
}
