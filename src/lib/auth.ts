import auth from '@react-native-firebase/auth';

export async function signUp(name: string, email: string, password: string) {
  const { user } = await auth().createUserWithEmailAndPassword(email, password);
  await user.updateProfile({ displayName: name });
  await user.sendEmailVerification();
  // Return auth().currentUser so the caller gets the post-updateProfile snapshot
  // (the `user` ref from createUserWithEmailAndPassword predates the profile update)
  return auth().currentUser!;
}

export async function signIn(email: string, password: string) {
  const { user } = await auth().signInWithEmailAndPassword(email, password);
  return user;
}

export async function signOut() {
  await auth().signOut();
}

export async function sendVerificationEmail() {
  await auth().currentUser?.sendEmailVerification();
}

export async function sendPasswordResetEmail(email: string) {
  await auth().sendPasswordResetEmail(email);
}

export function getCurrentUser() {
  return auth().currentUser;
}

export function onAuthStateChanged(callback: (user: ReturnType<typeof getCurrentUser>) => void) {
  return auth().onAuthStateChanged(callback);
}

export async function reloadCurrentUser() {
  await auth().currentUser?.reload();
  return auth().currentUser;
}
