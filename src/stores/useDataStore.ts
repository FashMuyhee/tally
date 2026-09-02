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

/**
 * Single-entry memo for the category join.
 *
 * `useJoinedTransactions` has seven call sites and all four tabs stay mounted,
 * so a naive join re-ran on every render of every screen — O(transactions ×
 * categories) each time, returning a fresh array identity that invalidated
 * every downstream useMemo. Caching on the input identities means the join
 * runs once per Firestore snapshot and every consumer shares one reference.
 */
function memoizeJoin<TRow extends { categoryId: string | null }, TOut>(
  join: (row: TRow, cat: CategoryDoc | undefined) => TOut,
) {
  let lastRows: TRow[] | null = null;
  let lastCats: CategoryDoc[] | null = null;
  let lastResult: TOut[] = [];

  return (rows: TRow[], categories: CategoryDoc[]): TOut[] => {
    if (rows === lastRows && categories === lastCats) return lastResult;

    const byId = new Map(categories.map((c) => [c.id, c]));
    lastResult = rows.map((row) =>
      join(row, row.categoryId ? byId.get(row.categoryId) : undefined),
    );
    lastRows = rows;
    lastCats = categories;
    return lastResult;
  };
}

const EMPTY_CATEGORY = {
  categoryName: null,
  categoryIcon: null,
  categoryColor: null,
  categorySoftColor: null,
} as const;

function categoryFields(cat: CategoryDoc | undefined) {
  if (!cat) return EMPTY_CATEGORY;
  return {
    categoryName: cat.name,
    categoryIcon: cat.icon,
    categoryColor: cat.color,
    categorySoftColor: cat.softColor,
  };
}

const joinTransactions = memoizeJoin<TransactionDoc, TransactionWithCategory>((tx, cat) => ({
  ...tx,
  ...categoryFields(cat),
}));

const joinBudgets = memoizeJoin<BudgetDoc, BudgetWithCategory>((b, cat) => ({
  ...b,
  ...categoryFields(cat),
}));

export function useJoinedTransactions(): TransactionWithCategory[] {
  const transactions = useDataStore((s) => s.transactions);
  const categories = useDataStore((s) => s.categories);

  return joinTransactions(transactions, categories);
}

export function useJoinedBudgets(): BudgetWithCategory[] {
  const budgets = useDataStore((s) => s.budgets);
  const categories = useDataStore((s) => s.categories);

  return joinBudgets(budgets, categories);
}
