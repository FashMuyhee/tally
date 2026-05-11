import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import RNBlobUtil from 'react-native-blob-util';
import { asc, desc } from 'drizzle-orm';
import { db } from '@/db/client';
import { budgets, categories, transactions, users } from '@/db/schema';

// ─── Raw DB row types (snake_case — what we export/import) ─────────

interface RawUser {
  id: number;
  name: string;
  currency: string | null;
  currency_symbol: string | null;
  budget_reset_day: number | null;
  theme: string | null;
  online_backup_enabled: number | null;
  last_local_backup: string | null;
  last_online_backup: string | null;
  onboarding_complete: number | null;
  avatar_seed?: string | null;
  created_at: string;
}

interface RawCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  soft_color: string;
  type: string;
  budget_amount: number | null;
  sort_order: number | null;
  is_default: number | null;
  created_at: string;
}

interface RawTransaction {
  id: string;
  type: string;
  amount: number;
  category_id: string | null;
  merchant: string;
  note: string | null;
  date: string;
  time: string | null;
  is_recurring: number | null;
  recurring_period: string | null;
  receipt_uri: string | null;
  created_at: string;
}

interface RawBudget {
  id: string;
  category_id: string | null;
  month: string;
  amount: number;
  alert_threshold: number | null;
  roll_over: number | null;
  created_at: string;
}

// ─── Format ──────────────────────────────────────────────────────────────────

export const EXPORT_VERSION = 1;

export interface TallyExport {
  version: number;
  exportedAt: string;
  users: RawUser[];
  categories: RawCategory[];
  transactions: RawTransaction[];
  budgets: RawBudget[];
}

// ─── Export ───────────────────────────────────────────────────────────────────

export async function buildExportPayload(): Promise<TallyExport> {
  const [usersData, categoriesData, transactionsData, budgetsData] = await Promise.all([
    db.select().from(users),
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(transactions).orderBy(desc(transactions.date), desc(transactions.time)),
    db.select().from(budgets),
  ]);

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    users: usersData.map((u) => ({
      id: u.id,
      name: u.name,
      currency: u.currency,
      currency_symbol: u.currencySymbol,
      budget_reset_day: u.budgetResetDay,
      theme: u.theme,
      online_backup_enabled: u.onlineBackupEnabled ? 1 : 0,
      last_local_backup: u.lastLocalBackup,
      last_online_backup: u.lastOnlineBackup,
      onboarding_complete: u.onboardingComplete ? 1 : 0,
      avatar_seed: u.avatarSeed,
      created_at: u.createdAt,
    })),
    categories: categoriesData.map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      color: c.color,
      soft_color: c.softColor,
      type: c.type,
      budget_amount: c.budgetAmount,
      sort_order: c.sortOrder,
      is_default: c.isDefault ? 1 : 0,
      created_at: c.createdAt,
    })),
    transactions: transactionsData.map((t) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      category_id: t.categoryId,
      merchant: t.merchant,
      note: t.note,
      date: t.date,
      time: t.time,
      is_recurring: t.isRecurring ? 1 : 0,
      recurring_period: t.recurringPeriod,
      receipt_uri: t.receiptUri,
      created_at: t.createdAt,
    })),
    budgets: budgetsData.map((b) => ({
      id: b.id,
      category_id: b.categoryId,
      month: b.month,
      amount: b.amount,
      alert_threshold: b.alertThreshold,
      roll_over: b.rollOver ? 1 : 0,
      created_at: b.createdAt,
    })),
  };
}

export async function exportAndShare(): Promise<void> {
  const payload = await buildExportPayload();
  const json = JSON.stringify(payload, null, 2);

  const filename = `tally-export-${new Date().toISOString().slice(0, 10)}.json`;
  const tmp = new File(Paths.cache, filename);
  tmp.write(json);

  if (Platform.OS === 'android') {
    // Write directly to MediaStore Downloads collection — no share sheet
    await RNBlobUtil.MediaCollection.copyToMediaStore(
      { name: filename, parentFolder: 'Tally', mimeType: 'application/json' },
      'Download',
      tmp.uri.replace('file://', ''),
    );
    return;
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) throw new Error("Sharing isn't supported on this device");

  await Sharing.shareAsync(tmp.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Export Tally data',
    UTI: 'public.json',
  });
}

