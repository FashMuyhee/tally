import { create } from 'zustand';
import { CategoryDoc, TransactionDoc, BudgetDoc } from '../db/schema';
import type { TransactionWithCategory, BudgetWithCategory } from '../db/queries';

interface DataStore {
  transactions: TransactionDoc[];
  categories: CategoryDoc[];
  budgets: BudgetDoc[];
  isLoaded: boolean;
  setTransactions: (txs: TransactionDoc[]) => void;
  setCategories: (cats: CategoryDoc[]) => void;
  setBudgets: (buds: BudgetDoc[]) => void;
  setIsLoaded: (loaded: boolean) => void;
  clear: () => void;
}

export const useDataStore = create<DataStore>((set) => ({
  transactions: [],
  categories: [],
  budgets: [],
  isLoaded: false,

  setTransactions: (transactions) => set({ transactions }),
  setCategories: (categories) => set({ categories }),
  setBudgets: (budgets) => set({ budgets }),
  setIsLoaded: (isLoaded) => set({ isLoaded }),
  clear: () => set({ transactions: [], categories: [], budgets: [], isLoaded: false }),
}));

export function useJoinedTransactions(): TransactionWithCategory[] {
  const transactions = useDataStore((s) => s.transactions);
  const categories = useDataStore((s) => s.categories);

  return transactions.map((tx) => {
    if (!tx.categoryId) {
      return { ...tx, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
    }
    const cat = categories.find((c) => c.id === tx.categoryId);
    if (!cat) {
      return { ...tx, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
    }
    return {
      ...tx,
      categoryName: cat.name,
      categoryIcon: cat.icon,
      categoryColor: cat.color,
      categorySoftColor: cat.softColor,
    };
  });
}

export function useJoinedBudgets(): BudgetWithCategory[] {
  const budgets = useDataStore((s) => s.budgets);
  const categories = useDataStore((s) => s.categories);

  return budgets.map((b) => {
    if (!b.categoryId) {
      return { ...b, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
    }
    const cat = categories.find((c) => c.id === b.categoryId);
    if (!cat) {
      return { ...b, categoryName: null, categoryIcon: null, categoryColor: null, categorySoftColor: null };
    }
    return {
      ...b,
      categoryName: cat.name,
      categoryIcon: cat.icon,
      categoryColor: cat.color,
      categorySoftColor: cat.softColor,
    };
  });
}

