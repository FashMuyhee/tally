import { create } from 'zustand';
import { CategoryDoc, TransactionDoc, BudgetDoc, DebtDoc } from '../db/schema';
import type { TransactionWithCategory, BudgetWithCategory } from '../db/queries';

/**
 * Which collections have delivered their first snapshot.
 *
 * A single app-wide `isLoaded` meant every screen sat behind a skeleton until
 * every listener had answered — opening Categories waited on transactions
 * and budgets it never reads. Screens now gate on the collection they actually
 * need, so each one paints as soon as its own data is in.
 */
interface Loaded {
  transactions: boolean;
  categories: boolean;
  budgets: boolean;
  debts: boolean;
}

const NOTHING_LOADED: Loaded = {
  transactions: false,
  categories: false,
  budgets: false,
  debts: false,
};

interface DataStore {
  transactions: TransactionDoc[];
  categories: CategoryDoc[];
  budgets: BudgetDoc[];
  debts: DebtDoc[];
  loaded: Loaded;
  /** True once all three collections have synced. Prefer the per-collection flags. */
  isLoaded: boolean;
  setTransactions: (txs: TransactionDoc[]) => void;
  setCategories: (cats: CategoryDoc[]) => void;
  setBudgets: (buds: BudgetDoc[]) => void;
  setDebts: (debts: DebtDoc[]) => void;
  clear: () => void;
}

function withLoaded(loaded: Loaded, key: keyof Loaded) {
  const next = { ...loaded, [key]: true };
  return {
    loaded: next,
    isLoaded: next.transactions && next.categories && next.budgets && next.debts,
  };
}

export const useDataStore = create<DataStore>((set) => ({
  transactions: [],
  categories: [],
  budgets: [],
  debts: [],
  loaded: NOTHING_LOADED,
  isLoaded: false,

  setTransactions: (transactions) =>
    set((s) => ({ transactions, ...withLoaded(s.loaded, 'transactions') })),
  setCategories: (categories) =>
    set((s) => ({ categories, ...withLoaded(s.loaded, 'categories') })),
  setBudgets: (budgets) => set((s) => ({ budgets, ...withLoaded(s.loaded, 'budgets') })),
  setDebts: (debts) => set((s) => ({ debts, ...withLoaded(s.loaded, 'debts') })),
  clear: () =>
    set({
      transactions: [],
      categories: [],
      debts: [],
      budgets: [],
      loaded: NOTHING_LOADED,
      isLoaded: false,
    }),
}));

export const useTransactionsLoaded = () => useDataStore((s) => s.loaded.transactions);
export const useCategoriesLoaded = () => useDataStore((s) => s.loaded.categories);
export const useBudgetsLoaded = () => useDataStore((s) => s.loaded.budgets);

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
