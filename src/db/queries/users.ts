import { userRef } from '../client';
import type { User, UserDoc } from '../schema';

export async function getUser(uid: string): Promise<User | null> {
  const snap = await userRef(uid).get();
  if (!snap.exists) return null;
  return { uid, ...(snap.data() as UserDoc) };
}

export async function createUser(uid: string, data: Omit<UserDoc, 'onboardingComplete' | 'avatarSeed'>) {
  await userRef(uid).set({
    ...data,
    onboardingComplete: false,
    avatarSeed: null,
  } satisfies UserDoc);
}

export async function updateUser(uid: string, data: Partial<UserDoc>) {
  await userRef(uid).set(data as UserDoc, { merge: true });
}
