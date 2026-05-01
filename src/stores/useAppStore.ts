import { create } from 'zustand';
import { User } from '../db/schema';
import { TransactionType } from '../lib/enums';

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

  // Backup state
  onlineBackupEnabled: boolean;
  setOnlineBackupEnabled: (enabled: boolean) => void;

  lastLocalBackup: string | null;
  setLastLocalBackup: (ts: string | null) => void;

  lastOnlineBackup: string | null;
  setLastOnlineBackup: (ts: string | null) => void;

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

  hideBalances: false,
  setHideBalances: (hideBalances) => set({ hideBalances }),

  onlineBackupEnabled: false,
  setOnlineBackupEnabled: (onlineBackupEnabled) => set({ onlineBackupEnabled }),

  lastLocalBackup: null,
  setLastLocalBackup: (lastLocalBackup) => set({ lastLocalBackup }),

  lastOnlineBackup: null,
  setLastOnlineBackup: (lastOnlineBackup) => set({ lastOnlineBackup }),

  lastMutationAt: 0,
  bumpMutation: () => set({ lastMutationAt: Date.now() }),
}));