// ─── Import ───────────────────────────────────────────────────────────────────

export class ImportValidationError extends Error {}

export function validateExport(raw: unknown): TallyExport {
  if (!raw || typeof raw !== 'object')
    throw new ImportValidationError(
      "This doesn't look like a Tally export file — please select a valid export",
    );

  const obj = raw as Record<string, unknown>;

  if (obj.version !== EXPORT_VERSION) {
    throw new ImportValidationError(
      `This export was made with a different version of Tally (v${obj.version}) — please update the app and try again`,
    );
  }
  if (!Array.isArray(obj.users) || obj.users.length === 0) {
    throw new ImportValidationError(
      'This file is missing account data — it may be incomplete or corrupted',
    );
  }
  if (!Array.isArray(obj.categories))
    throw new ImportValidationError(
      'This file is missing category data — it may be incomplete or corrupted',
    );
  if (!Array.isArray(obj.transactions))
    throw new ImportValidationError(
      'This file is missing transaction data — it may be incomplete or corrupted',
    );
  if (!Array.isArray(obj.budgets))
    throw new ImportValidationError(
      'This file is missing budget data — it may be incomplete or corrupted',
    );

  return obj as unknown as TallyExport;
}

export async function pickAndParseExport(): Promise<TallyExport> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });

  if (result.canceled || result.assets.length === 0) {
    throw new ImportValidationError('No file selected');
  }

  const file = new File(result.assets[0].uri);
  if (!file.exists) throw new ImportValidationError("Couldn't read the selected file — try again");

  let parsed: unknown;
  try {
    const json = await file.text();
    parsed = JSON.parse(json);
  } catch {
    throw new ImportValidationError(
      "This file doesn't appear to be a valid Tally export — make sure you selected the right file",
    );
  }

  return validateExport(parsed);
}

export async function applyImport(data: TallyExport): Promise<void> {
  await db.transaction(async (tx) => {
    // Clear existing data
    await tx.delete(budgets);
    await tx.delete(transactions);
    await tx.delete(categories);
    await tx.delete(users);

    if (data.users.length > 0) {
      await tx.insert(users).values(
        data.users.map((u) => ({
          id: u.id,
          name: u.name,
          currency: u.currency ?? 'NGN',
          currencySymbol: u.currency_symbol ?? '₦',
          budgetResetDay: u.budget_reset_day ?? 1,
          theme: u.theme ?? 'system',
          onlineBackupEnabled: !!u.online_backup_enabled,
          lastLocalBackup: u.last_local_backup ?? null,
          lastOnlineBackup: u.last_online_backup ?? null,
          onboardingComplete: true, // as per the original query
          avatarSeed: u.avatar_seed ?? null,
          createdAt: u.created_at,
        })),
      );
    }

    if (data.categories.length > 0) {
      await tx.insert(categories).values(
        data.categories.map((c) => ({
          id: c.id,
          name: c.name,
          icon: c.icon,
          color: c.color,
          softColor: c.soft_color,
          type: c.type,
          budgetAmount: c.budget_amount ?? null,
          sortOrder: c.sort_order ?? 0,
          isDefault: !!c.is_default,
          createdAt: c.created_at,
        })),
      );
    }

    if (data.transactions.length > 0) {
      await tx.insert(transactions).values(
        data.transactions.map((t) => ({
          id: t.id,
          type: t.type,
          amount: t.amount,
          categoryId: t.category_id ?? null,
          merchant: t.merchant,
          note: t.note ?? null,
          date: t.date,
          time: t.time ?? null,
          isRecurring: !!t.is_recurring,
          recurringPeriod: t.recurring_period ?? null,
          receiptUri: t.receipt_uri ?? null,
          createdAt: t.created_at,
        })),
      );
    }

    if (data.budgets.length > 0) {
      await tx.insert(budgets).values(
        data.budgets.map((b) => ({
          id: b.id,
          categoryId: b.category_id ?? null,
          month: b.month,
          amount: b.amount,
          alertThreshold: b.alert_threshold ?? 0.8,
          rollOver: !!b.roll_over,
          createdAt: b.created_at,
        })),
      );
    }
  });
}
