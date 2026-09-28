export { userRef, categoriesRef, transactionsRef, budgetsRef } from './client';
export { seedUserData } from './seed';
// `TransactionWithCategory` is deliberately not re-exported here — `./queries`
// already surfaces it, and listing it twice is an ambiguous barrel export.
export type {
  UserDoc,
  CategoryDoc,
  TransactionDoc,
  LineItem,
  BudgetDoc,
  User,
  Category,
  Budget,
} from './schema';
export * from './queries';
