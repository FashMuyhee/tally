import { firebase } from '@react-native-firebase/firestore';

// Lazy getter — called at use-time, not at module load, so native Firebase
// is guaranteed to be initialized before we touch Firestore.
export function getDb() {
  return firebase.app().firestore('tallydb');
}

export function userRef(uid: string) {
  return getDb().collection('users').doc(uid);
}

export function categoriesRef(uid: string) {
  return userRef(uid).collection('categories');
}

export function transactionsRef(uid: string) {
  return userRef(uid).collection('transactions');
}

export function budgetsRef(uid: string) {
  return userRef(uid).collection('budgets');
}
