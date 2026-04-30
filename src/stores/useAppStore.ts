import { create } from 'zustand';
import { User } from '../db/schema';
import { TransactionType } from '../lib/enums';

// Intentionally flat store — no slices — the surface area is small enough not to need them.

type Theme = 'light' | 'dark' | 'system';
type TransactionFilter = 'all' | TransactionType.Expense | TransactionType.Income;
type InsightsPeriod = 'week' | 'month' | 'year' | 'all';

interface AppStore {
  user: User | null;
  setUser: (user: User | null) => void;

  theme: Theme;
  setTheme: (theme: Theme) => void;

  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;

  hideBalances: boolean;
  setHideBalances: (hide: boolean) => void;

  transactionFilter: TransactionFilter;
  setTransactionFilter: (f: TransactionFilter) => void;

  insightsPeriod: InsightsPeriod;
  setInsightsPeriod: (p: InsightsPeriod) => void;

  syncEnabled: boolean;
  syncProvider: 'icloud' | 'gdrive' | null;
  lastSynced: string | null;
  setSyncProvider: (provider: 'icloud' | 'gdrive' | null) => void;
  setSyncEnabled: (enabled: boolean) => void;
  setLastSynced: (ts: string | null) => void;

  lastMutationAt: number;
  bumpMutation: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  theme: 'system',
  setTheme: (theme) => set({ theme }),

  hapticsEnabled: true,
  setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),

  transactionFilter: 'all',
  setTransactionFilter: (transactionFilter) => set({ transactionFilter }),

  insightsPeriod: 'month',
  setInsightsPeriod: (insightsPeriod) => set({ insightsPeriod }),

  syncEnabled: false,
  syncProvider: null,
  lastSynced: null,
  setSyncProvider: (syncProvider) => set({ syncProvider }),
  setSyncEnabled: (syncEnabled) => set({ syncEnabled }),
  setLastSynced: (lastSynced) => set({ lastSynced }),

  hideBalances: false,
  setHideBalances: (hideBalances) => set({ hideBalances }),

  lastMutationAt: 0,
  bumpMutation: () => set({ lastMutationAt: Date.now() }),
}));
