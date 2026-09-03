import { getApp } from '@react-native-firebase/app';
import { getFirestore, collection, doc, writeBatch } from '@react-native-firebase/firestore';

// Lazy getter — called at use-time, not at module load, so native Firebase
// is guaranteed to be initialized before we touch Firestore.
export function getDb() {
  return getFirestore(getApp(), 'tallydb');
}

export function userRef(uid: string) {
  return doc(getDb(), 'users', uid);
}

export function categoriesRef(uid: string) {
  return collection(userRef(uid), 'categories');
}

export function transactionsRef(uid: string) {
  return collection(userRef(uid), 'transactions');
}

export function budgetsRef(uid: string) {
  return collection(userRef(uid), 'budgets');
}

export function debtsRef(uid: string) {
  return collection(userRef(uid), 'debts');
}

export function createBatch() {
  return writeBatch(getDb());
}
